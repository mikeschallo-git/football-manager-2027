const assert=require("node:assert/strict"), fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const web=path.join(__dirname,"../web");
const manifest=JSON.parse(fs.readFileSync(path.join(web,"manifest.webmanifest"),"utf8"));
assert.equal(manifest.name,"Football Manager 2027");
for(const icon of manifest.icons){
  const buf=fs.readFileSync(path.join(web,icon.src));
  const size=Number(icon.sizes.split("x")[0]);
  assert.equal(buf.readUInt32BE(16),size);assert.equal(buf.readUInt32BE(20),size);
}
const privateArt=fs.readFileSync(path.join(web,"private-collectibles.png"));assert(privateArt.readUInt32BE(16)===privateArt.readUInt32BE(20));
const cacheStore=new Map(), listeners={};
const fileMap=url=>url==="."||url==="./"?"index.html":url.replace(/^\.\//,"");
const context=vm.createContext({
  self:{location:{origin:"http://127.0.0.1:8765"},addEventListener:(type,fn)=>listeners[type]=fn,skipWaiting:()=>Promise.resolve(),clients:{claim:()=>Promise.resolve()}},
  caches:{
    open:async()=>({addAll:async requests=>{for(const r of requests){const filename=fileMap(r.url);assert(fs.existsSync(path.join(web,filename)),filename);cacheStore.set(r.url,{url:r.url,ok:true,bytes:fs.readFileSync(path.join(web,filename))});}}}),
    keys:async()=>["flutlicht-v0.2.0","flutlicht-v0.2.1","flutlicht-v0.2.2","flutlicht-v0.4","flutlicht-v0.4.1","flutlicht-v0.4.1a","flutlicht-v0.4.1b","flutlicht-v0.5","flutlicht-v0.5.1","flutlicht-v0.5.2","flutlicht-v0.7.1","flutlicht-v0.7.1a","flutlicht-v0.7.1b","flutlicht-v0.7.1c","other"],delete:async key=>{assert(["flutlicht-v0.2.0","flutlicht-v0.2.1","flutlicht-v0.2.2","flutlicht-v0.4","flutlicht-v0.4.1","flutlicht-v0.4.1a","flutlicht-v0.4.1b","flutlicht-v0.5","flutlicht-v0.5.1","flutlicht-v0.5.2","flutlicht-v0.7.1","flutlicht-v0.7.1a","flutlicht-v0.7.1b","flutlicht-v0.7.1c"].includes(key));return true;},
    match:async key=>cacheStore.get(typeof key==="string"?key:key.url)
  },
  Request:class{constructor(url){this.url=url}},
  URL:class extends URL{constructor(url){super(url,"http://127.0.0.1:8765/")}},
  Response:{error:()=>({ok:false})},
  fetch:async()=>{throw new Error("Offline");}
});
vm.runInContext(fs.readFileSync(path.join(web,"sw.js"),"utf8"),context);
(async()=>{
  let result;listeners.install({waitUntil:v=>result=v});await result;
  listeners.activate({waitUntil:v=>result=v});await result;
  for(const name of ["cover.webp","private-collectibles.png","icon-192.png","icon-512.png","apple-touch-icon.png","icon-maskable-512.png","manifest.webmanifest","manager.js","app.js"]){
    listeners.fetch({request:{method:"GET",url:"./"+name},respondWith:v=>result=v});
    const response=await result;assert(response.ok);assert(response.bytes.length>0);
  }
  listeners.fetch({request:{method:"GET",url:"./unavailable",mode:"navigate"},respondWith:v=>result=v});
  assert.equal((await result).url,"./index.html");
  console.log("App-Icons, Cover, Manifest und simulierter Offline-Cache geprüft.");
})().catch(err=>{console.error(err);process.exitCode=1;});
