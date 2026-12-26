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
  </style>`)
  +'<main><h1>Catálogo privado</h1><p id="summary">Carregando produtos…</p>'
  +part('<article>','<h2>Dados locais')
  +'<h2>Histórico do produto</h2><pre id="history"></pre></aside>'
  +part('<form id','import {categories').replace('Salvar no dispositivo','Salvar no catálogo')
  +read('../tools/catalog/products.mjs')
  +part('const el=', 'let items=')
  +read('online.mjs')
  +part('function edit(', 'const read=')
    .replace('form.reset();',`form.reset();revision=p?.revision||0; historyFor(p?.id);`)
    .replace("dirty=false;","dirty=false; draw(); if(innerWidth<721 && items.length)form.scrollIntoView();")
    .replace("b.onclick=", "if(p.id===current)b.className='selected';b.onclick=")
  +part('const read=', 'form.onsubmit')
  +part("el('show').onclick=", "el('backup').onclick=")
  +part('window.onbeforeunload=', 'try{snapshot=')
  +'init();</script></html>';
writeFileSync(new URL('panel.html',import.meta.url),page);
