import {createClient} from '@supabase/supabase-js'
import {type Recipe,type Category,toData} from './model'
const url=import.meta.env.VITE_SUPABASE_URL
const key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const client=url&&key&&!url.includes('YOUR_PROJECT')?createClient(url,key):null
const demoKey='my-kitchen-demo-v1'
type Collection={recipes:Recipe[];categories:Category[]}
const check=(error:unknown)=>{if(error)throw error}
export class Repository{
 constructor(public uid:string,public demo:boolean){}
 private read():Collection{const data=localStorage.getItem(demoKey);return data?JSON.parse(data):{recipes:[],categories:[]}}
 private write(data:Collection){localStorage.setItem(demoKey,JSON.stringify(data))}
 async load():Promise<Collection>{
 if(this.demo)return this.read()
 const recipes:Recipe[]=[];const categories:Category[]=[];const size=500;
 for(let offset=0;;offset+=size){const {data,error}=await client!.from('recipes').select('*').order('id').range(offset,offset+size-1);check(error);const rows=data||[];recipes.push(...rows.map(({owner_id,...row})=>row) as Recipe[]);if(rows.length<size)break}
 for(let offset=0;;offset+=size){const {data,error}=await client!.from('categories').select('id,bg,en').order('id').range(offset,offset+size-1);check(error);const rows=data||[];categories.push(...rows as Category[]);if(rows.length<size)break}
 return {recipes,categories}
 }
 async save(r:Recipe){if(this.demo){const data=this.read();data.recipes=[r,...data.recipes.filter(x=>x.id!==r.id)];this.write(data);return}const {error}=await client!.from('recipes').upsert({...r,owner_id:this.uid});check(error)}
 async remove(id:string){if(this.demo){const data=this.read();data.recipes=data.recipes.filter(r=>r.id!==id);this.write(data);return}check((await client!.from('recipes').delete().eq('id',id)).error)}
 async category(c:Category){if(this.demo){const data=this.read();data.categories=[...data.categories.filter(x=>x.id!==c.id),c];this.write(data);return}check((await client!.from('categories').upsert({...c,owner_id:this.uid})).error)}
 async removeCategory(id:string){if(this.demo){const data=this.read();data.categories=data.categories.filter(x=>x.id!==id);data.recipes=data.recipes.map(r=>r.category===id?{...r,category:'other'}:r);this.write(data);return}check((await client!.from('recipes').update({category:'other'}).eq('category',id)).error);check((await client!.from('categories').delete().eq('id',id)).error)}
 async upload(blob:Blob){if(this.demo)return toData(blob);const path=this.uid+'/'+crypto.randomUUID()+'.jpg';check((await client!.storage.from('recipe-photos').upload(path,blob,{contentType:'image/jpeg',upsert:false})).error);return path}
 async deletePhotos(paths:string[]){if(!this.demo&&paths.length)check((await client!.storage.from('recipe-photos').remove(paths)).error)}
 async photo(path:string){if(this.demo)return path;const {data,error}=await client!.storage.from('recipe-photos').createSignedUrl(path,3600);check(error);return data!.signedUrl}
 async photoData(path:string){if(this.demo)return path;const {data,error}=await client!.storage.from('recipe-photos').download(path);check(error);return toData(data!)}
}
