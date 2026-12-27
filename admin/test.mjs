import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {generateKeyPairSync,sign} from 'node:crypto';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const worker=read('worker.mjs').replace("import html from './panel.html';",'const html="test";')
.replace('./commerce.mjs',new URL('./commerce.mjs',import.meta.url).href);
const handler=(await import('data:text/javascript;base64,'+Buffer.from(worker).toString('base64'))).default;
const sql=new DatabaseSync(':memory:');
sql.exec(read('schema.sql'));
sql.exec(read('quotes.sql'));
const DB={prepare:q=>({bind:(...a)=>({first:()=>sql.prepare(q).get(...a)??null,all:()=>({results:sql.prepare(q).all(...a)})}),all:()=>({results:sql.prepare(q).all()})})};
const {privateKey,publicKey}=generateKeyPairSync('rsa',{modulusLength:2048});
const email='owner@example.invalid';
const enc=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
const jwt=claims=>{
 const raw=enc({alg:'RS256',kid:'test'})+'.'+enc({email,iss:worker.match(/const issuer='([^']+)/)[1],aud:[worker.match(/const audience='([^']+)/)[1]],exp:Date.now()/1000+60,...claims});
 return raw+'.'+sign('sha256',Buffer.from(raw),privateKey).toString('base64url');
};
const origin='https://admin.embarqueviagem.com';
const request=(token='',body,site=origin,path='/api/products',owner=email)=>{
 const headers={'Cf-Access-Jwt-Assertion':token,'content-type':'application/json','x-catalog':'1',origin:site};
 if(token.startsWith('cookie:')){
   delete headers['Cf-Access-Jwt-Assertion'];
   headers.cookie='a=b; CF_Authorization='+token.slice(7);
 }
 if(body)headers['content-length']=String(Buffer.byteLength(JSON.stringify(body)));
 return handler.fetch(new Request(origin+path,{headers,method:body?'POST':'GET',body:JSON.stringify(body)}),{DB,OWNER_EMAIL:owner});
};
test('Access, owner, CSRF, D1 revisions and history',async t=>{
 t.mock.method(globalThis,'fetch',async()=>Response.json({keys:[{...publicKey.export({format:'jwk'}),kid:'test'}]}));
 const ok=jwt({});
 assert.equal((await request('cookie:'+ok)).status,200);
 assert.equal((await request('cookie:'+jwt({email:'other@example.invalid'}))).status,403);
 assert.equal((await request('cookie:'+ok.slice(0,-10)+'AAAAAAAAAA')).status,403);
 assert.equal((await request(jwt({aud:worker.match(/const audience='([^']+)/)[1]}))).status,200);
 for(const bad of ['',jwt({email:'other@example.invalid'}),jwt({exp:10}),jwt({aud:['other']}),jwt({iss:'wrong'}),ok.slice(0,-10)+'AAAAAAAAAA']){
   for(const path of ['/','/api/products','/api/history','/cotacoes','/vitrine/pt','/oferta/t1','/cotacoes/simular'])assert.equal((await request(bad,undefined,origin,path)).status,403);
 }
 assert.equal((await request(ok,undefined,origin,'/','')).status,403);
 const row={id:'t1',title:'Test',destination:'Rio',status:'draft',market:'BR',category:'pacotes',currency:'BRL',language:'pt',basis:'person',revision:0};
 assert.equal((await request(ok,row,'https://example.invalid')).status,403);
 assert.equal((await request(ok,{...row,status:'published'})).status,422);
 const before=sql.prepare('SELECT total_changes() AS n').get().n;
 const created=await request(ok,row);
 assert.equal(sql.prepare('SELECT total_changes() AS n').get().n-before,2);
 assert.equal(created.status,200);
 assert.equal((await created.json()).revision,1);
 assert.equal((await request(ok,row)).status,409);
 const edited=await request(ok,{...row,status:'archived',revision:1});
 assert.equal(edited.status,200);
 assert.equal((await edited.json()).revision,2);
 assert.equal((await request(ok,{...row,revision:1})).status,409);
 assert.equal((await (await request(ok)).json())[0].status,'archived');
 assert.equal((await (await request(ok,undefined,origin,'/api/history?id=t1')).json()).length,2);
});
test('certificates: never follow redirects, fail closed, retry on next request',async t=>{
 const fresh=(await import('data:text/javascript;base64,'+Buffer.from(worker+'\n// fresh isolate').toString('base64'))).default;
 const mock=t.mock.method(globalThis,'fetch',async()=>new Response('',{status:302}));
 const req=new Request(origin+'/',{headers:{'Cf-Access-Jwt-Assertion':jwt({})}});
 const env={DB,OWNER_EMAIL:email};
 const denied=await fresh.fetch(req,env);
 assert.equal(denied.status,403);
 assert.match(await denied.text(),/A07/);
 assert.equal(mock.mock.calls[0].arguments[1].redirect,'manual');
 mock.mock.mockImplementation(async()=>Response.json({keys:[{...publicKey.export({format:'jwk'}),kid:'test'}]}));
 assert.equal((await fresh.fetch(req,env)).status,200);
});

import {commercialProduct,eligible,card,commerce} from './commerce.mjs';
const offer={id:'bible',category:'pacotes',language:'pt',market:'BR',title:'Turquia & Armênia',destination:'Armênia',origin:'Campinas',
  status:'review',until:'2098-12-01',departure:'2098-12-05',returnDate:'2098-12-19',supplier:'PRIVSUPPLIER',commission:'17.89',
  display:'featured',gallery:'https://example.com/a.jpg\nhttps://example.com/b.jpg',includes:'Hospedagem',terms:'Consultar',itinerary:'Dia 1 <script>alert(1)</script>',
  excludes:'Bebidas',currency:'BRL',amount:'2330',basis:'person'};
test('dates, approval state, market, gallery and private fields',()=>{
 const p=commercialProduct(offer);
 assert.ok(eligible(p,'pt','BR','2098-12-01'));
 assert.ok(!eligible(p,'pt','BR','2098-12-02'));
 assert.ok(!eligible(p,'pt','US'));
 assert.ok(!eligible(p,'es','BR'));
 for(const status of ['archived','draft'])assert.equal(commercialProduct({...offer,status}).display,'off');
 for(const delta of [{gallery:'javascript:alert(0)'},{returnDate:'2026-05-03'},{gallery:'https://example.org/i\n'.repeat(7)},{display:'live'}])
   assert.throws(()=>commercialProduct({...offer,...delta}));
 assert.equal(card(p).photos.length,2);
 assert.doesNotMatch(JSON.stringify(card(p)),/commission|supplier|PRIVSUPPLIER|17\.89/);
});
const routes=(path,body,site=origin)=>{
 const text=body&&new URLSearchParams(body).toString();
 return commerce(new Request(origin+path,body?{method:'POST',body:text,headers:{origin:site,'content-type':'application/x-www-form-urlencoded','content-length':String(Buffer.byteLength(text))}}:{}),{DB,BUSINESS_WA:'5500000000000'});
};
test('localized private pages, submission, replay, consent and concurrent edits',async()=>{
 const insert=sql.prepare('INSERT INTO products(id,data) VALUES (?,?)');
 insert.run(offer.id,JSON.stringify(commercialProduct(offer)));
 for(const path of ['/vitrine/pt','/vitrine/pt/pacotes','/oferta/bible']){
   const res=await routes(path);assert.equal(res.status,200);
   const html=await res.text();assert.match(html,/Turquia &amp; Armênia/);assert.doesNotMatch(html,/PRIVSUPPLIER|17\.89|<script>/);
 }
 for(const l of ['pt','es','en']){
   for(const cat of ['pacotes','passagens','seguro','passeios','veiculos','esim','hospedagem','transfers','cruzeiros']){
     const res=await routes('/vitrine/'+l+'/'+cat);assert.equal(res.status,200);
     if(l!=='pt')assert.doesNotMatch(await res.text(),/Turquia/);
   }
 }
 const body={product:'bible',revision:1,id:'trial-1',lang:'pt',category:'pacotes',from:'São Paulo',to:'Turquia',adults:2,kids:0,name:'EXAMPLEUSER',channel:'email',email:'test@example.org',consent:'on'};
 const post=b=>routes('/cotacoes/simular',b);
 assert.equal((await routes('/cotacoes/simular',body,'https://example.org')).status,403);
 for(const patch of [{consent:''},{email:'bad'},{adults:0},{out:'2099-01-03',back:'2099-01-01'}])assert.equal((await post({...body,...patch})).status,400);
 assert.equal((await post({...body,revision:0})).status,409);
 for(let i=0;i<2;i++)assert.equal((await post(body)).status,303);
 assert.equal(sql.prepare('SELECT count(*) AS n FROM quotes').get().n,1);
 const inbox=await (await routes('/cotacoes')).text();
 assert.match(inbox,/SIMULAÇÃO/);assert.ok(inbox.includes('https://wa.me/5500000000000?text='));assert.ok(inbox.includes('mailto:contato@embarqueviagem.com'));assert.doesNotMatch(inbox,/EXAMPLEUSER|test@example.org/);
 const update=()=>routes('/cotacoes/atualizar',{id:'trial-1',version:1,stage:'working'});
 assert.equal((await update()).status,303);assert.equal((await update()).status,409);
});
