import {preview,product} from '../tools/catalog/products.mjs';

const catalog = {
  pacotes:['Pacotes','Paquetes','Packages'],passagens:['Passagens aéreas','Vuelos','Flights'],
  hospedagem:['Hospedagem','Alojamiento','Stays'],seguro:['Seguro viagem','Seguro de viaje','Travel insurance'],
  veiculos:['Aluguel de carros','Alquiler de autos','Car rentals'],cruzeiros:['Cruzeiros','Cruceros','Cruises'],
  passeios:['Passeios','Excursiones','Tours'],transfers:['Traslados','Traslados','Transfers'],esim:['Internet móvel','Internet móvil','Mobile data']
};
const locales={pt:'pt-BR',es:'es-AR',en:'en-US'};
const markets={pt:'BR',es:'LATAM',en:'US'};
const stages={new:'Nova',working:'Em atendimento',sent:'Proposta enviada',won:'Fechada',closed:'Arquivada'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date());
const validDay=d=>/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
const select=(lang,...options)=>options[['pt','es','en'].indexOf(lang)];
const validId=id=>/^[\w-]{1,80}$/.test(id);
const images=p=>[p.photo,...(p.gallery||'').split(/\r?\n/)].map(x=>x.trim()).filter(Boolean);
function checkedURL(value){
  const u=new URL(value);
  if(u.protocol!=='https:'||u.username||u.password)throw Error('Foto inválida');
  return u.href;
}
export function commercialProduct(input){
  const p=product(input);
  for(const key of ['gallery','itinerary','excludes','returnDate','display']){
    const value=input[key]??'';
    if(typeof value!=='string'||value.length>(key==='itinerary'?6500:3000))throw Error('Campo inválido');
    p[key]=value.trim();
  }
  if(p.gallery.split(/\r?\n/).filter(x=>x.trim()).length>5)throw Error('Máximo de seis fotos');
  images(p).forEach(checkedURL);
  if(p.returnDate&&(!validDay(p.returnDate)||!p.departure||p.returnDate<p.departure))throw Error('Retorno inválido');
  p.display=p.display||'off';
  if(!['off','list','featured'].includes(p.display))throw Error('Exibição inválida');
  if(p.status!=='review')p.display='off';
  if(p.display!=='off'&&p.until<today())throw Error('Oferta vencida');
  return p;
}
export function eligible(p,lang,market,day=today()){
  return p.language===lang && p.market===market && p.status==='review' &&
    ['list','featured'].includes(p.display) && !!p.supplier && !!p.terms && !!p.includes &&
    validDay(p.until) && p.until>=day && (!p.departure||p.departure>=day);
}
// Explicit projection: no contact details, commission, provider, internal workflow or history.
export function card(p){
  return {...preview(p),id:p.id,itinerary:p.itinerary||'',excludes:p.excludes||'',
    returnDate:p.returnDate||'',photos:images(p).map(checkedURL)};
}
const css=`
*{box-sizing:border-box}body{margin:0;color:#142d43;background:#f8f7f3;font:16px/1.55 system-ui;overflow-wrap:anywhere}
header,section,main,footer{padding:18px max(5vw,calc((100vw - 1120px)/2))}header{background:#112c43;color:white}
header,nav,.row{display:flex;align-items:center;gap:14px;flex-wrap:wrap}header,.row{justify-content:space-between}
a{color:inherit;text-underline-offset:4px}header>a:first-child{font:24px Georgia;text-decoration:none}b{color:#f0c775}
.banner{background:#f3e2bb;color:#593909;text-align:center;padding:9px;font-size:14px}
h1,h2,h3{font-family:Georgia,serif;font-weight:500;line-height:1.12;margin:.5em 0}
h1{font-size:clamp(32px,5vw,60px);max-width:880px}h2{font-size:29px}h3{font-size:24px}
small{color:#805918;font-weight:700;letter-spacing:.06em}p{margin:.6em 0;white-space:pre-line}
.grid,.detail,.fields,.photos{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr));gap:18px}
.detail{grid-template-columns:minmax(0,1.55fr) minmax(300px,1fr);align-items:start}
.fields,.photos{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.tile,aside,article{padding:22px;border:1px solid #dedfd9;background:white;border-radius:16px;min-width:0}
.tile{display:block;text-decoration:none;box-shadow:0 6px 22px #122d4309}
.tile:hover{border-color:#ae7b24}img{width:100%;display:block;aspect-ratio:16/10;object-fit:cover;border-radius:12px;margin-bottom:14px;background:#e0e9ec}
.photos img{margin:0}.cover{aspect-ratio:16/9}label{display:block;font-size:14px;font-weight:600;min-width:0}
input,select,textarea,button,.button{font:inherit;font-size:16px;padding:11px;border-radius:8px;border:1px solid #b7c3cb;background:white;color:inherit;min-width:0;max-width:100%}
input,select,textarea{width:100%;margin:4px 0 12px}input[type=checkbox]{width:auto}
button,.button{display:inline-block;background:#12605d;color:white;text-decoration:none;font-weight:600;cursor:pointer;border:none}
form button{width:100%}.muted,footer{color:#526679;font-size:14px}.price{font:24px Georgia;color:#11645d}
article{margin:15px 0}nav a[aria-current]{color:#885e0e;font-weight:bold}
@media(max-width:740px){.detail{grid-template-columns:1fr}nav{gap:9px;font-size:14px}article,aside,.tile{padding:16px}.fields{grid-template-columns:1fr}header{font-size:14px}input[type=date]{min-height:46px}}
`;
function page(title,body,lang='pt',status=200){
  return new Response(`<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(title)} · Embarque Viagem</title><style>${css}</style>
  <header><a href="/">✈ Embarque <b>Viagem</b></a><nav><a href="/">Catálogo</a><a href="/vitrine/pt">Vitrine</a><a href="/cotacoes">Cotações</a></nav></header>
  <div class="banner">Prévia privada · Sem vendas, reservas ou mensagens automáticas</div>
  <main>${body}</main><footer>Embarque Viagem · Ambiente de administração</footer></html>`,{status,headers:{
    'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow',
    'Referrer-Policy':'same-origin','X-Content-Type-Options':'nosniff',
    'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; img-src https:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"
  }});
}
const redirect=location=>new Response(null,{status:303,headers:{Location:location,'Cache-Control':'no-store'}});
const problem=(msg,status=400)=>page('Aviso',`<h1>${esc(msg)}</h1><a href="/">Voltar ao catálogo</a>`,'pt',status);
function price(p,lang){
  if(p.priceMinor===null)return select(lang,'Sob consulta','Consultar precio','Price on request');
  return new Intl.NumberFormat(locales[lang],{style:'currency',currency:p.currency}).format(p.priceMinor/100)+' '+
   (p.basis==='group'?select(lang,'por grupo','por grupo','per group'):select(lang,'por pessoa','por persona','per person'));
}
const picture=(src,alt,cls='')=>src?`<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" referrerpolicy="no-referrer">`:'';
const titleFor=(category,lang)=>select(lang,...catalog[category]);
const dayLabel=(v,l)=>v?new Date(v+'T12:00:00Z').toLocaleDateString(locales[l],{dateStyle:'long',timeZone:'UTC'}):'';
function tile(p,l){
  return `<a class="tile" href="/oferta/${p.id}">${picture(p.photos[0],p.destination)}
    <small>${esc(p.destination)}</small><h3>${esc(p.title)}</h3><p>${dayLabel(p.departure,l)}</p>
    <div class="row"><span class="price">${price(p,l)}</span><span>${select(l,'Ver viagem','Ver viaje','View trip')} →</span></div></a>`;
}

function quoteForm(lang,category,p=null,revision=0){
  const t=(...v)=>select(lang,...v);
  const field=(key,label,attrs='')=>`<label>${label}<input name="${key}" ${attrs}></label>`;
  return `<aside id="cotacao"><h2>${t('Solicitar cotação','Solicitar cotización','Request a quote')}</h2>
    <p class="muted">${t('Use dados fictícios. A simulação guarda o itinerário no painel. Nome, contato e observações são descartados.','Usa datos ficticios. La simulación queda en el panel.','Use sample details. This test stays in the dashboard.')}</p>
    <form action="/cotacoes/simular" method="post" autocomplete="off">
    <input type="hidden" name="id" value="${crypto.randomUUID()}">
    <input type="hidden" name="category" value="${category}"><input type="hidden" name="lang" value="${lang}">
    <input type="hidden" name="product" value="${p?.id||''}"><input type="hidden" name="revision" value="${revision}">
    ${field('from',t('Saída de','Origen','From'),'maxlength="100" value="'+esc(p?.origin)+'"')}
    ${field('to',t('Destino','Destino','Destination'),'required maxlength="100" value="'+esc(p?.destination)+'"')}
    <div class="fields">
    ${field('out',t('Ida','Ida','Departure'),'type="date" min="'+today()+'" value="'+esc(p?.departure)+'"')}
    ${field('back',t('Volta (opcional)','Regreso (opcional)','Return (optional)'),'type="date" min="'+today()+'" value="'+esc(p?.returnDate)+'"')}
    ${field('adults',t('Adultos','Adultos','Adults'),'required type="number" min="1" max="99" value="1"')}
    ${field('kids',t('Crianças','Niños','Children'),'required type="number" min="0" max="99" value="0"')}</div>
    ${category==='passagens'?`<label>${t('Classe','Clase','Cabin')}<select name="cabin">${[t('Econômica','Económica','Economy'),t('Executiva','Ejecutiva','Business'),t('Primeira','Primera','First')].map(v=>'<option>'+v+'</option>').join('')}</select></label>
    <label><input type="checkbox" name="direct"> ${t('Voo direto','Vuelo directo','Nonstop')}</label>`:''}
    <label><input name="flex" type="checkbox"> ${t('Datas flexíveis','Fechas flexibles','Flexible dates')}</label>
    ${field('name',t('Nome','Nombre','Name'),'maxlength="80" required')}
    <label>${t('Como prefere receber a resposta?','¿Cómo prefieres recibir la respuesta?','Preferred reply method')}<select name="channel"><option value="email">E-mail</option><option value="whatsapp">WhatsApp</option></select></label>
    ${field('email','E-mail','type="email" maxlength="160" placeholder="viajante@example.com"')}
    ${field('phone','WhatsApp','type="tel" maxlength="24" placeholder="+55 00 00000-0000"')}
    <label>${t('Preferências','Preferencias','Preferences')}<textarea name="notes" maxlength="500" rows="3"></textarea></label>
    <label><input required type="checkbox" name="consent"> ${t('Autorizo o uso dos dados para esta cotação.','Autorizo el uso de mis datos para esta cotización.','I agree to the use of my details for this quote.')}</label>
    <button>${t('Simular solicitação','Simular solicitud','Test request')}</button></form></aside>`;
}

function detail(row){
  const p=card(row),l=p.language,t=(...v)=>select(l,...v);
  const block=(label,value)=>value?`<article><h2>${label}</h2><p>${esc(value)}</p></article>`:'';
  return page(p.title,`<nav><a href="/vitrine/${l}/${p.category}?market=${p.market}">← ${titleFor(p.category,l)}</a>
    <span>Prévia individual · ${eligible(row,l,p.market)?'Visível na vitrine privada':'Fora da vitrine'}</span></nav>
    <h1>${esc(p.title)}</h1><div class="detail"><div>
    ${picture(p.photos[0],p.destination,'cover')}<div class="photos">${p.photos.slice(1).map(src=>picture(src,p.destination)).join('')}</div>
    <article><small>${esc([p.origin,p.destination].filter(Boolean).join(' → '))}</small>
    <p class="price">${price(p,l)}</p>
    <p>${[p.departure,p.returnDate].filter(Boolean).map(v=>dayLabel(v,l)).join(' — ')}</p>
    ${p.until?'<p>'+t('Oferta válida até ','Válido hasta ','Valid until ')+dayLabel(p.until,l)+'</p>':''}
    <p>${esc([p.theme,p.hotel,p.airline].filter(Boolean).join(' · '))}</p>
    <a href="#cotacao">${t('Ir para cotação','Ir a cotización','Go to quote')} ↓</a></article>
    ${block(t('Roteiro','Itinerario','Itinerary'),p.itinerary)}
    ${block(t('Serviços incluídos','Servicios incluidos','Included'),p.includes)}
    ${block(t('Não incluído','No incluido','Not included'),p.excludes)}
    ${block(t('Pagamento e condições','Pago y condiciones','Payment and terms'),p.terms)}
    </div>${quoteForm(l,p.category,p,row.revision)}</div>`,l);
}

async function listing(db,url,l,category){
  const market=url.searchParams.get('market')||markets[l];
  if(!Object.hasOwn(locales,l)||!['BR','US','LATAM'].includes(market)||
     (category&&!Object.hasOwn(catalog,category)))return problem('Página indisponível',404);
  const t=(...v)=>select(l,...v),base='/vitrine/'+l;
  const title=category?titleFor(category,l):t('Planeje sua próxima viagem','Planifica tu próximo viaje','Plan your next trip');
  const rows=await db.prepare(`SELECT data FROM products WHERE json_extract(data,'$.language')=?
    AND json_extract(data,'$.market')=? AND json_extract(data,'$.display') IN ('list','featured')
    AND json_extract(data,'$.status')='review' ORDER BY modified DESC`).bind(l,market).all();
  const cards=rows.results.map(r=>JSON.parse(r.data)).filter(p=>eligible(p,l,market)&&
    (category?p.category===category:p.display==='featured')).map(p=>tile(card(p),l)).join('');
  const path=base+(category?'/'+category:'');
  return page(title,`<div class="row"><nav>${Object.keys(locales).map(k=>`<a href="/vitrine/${k}${category?'/'+category:''}" ${l===k?'aria-current="page"':''}>${k.toUpperCase()}</a>`).join('')}</nav>
    <nav>Mercado ${Object.values(markets).map(m=>`<a href="${path}?market=${m}" ${market===m?'aria-current="page"':''}>${m}</a>`).join('')}</nav></div>
    <h1>${title}</h1><nav>${category?'<a href="'+base+'?market='+market+'">← '+t('Início','Inicio','Home')+'</a>':''}
    ${Object.keys(catalog).map(k=>`<a href="${base}/${k}?market=${market}" ${category===k?'aria-current="page"':''}>${titleFor(k,l)}</a>`).join('')}</nav>
    <hr style="margin:26px 0;border:1px solid #e4dfd4">
    ${category?'<div class="detail"><div>':'<h2>'+t('Destaques','Destacados','Highlights')+'</h2>'}
    <div class="grid">${cards||'<article>'+t('Nenhuma oferta em exibição para este mercado.','No hay ofertas para este mercado.','No offers displayed for this market.')+'</article>'}</div>
    ${category?'</div>'+quoteForm(l,category)+'</div>':''}`,l);
}

export function quoteData(form){
  const get=k=>String(form.get(k)||'').trim();
  const q=Object.fromEntries(['category','lang','product','from','to','out','back','adults','kids','name','notes','channel','cabin'].map(k=>[k,get(k)]));
  q.flex=get('flex')==='on';
  q.direct=q.category==='passagens'&&get('direct')==='on';
  q.contact=q.channel==='email'?get('email'):get('phone').replace(/[ ()-]/g,'');
  if(!Object.hasOwn(locales,q.lang)||!Object.hasOwn(catalog,q.category)||
     !validId(get('id'))||get('consent')!=='on'||!q.name||q.name.length>80||
     !q.to||q.to.length>100||q.from.length>100||q.notes.length>500||q.cabin.length>30||
     !/^[1-9]\d?$/.test(q.adults)||!/^\d{1,2}$/.test(q.kids)||
     (q.out&&(!validDay(q.out)||q.out<today()))||
     (q.back&&(!q.out||!validDay(q.back)||q.back<q.out))||
     !['email','whatsapp'].includes(q.channel)||
     (q.channel==='email'?(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(q.contact)||q.contact.length>160):!/^\+[1-9]\d{7,14}$/.test(q.contact)))
    throw Error('invalid');
  q.consent='quote-v1';
  return q;
}
async function fetchProduct(db,id){
  if(!validId(id))return null;
  const row=await db.prepare('SELECT data,revision FROM products WHERE id=?').bind(id).first();
  return row?{...JSON.parse(row.data),revision:row.revision}:null;
}
async function simulate(db,form){
  let q;
  try{q=quoteData(form)}catch{return problem('Confira as datas, os viajantes, o consentimento e o contato escolhido. No WhatsApp, inclua + e o código do país.')}
  if(q.product){
    const p=await fetchProduct(db,q.product);
    if(!p||p.status==='archived'||p.revision!==Number(form.get('revision'))||p.language!==q.lang||p.category!==q.category)
      return problem('A oferta mudou. Reabra a página para simular.',409);
    q.title=p.title;q.revision=p.revision;
  }
  // The preview never retains a real name, contact or free-form note.
  q.contact=q.channel==='email'?'viajante@example.com':'+5500000000000';
  q.name='Viajante de teste'; q.notes='';
  const id=form.get('id');
  await db.prepare("INSERT INTO quotes(id,source,data) VALUES (?,'simulation',?) ON CONFLICT(id) DO NOTHING RETURNING id")
    .bind(id,JSON.stringify(q)).first();
  return redirect('/cotacoes?teste='+id);
}
function brief(q){
  return [q.title||titleFor(q.category,q.lang),[q.from,q.to].filter(Boolean).join(' → '),
    [q.out,q.back].filter(Boolean).map(v=>dayLabel(v,q.lang)).join(' — '),
    q.adults+select(q.lang,' adulto(s) · ',' adulto(s) · ',' adult(s) · ')+q.kids+select(q.lang,' criança(s)',' niño(s)',' child(ren)'),q.cabin,
    q.direct&&select(q.lang,'Voo direto','Vuelo directo','Nonstop'),q.flex&&select(q.lang,'Datas flexíveis','Fechas flexibles','Flexible dates')].filter(Boolean).join('\n');
}
export function channels(q,number){
  const subject='Embarque Viagem · '+titleFor(q.category,q.lang);
  const message=select(q.lang,'Olá! Gostaria de uma cotação.','Hola, quisiera una cotización.','Hello, I would like a quote.')+'\n'+brief(q);
  const encoded=encodeURIComponent(message);
  return {email:'mailto:contato@embarqueviagem.com?subject='+encodeURIComponent(subject)+'&body='+encoded,
    whatsapp:/^[1-9]\d{7,14}$/.test(number||'')?'https://wa.me/'+number+'?text='+encoded:null};
}
function contactDraft(q,number){
  const urls=channels(q,number);
  return `<details><summary>Preparar mensagem para a equipe</summary>
    <p class="muted">Os links abrem o aplicativo com um texto para revisão. Só envie se quiser realizar um teste.</p>
    <nav><a rel="noreferrer" href="${esc(urls.email)}">Abrir e-mail</a>
    ${urls.whatsapp?'<a target="_blank" rel="noreferrer noopener" href="'+esc(urls.whatsapp)+'">Abrir WhatsApp</a>':''}</nav></details>`;
}
async function inbox(env,url){
  const filter=url.searchParams.get('stage')||'';
  if(filter&&!Object.hasOwn(stages,filter))return problem('Filtro inválido');
  const records=(await env.DB.prepare("SELECT * FROM quotes WHERE (?='' OR stage=?) ORDER BY created DESC,rowid DESC LIMIT 100").bind(filter,filter).all()).results;
  const sample=records.some(r=>r.id===url.searchParams.get('teste')&&r.source==='simulation');
  const channels=env.BUSINESS_WA?'WhatsApp e e-mail configurados':'Apenas e-mail configurado';
  return page('Cotações',`<h1>Cotações</h1><p>${channels} · Envio automático desativado</p>
    ${sample?'<article role="status">Simulação salva. Nenhuma mensagem foi enviada.</article>':''}
    <nav><a href="/cotacoes">Todas</a>${Object.entries(stages).map(([k,v])=>`<a href="/cotacoes?stage=${k}" ${filter===k?'aria-current="page"':''}>${v}</a>`).join('')}</nav>
    <p class="muted">Até 100 solicitações mais recentes</p>
    ${records.map(r=>{
      const q=JSON.parse(r.data);
      return `<article><small>${r.source==='simulation'?'SIMULAÇÃO':'PORTAL'} · ${esc(r.created)} UTC · ${stages[r.stage]}</small>
       <div class="detail"><div><h3>${esc(q.name)}</h3><p>${esc(brief(q))}</p>
       <p>${esc(q.channel)} · ${esc(q.contact)}</p><p>${esc(q.notes)}</p>
       ${q.product?'<a href="/oferta/'+esc(q.product)+'">Abrir viagem</a>':''}
       ${r.source==='simulation'?contactDraft(q,env.BUSINESS_WA):''}</div>
       <form method="post" action="/cotacoes/atualizar">
        <input type="hidden" name="id" value="${esc(r.id)}"><input type="hidden" name="version" value="${r.version}">
        <label>Etapa<select name="stage">${Object.entries(stages).map(([k,v])=>`<option value="${k}" ${k===r.stage?'selected':''}>${v}</option>`).join('')}</select></label>
        <button>Atualizar etapa</button>
       </form></div></article>`;
    }).join('')||'<article>Nenhuma solicitação nesta seleção.</article>'}`);
}
// Caller must verify Access and owner before invoking any route here.
export async function commerce(req,env){
  const u=new URL(req.url),db=env.DB;
  if(req.method==='GET'){
    if(u.pathname==='/cotacoes')return inbox(env,u);
    const pageMatch=u.pathname.match(/^\/vitrine\/(pt|es|en)(?:\/([a-z]+))?$/);
    if(pageMatch)return listing(db,u,pageMatch[1],pageMatch[2]);
    const match=u.pathname.match(/^\/oferta\/([a-zA-Z0-9-]+)$/);
    if(match){
      const row=await fetchProduct(db,match[1]);
      if(row)return detail(row);
    }
    return problem('Página indisponível',404);
  }
  if(req.method!=='POST'||req.headers.get('origin')!==u.origin||
    req.headers.get('content-type')?.split(';')[0]!=='application/x-www-form-urlencoded')return problem('Solicitação bloqueada',403);
  const size=Number(req.headers.get('content-length'));
  if(!size||size>12000)return problem('Confira o tamanho da solicitação',413);
  const form=new URLSearchParams(await req.text());
  if(u.pathname==='/cotacoes/simular')return simulate(db,form);
  if(u.pathname==='/cotacoes/atualizar'&&Object.hasOwn(stages,form.get('stage'))){
    const row=await db.prepare('UPDATE quotes SET stage=?, version=version+1,modified=CURRENT_TIMESTAMP WHERE id=? AND version=? RETURNING id')
      .bind(form.get('stage'),form.get('id'),Number(form.get('version'))).first();
    return row?redirect('/cotacoes'):problem('Solicitação alterada. Reabra as cotações.',409);
  }
  return problem('Operação inválida');
}
