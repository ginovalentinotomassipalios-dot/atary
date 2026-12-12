const fs=require('node:fs'),p=require('node:path');
const vendor=p.dirname(require.resolve('sql.js/dist/sql-wasm.js'));
const dest=p.resolve(__dirname,'../public');
fs.mkdirSync(dest,{recursive:true});
for(const name of ['sql-wasm.js','sql-wasm.wasm'])fs.copyFileSync(p.join(vendor,name),p.join(dest,name));