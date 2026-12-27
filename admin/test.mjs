import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {generateKeyPairSync,sign} from 'node:crypto';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
const worker=read('worker.mjs').replace("import html from './panel.html';",'const html="test";')
.replace('../tools/catalog/products.mjs',new URL('../tools/catalog/products.mjs',import.meta.url).href);
const handler=(await import('data:text/javascript;base64,'+Buffer.from(worker).toString('base64'))).default;
const sql=new DatabaseSync(':memory:');
sql.exec(read('schema.sql'));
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
   for(const path of ['/','/api/products','/api/history'])assert.equal((await request(bad,undefined,origin,path)).status,403);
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
