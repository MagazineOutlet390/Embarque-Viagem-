import {readFileSync,writeFileSync} from 'node:fs';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
writeFileSync('Embarque-Catalogo.html',read('panel.html').replace(/^import .*products\.mjs';$/m,()=>read('products.mjs')));
