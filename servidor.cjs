'use strict';
const fs=require('node:fs'), http=require('node:http'), path=require('node:path');
const root=path.join(__dirname,'dist');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.wasm':'application/wasm','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.ico':'image/x-icon','.ttf':'font/ttf','.woff2':'font/woff2'};
http.createServer((q,r)=>{
 if(!['GET','HEAD'].includes(q.method)||!['127.0.0.1:4178','localhost:4178'].includes(q.headers.host)){r.writeHead(403);return r.end();}
 let url;try{url=decodeURIComponent(new URL(q.url,'http://127.0.0.1:4178').pathname);}catch{r.writeHead(400);return r.end();}
 const rel=url==='/'?'index.html':url.slice(1);const location=path.resolve(root,rel);
 if(!location.startsWith(root+path.sep)){r.writeHead(404);return r.end();}
 fs.stat(location,(err,st)=>{if(err||!st.isFile()){r.writeHead(404);return r.end();}
 r.writeHead(200,{'Content-Type':mime[path.extname(location)]||'application/octet-stream','Content-Length':st.size,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Embedder-Policy':'require-corp','Cross-Origin-Resource-Policy':'same-origin'});
 if(q.method==='HEAD')r.end();else fs.createReadStream(location).on('error',()=>r.destroy()).pipe(r);});
}).listen(4178,'127.0.0.1',()=>console.log('Atary completa: http://127.0.0.1:4178/'));