const STORAGE='atary-full-local-preview-db-v1';
let db;
export async function prepareAtaryDatabase(){
 if(db)return;
 if(!window.initSqlJs){await new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='/sql-wasm.js';s.onload=resolve;s.onerror=()=>reject(new Error('No se cargó SQLite local.'));document.head.append(s);});}
 const sql=await window.initSqlJs({locateFile:name=>'/'+name});
 const restored=window.localStorage.getItem(STORAGE);
 db=restored?new sql.Database(Uint8Array.from(atob(restored),x=>x.charCodeAt(0))):new sql.Database();
}
function persist(){const bytes=db.export();let encoded='';for(let i=0;i<bytes.length;i+=16384)encoded+=String.fromCharCode(...bytes.subarray(i,i+16384));window.localStorage.setItem(STORAGE,btoa(encoded));}
function getAllSync(sql,...params){const st=db.prepare(sql);try{if(params.length)st.bind(params);const results=[];while(st.step())results.push(st.getAsObject());return results;}finally{st.free();}}
export function openDatabaseSync(){
 if(!db)throw new Error('La base de prueba todavía no se inició.');
 return { getAllSync, getFirstSync:(sql,...params)=>getAllSync(sql,...params)[0]??null,
 execSync(sql){db.exec(sql);persist();},runSync(sql,...params){db.run(sql,params);const changes=db.getRowsModified();const lastInsertRowId=getAllSync('SELECT last_insert_rowid() AS id')[0].id;persist();return {changes,lastInsertRowId};}};
}