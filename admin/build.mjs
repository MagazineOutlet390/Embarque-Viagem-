// Build the Worker text module from the offline editor, without its local storage or backup logic.
import {readFileSync,writeFileSync} from 'node:fs';
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8');
const base=read('../tools/catalog/panel.html');
const part=(a,b)=>{
  const i=base.indexOf(a),j=base.indexOf(b,i);
  if(i<0||j<0)throw Error('Editor template changed');
  return base.slice(i,j);
};
const page=part('<!doctype','<main>')
  .replace(/<meta http-equiv=.*\n/,'')
  .replace('Catálogo local · Sem publicação','<a style="color:white" href="/cdn-cgi/access/logout">Sair da conta</a>')
  .replace('Catálogo local','Painel privado')
  .replace('</style>',`
  header{border-bottom:3px solid #dbb16c}
  #summary{color:#145955;font-weight:600}
  #list button{font-size:14px;line-height:1.6}
  #list .selected{background:#e7f3f1;border-color:#12625e}
  #history{font-size:13px}input,select,textarea{font-size:16px}
  #card{background:white;border-radius:16px;border:1px solid #cedadd;box-shadow:0 8px 24px #102d4312;padding:20px}
  #card img{width:calc(100% + 40px);max-height:340px;aspect-ratio:16/9;object-fit:cover;display:block;margin:-20px -20px 20px;border-radius:16px 16px 0 0}
  #card h3{font: bold 26px Georgia;margin:8px 0 14px;color:#102d43}
  #card small{font-weight:700;letter-spacing:.04em;color:#886525}
  #card strong{display:block;color:#12625e;font: bold 19px system-ui;margin-bottom:18px}
  #card p{margin:5px 0}#card h4{margin:16px 0 0}
  .shortcuts a,#detailLink{background:#102d43;color:white;font-weight:600;padding:10px 14px;border-radius:8px;text-decoration:none}
  #detailLink:not([hidden]){display:inline-block;margin:0 0 12px}
  textarea{min-height:102px}#gallerySet{display:block}#gallerySet label{display:block;margin-bottom:10px}
  </style>`)
  +'<main><h1>Catálogo privado</h1><p id="summary">Carregando produtos…</p>'
  +'<nav class="shortcuts"><a href="/vitrine/pt">Vitrine privada</a><a href="/vitrine/pt/pacotes">Pacotes</a><a href="/vitrine/pt/passagens">Passagens</a><a href="/cotacoes">Cotações</a></nav>'
  +part('<article>','<h2>Dados locais')
  +'<h2>Histórico do produto</h2><pre id="history"></pre></aside>'
  +part('<form id','import {categories').replace('Salvar no dispositivo','Salvar no catálogo')
    .replace('<section id="offer"></section>','<section id="offer"></section><h2>Página da viagem</h2><section id="gallerySet"></section>')
    .replace('<h1 id="heading">Novo produto</h1>','<h1 id="heading">Novo produto</h1><a id="detailLink" hidden target="_blank" rel="noopener">Abrir página salva ↗</a>')
    .replace('Revisão e arquivamento são estados internos.', 'A vitrine é privada. Escolha Em revisão e preencha fornecedor, validade, serviços e condições. Arquivar ou voltar a rascunho retira a oferta da vitrine.')
    .replace('<pre id="card"></pre>','<div id="card" aria-live="polite"></div>')
    .replace('Nenhum produto vai ao site.', 'Nenhum produto vai ao site. Ao abrir a prévia, a foto é carregada do endereço informado.')
  +read('../tools/catalog/products.mjs')
  +part('const el=', 'let items=')
  +read('online.mjs')
  +part('function edit(', 'const read=')
    .replace('field.value=p[field.name]',"field.value=p[field.name]??(field.name==='display'?'off':'')")
    .replace('form.reset();',`form.reset();revision=p?.revision||0; historyFor(p?.id); detailLinkFor(p);`)
    .replace("dirty=false;","dirty=false; draw(); if(innerWidth<721 && items.length)form.scrollIntoView();")
    .replace("b.onclick=", "if(p.id===current)b.className='selected';b.onclick=")
  +part('const read=', 'form.onsubmit')
    .replace("const read=()=>product({...Object.fromEntries(new FormData(form)),id:current||crypto.randomUUID()});","const read=()=>readFullProduct();")
    .replace("dirty=true;","dirty=true;detailLinkFor(null);")
  +"el('show').onclick=()=>{try{previewCard(preview(read()))}catch(err){message(err.message)}};"+'\n'
  +part('window.onbeforeunload=', 'try{snapshot=')
  +'init();</script></html>';
writeFileSync(new URL('panel.html',import.meta.url),page);
