import {test} from 'node:test';
import assert from 'node:assert/strict';
import {product,preview,restore} from '../tools/catalog/products.mjs';
const base={id:'test',category:'pacotes',destination:'Lima',title:'Andes',currency:'BRL',language:'pt',market:'BR',status:'draft',basis:'person',supplier:'private',commission:'12,50'};
test('only allowlisted fields leave private catalog',()=>{
  const view=preview({...base,amount:'123,50',notes:'private'});
  assert.equal(view.priceMinor,12350);
  for(const key of ['commission','supplier','notes','status']) assert.ok(!(key in view));
  assert.equal(preview(base).priceMinor,null);
});
test('no publishing, invalid prices, dates or incomplete review',()=>{
  for(const patch of [{status:'published'},{status:'review'},{amount:'0'},{commission:'101'},{until:'2027-02-29'},{departure:'2027-01-01',until:'2027-02-01'},{photo:'javascript:void(0)'}])
    assert.throws(()=>product({...base,...patch}));
});
test('backup validates the entire collection',()=>{
  const backup=items=>JSON.stringify({schema:'ev-catalog-1',items});
  assert.deepEqual(restore(backup([base])),[product(base)]);
  assert.throws(()=>restore(backup([base,base])));
  assert.throws(()=>restore(backup([{...base,status:'active'}])));
});
