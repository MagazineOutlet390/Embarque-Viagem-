import {product} from '../tools/catalog/products.mjs';
import html from './panel.html';
const origin='https://admin.embarqueviagem.com';
const issuer='https://plain-cloud-8968.cloudflareaccess.com';
const audience='6c7411126ef992e38c7f1389c7c88f21cdfdca8256a8d4ed82c8eff14d757c08';
const encoder=new TextEncoder();
function bytes(s){
  return Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
}
function decode(s){return JSON.parse(new TextDecoder().decode(bytes(s)))}
let keys,expires=0;
async function authorized(req,env){
  try{
    const token=req.headers.get('Cf-Access-Jwt-Assertion');
    if(!env.OWNER_EMAIL || !token || token.length>16000)return false;
    const parts=token.split('.');
    if(parts.length!==3)return false;
    const [h,p,s]=parts, header=decode(h),claims=decode(p),now=Date.now()/1000;
    if(header.alg!=='RS256'|| !header.kid || claims.iss!==issuer ||
       !Array.isArray(claims.aud)|| !claims.aud.includes(audience) ||
       !Number.isFinite(claims.exp)|| claims.exp<=now ||
       (claims.nbf!=null && (!Number.isFinite(claims.nbf)||claims.nbf>now)) ||
       claims.email?.toLowerCase()!==env.OWNER_EMAIL.toLowerCase()) return false;
    if(now>=expires){
      const res=await fetch(issuer+'/cdn-cgi/access/certs',{redirect:'error'});
      if(!res.ok)return false;
      keys=(await res.json()).keys;
      expires=now+300;
    }
    const jwk=keys.find(k=>k.kid===header.kid && k.kty==='RSA');
    if(!jwk)return false;
    const key=await crypto.subtle.importKey('jwk',jwk,{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']);
    return await crypto.subtle.verify('RSASSA-PKCS1-v1_5',key,bytes(s),encoder.encode(h+'.'+p));
  }catch{return false}
}
function reply(data,status=200,page=false){
  return new Response(page?data:JSON.stringify(data),{status,headers:{
    'content-type':(page?'text/html':'application/json')+'; charset=utf-8',
    'cache-control':'private, no-store','x-robots-tag':'noindex, nofollow',
    'x-content-type-options':'nosniff','referrer-policy':'no-referrer',
    'content-security-policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
  }});
}
async function handle(req,env){
  const u=new URL(req.url);
  if(u.origin!==origin || !await authorized(req,env))return reply('Acesso negado',403);
  if(u.pathname==='/' && req.method==='GET')return reply(html,200,true);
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
    item=product(raw);
  }catch{return reply('Revise os dados do produto',422)}
  const json=JSON.stringify(item);
  const result=revision===0
    ? await db.prepare('INSERT INTO products(id,data) VALUES (?,?) ON CONFLICT(id) DO NOTHING').bind(item.id,json).run()
    : await db.prepare('UPDATE products SET data=?, revision=revision+1,modified=CURRENT_TIMESTAMP WHERE id=? AND revision=?').bind(json,item.id,revision).run();
  if(result.meta.changes!==1)return reply('Versão alterada em outro dispositivo. Recarregue antes de editar.',409);
  return reply({...item,revision:revision+1});
}
export default {async fetch(req,env){
  try{return await handle(req,env)}catch{return reply('Falha ao acessar o catálogo',503)}
}};
