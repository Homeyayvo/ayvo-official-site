import {checkTemplate} from './companion/fl-template-format.js';

let connection;
function database() {
  return connection ??= new Promise((resolve,reject) => {
    const req = indexedDB.open('ayvo-fl-templates',1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore('lists');
      req.result.createObjectStore('files');
    };
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
  }).catch(error=>{connection=null; throw error;});
}

async function edit(owner, change) {
  if (!owner) throw Error('Reconnecte-toi à AYVO.');
  const db = await database();
  return new Promise((resolve,reject)=>{
    const tx = db.transaction(['lists','files'], change?'readwrite':'readonly');
    const lists = tx.objectStore('lists'), files = tx.objectStore('files');
    let result, failure;
    tx.oncomplete = () => resolve(result);
    tx.onabort = () => reject(failure || tx.error);
    const get = lists.get(owner);
    get.onsuccess = () => {
      result = get.result || {items:[],defaultId:''};
      if (!change) return;
      try {
        change(result,files);
        lists.put(result,owner);
      } catch(error) {failure=error;tx.abort();}
    };
  });
}
export async function validateFile(file) {
  checkTemplate(new Uint8Array(await file.slice(0,22).arrayBuffer()),file.size);
  return file;
}
export function localTemplates(owner) {
  return {
    list: () => edit(owner),
    async add(title, file, source=null) {
      await validateFile(file);
      // Persist actual bytes, independent of the dropped file's original location.
      file = new Blob([await file.arrayBuffer()], {type:'application/octet-stream'});
      title = title.trim().slice(0,90) || 'Sans titre';
      return edit(owner,(list,files)=>{
        if (source && list.items.some(item=>item.source?.id===source.id)) return;
        const id=crypto.randomUUID();
        list.items.push({id,title,source});
        files.add(file,[owner,id]);
      });
    },
    setDefault(id) {
      return edit(owner,list=>{
        if (id && !list.items.some(item=>item.id===id)) throw Error('Template introuvable.');
        list.defaultId=id;
      });
    },
    remove(id) {
      return edit(owner,(list,files)=>{
        list.items=list.items.filter(item=>item.id!==id);
        if (id===list.defaultId) list.defaultId='';
        files.delete([owner,id]);
      });
    },
    async file(id) {
      if (id===undefined) id=(await edit(owner)).defaultId;
      if (!id) return null;
      const db=await database();
      const file=await new Promise((resolve,reject)=>{
        const req=db.transaction('files').objectStore('files').get([owner,id]);
        req.onsuccess=()=>resolve(req.result);
        req.onerror=()=>reject(req.error);
      });
      if (!file) throw Error('Template introuvable. Choisis-en une autre.');
      return validateFile(file);
    }
  };
}
