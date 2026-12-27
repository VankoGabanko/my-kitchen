import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({base:'./',plugins:[react(),{
 name:'cookbook-pwa',
 generateBundle(_options,bundle){
  const files=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png',...Object.keys(bundle).filter(x=>x!=='index.html').map(x=>'./'+x)]
  const content=JSON.stringify(files)+Object.values(bundle).map(x=>x.type==='asset'?String(x.source):x.code).join('');let value=2166136261;for(let i=0;i<content.length;i++)value=Math.imul(value^content.charCodeAt(i),16777619);const hash=(value>>>0).toString(16)
  this.emitFile({type:'asset',fileName:'sw.js',source:`const CACHE='my-kitchen-${hash}';
const FILES=${JSON.stringify(files)};
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('my-kitchen-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(self.registration.scope))return;if(event.request.mode==='navigate'){event.respondWith(caches.open(CACHE).then(cache=>cache.match(new URL('index.html',self.registration.scope).href,{ignoreVary:true})).then(c=>c||fetch(event.request)));return}if(FILES.some(f=>new URL(f,self.registration.scope).href===url.href))event.respondWith(caches.open(CACHE).then(cache=>cache.match(url.href,{ignoreVary:true})).then(c=>c||fetch(event.request)))});
`})
 }
}]})
