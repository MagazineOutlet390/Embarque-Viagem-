let items=[], current='', dirty=false, revision=0, pending=false;
const message=t=>el('msg').textContent=t;
const summary=()=>el('summary').textContent=items.length+' produtos · '+items.filter(p=>p.status==='review').length+' em revisão · Nenhuma publicação automática';
async function api(url,body){
  const options={redirect:'error',cache:'no-store'};
  if(body)Object.assign(options,{method:'POST',headers:{'Content-Type':'application/json','X-Catalog':'1'},body:JSON.stringify(body)});
  let response,data;
  try{response=await fetch('/api/'+url,options);data=await response.json()}
  catch{throw Error('Verifique a conexão e a sessão. Reabra o painel para entrar novamente.')}
  if(!response.ok)throw Error(typeof data==='string'?data:'Erro no catálogo.');
  return data;
}
async function historyFor(id){
  const box=el('history');
  box.textContent=id?'Carregando…':'Selecione um produto para consultar as alterações.';
  if(!id)return;
  try{
    const rows=await api('history?id='+encodeURIComponent(id));
    if(id===current)box.textContent=rows.map(r=>'v'+r.revision+' · '+states[r.status]+'\n'+new Date(r.modified.replace(' ','T')+'Z').toLocaleString('pt-BR')+'\n'+r.title).join('\n\n');
  }catch{if(current===id)box.textContent='Histórico indisponível.'}
}
form.onsubmit=async e=>{
  e.preventDefault();
  if(pending)return;
  try{
    const row=read(); pending=true;el('editor').parentElement.inert=true; message('Salvando…');
    const p=await api('products',{...row,revision});
    items=[p,...items.filter(i=>i.id!==p.id)];
    dirty=false;edit(p);summary();message('Salvo no catálogo privado.');
  }catch(err){message(err.message)}
  finally{pending=false;el('editor').parentElement.inert=false}
};
async function init(){
  const area=form.parentElement;area.inert=true;
  try{items=await api('products');draw();summary();area.inert=false}
  catch(err){el('summary').textContent=err.message}
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});

function previewCard(p){
  const box=el('card');
  box.replaceChildren();
  const add=(tag,text)=>{
    const node=document.createElement(tag);
    node.textContent=text;
    box.append(node);
    return node;
  };
  const language={pt:'pt-BR',es:'es-AR',en:'en-US'}[p.language];
  const [quote,person,group,start,end,included,terms,missing]={
    pt:['Sob consulta','por pessoa','por grupo','Embarque','Oferta válida até','Serviços incluídos','Pagamento e condições','Foto indisponível. Confira a URL.'],
    es:['Consultar precio','por persona','por grupo','Salida','Oferta válida hasta','Servicios incluidos','Pago y condiciones','Foto no disponible. Revisa la URL.'],
    en:['Price on request','per person','per group','Departure','Offer valid until','Included services','Payment and terms','Photo unavailable. Check the URL.']
  }[p.language];
  if(p.photo){
    const img=document.createElement('img');
    img.alt=p.destination;
    img.referrerPolicy='no-referrer';
    img.onerror=()=>{const note=document.createElement('p');note.textContent=missing;img.replaceWith(note)};
    box.append(img);
    img.src=p.photo;
  }
  add('small',[p.origin,p.destination].filter(Boolean).join(' → '));
  add('h3',p.title);
  add('strong',p.priceMinor===null?quote:new Intl.NumberFormat(language,{style:'currency',currency:p.currency}).format(p.priceMinor/100)+' '+(p.basis==='group'?group:person));
  for(const [label,date] of [[start,p.departure],[end,p.until]]){
    if(date)add('p',label+' · '+new Date(date+'T12:00:00').toLocaleDateString(language,{dateStyle:'medium'}));
  }
  if(p.hotel||p.airline)add('p',[p.hotel,p.airline].filter(Boolean).join(' · '));
  for(const [label,value] of [[included,p.includes],[terms,p.terms]]){
    if(value){add('h4',label);add('p',value)}
  }
  box.scrollIntoView({block:'nearest'});
}
