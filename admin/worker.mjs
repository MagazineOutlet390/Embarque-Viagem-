import {commercialProduct,commerce} from './commerce.mjs';
import html from './panel.html';
const origin='https://admin.embarqueviagem.com';
const issuer='https://plain-cloud-8968.cloudflareaccess.com';
const audience='6c7411126ef992e38c7f1389c7c88f21cdfdca8256a8d4ed82c8eff14d757c08';
const encoder=new TextEncoder();
function bytes(s){
  const raw=s.replace(/-/g,'+').replace(/_/g,'/');
  return Uint8Array.from(atob(raw.padEnd(Math.ceil(raw.length/4)*4,'=')),c=>c.charCodeAt(0));
}
function decode(s){return JSON.parse(new TextDecoder().decode(bytes(s)))}
async function loadKeys(){
  const response=await fetch(issuer+'/cdn-cgi/access/certs',{redirect:'manual',headers:{Accept:'application/json'}});
  if(response.status!==200)throw Error('http-'+response.status);
  const doc=await response.json();
  const keys=doc.keys.filter(k=>k.kty==='RSA' && k.kid && k.n && k.e);
  if(!keys.length)throw Error('empty');
  return keys;
}
let keys,expires=0;
async function verifySession(req,env){
  // Never log assertions, cookies, claims or addresses.
  let stage='A01';
  try{
    const token=req.headers.get('Cf-Access-Jwt-Assertion') ||
      req.headers.get('cookie')?.match(/(?:^|;\s*)CF_Authorization=([^;]+)/)?.[1];
    if(!env.OWNER_EMAIL || !token || token.length>16000)return stage;
    stage='A02';
    const parts=token.split('.');
    if(parts.length!==3)return stage;
    const [h,p,s]=parts, header=decode(h),claims=decode(p),now=Date.now()/1000;
    if(header.alg!=='RS256'||typeof header.kid!=='string'|| !header.kid)return stage;
    if(claims.iss!==issuer)return 'A03';
    const aud=Array.isArray(claims.aud)?claims.aud:[claims.aud];
    if(!aud.includes(audience))return 'A04';
    if(!Number.isFinite(claims.exp)||claims.exp<=now ||
      (claims.nbf!=null && (!Number.isFinite(claims.nbf)||claims.nbf>now)))return 'A05';
    stage='A06';
    if(typeof claims.email!=='string'|| !claims.email.trim() ||
       claims.email.trim().toLowerCase()!==env.OWNER_EMAIL.trim().toLowerCase())return stage;
    stage='A07';
    if(now>=expires){
      keys=await loadKeys();
      expires=now+300;
    }
    stage='A08';
    const jwk=keys.find(k=>k.kid===header.kid && k.kty==='RSA');
    if(!jwk)return stage;
    stage='A09';
    const key=await crypto.subtle.importKey('jwk',{kty:'RSA',n:jwk.n,e:jwk.e},
      {name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    stage='A10';
    return await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,bytes(s),encoder.encode(h+'.'+p))?null:stage;
  }catch{return stage}
}
function reply(data,status=200,page=false){
  return new Response(page?data:JSON.stringify(data),{status,headers:{
    'content-type':(page?'text/html':'application/json')+'; charset=utf-8',
    'cache-control':'private, no-store','x-robots-tag':'noindex, nofollow',
    'x-content-type-options':'nosniff','referrer-policy':'no-referrer',
    'content-security-policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; img-src https:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
  }});
}
async function handle(req,env){
  const u=new URL(req.url);
  const reason=u.origin===origin?await verifySession(req,env):'A00';
  if(reason){
    const message='Acesso negado. Referência '+reason;
    if(u.pathname!=='/')return reply(message,403);
    return reply('<!doctype html><html lang="pt-BR"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Embarque Viagem</title><main style="font:18px system-ui;margin:10%;color:#102d43"><h1>Embarque Viagem</h1><p>'+message+'</p><p>Se precisar de ajuda, informe apenas a referência acima.</p><a href="/cdn-cgi/access/logout">Sair da sessão</a></main></html>',403,true);
  }
  if(u.pathname==='/' && req.method==='GET')return reply(html,200,true);
  if(/^\/(?:cotacoes|vitrine|oferta)(?:\/|$)/.test(u.pathname))return commerce(req,env);
  const db=env.DB;
  if(req.method==='GET' && u.pathname==='/api/history'){
    const id=u.searchParams.get('id')||'';
    return reply((await db.prepare('SELECT revision,modified,status,title FROM history WHERE product_id=? ORDER BY revision DESC LIMIT 30').bind(id).all()).results);
  }
  if(u.pathname!=='/api/products')return reply('Página inexistente',404);
  if(req.method==='GET'){
    const rows=await db.prepare('SELECT data,revision FROM products ORDER BY modified DESC,id').all();
    return reply(rows.results.map(r=>({...JSON.parse(r.data),revision:r.revision})));
  }
  if(req.method!=='POST')return reply('Método inválido',405);
  if(req.headers.get('origin')!==origin || req.headers.get('x-catalog')!=='1' ||
    req.headers.get('content-type')!=='application/json')return reply('Origem inválida',403);
  const size=Number(req.headers.get('content-length'));
  if(!size||size>32000)return reply('Revise o tamanho dos dados',413);
  let item,revision;
  try{
    const raw=await req.json();
    revision=raw.revision;
    if(!Number.isSafeInteger(revision)||revision<0)throw Error();
    item=commercialProduct(raw);
  }catch{return reply('Confira as fotos, a validade e as datas do produto',422)}
  const json=JSON.stringify(item);
  // D1 counts the history trigger too. Only the product row determines success.
  const result=revision===0
    ? await db.prepare('INSERT INTO products(id,data) VALUES (?,?) ON CONFLICT(id) DO NOTHING RETURNING revision').bind(item.id,json).first()
    : await db.prepare('UPDATE products SET data=?, revision=revision+1,modified=CURRENT_TIMESTAMP WHERE id=? AND revision=? RETURNING revision').bind(json,item.id,revision).first();
  if(!result)return reply('A versão salva mudou. Copie suas alterações antes de recarregar o catálogo.',409);
  return reply({...item,revision:result.revision});
}
export default {async fetch(req,env){
  try{return await handle(req,env)}catch{return reply('Falha ao acessar o catálogo',503)}
}};
