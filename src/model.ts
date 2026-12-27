export type Lang='bg'|'en'
export type Ingredient={amount:string;unit:string;name:string}
export type Recipe={id:string;title:string;category:string;description:string;minutes:number;servings:number;ingredients:Ingredient[];steps:string[];notes:string;photos:string[];favorite:boolean;created_at:string;updated_at:string}
export type Category={id:string;bg:string;en:string}
export const defaults:Category[]=[{id:'salads',bg:'Салати',en:'Salads'},{id:'soups',bg:'Супи',en:'Soups'},{id:'mains',bg:'Основни ястия',en:'Main dishes'},{id:'baking',bg:'Тестени изделия',en:'Baking'},{id:'desserts',bg:'Десерти',en:'Desserts'},{id:'breakfast',bg:'Закуска',en:'Breakfast'},{id:'other',bg:'Други',en:'Other'}]
export const blank=():Recipe=>({id:crypto.randomUUID(),title:'',category:'other',description:'',minutes:0,servings:4,ingredients:[{amount:'',unit:'',name:''}],steps:[''],notes:'',photos:[],favorite:false,created_at:new Date().toISOString(),updated_at:new Date().toISOString()})
export function scale(amount:string,from:number,to:number){
 const raw=amount.trim().replace(',','.')
 const fraction=raw.match(/^(?:(\d+)\s+)?(\d+)\/(\d+)$/)
 const n=fraction?Number(fraction[1]||0)+Number(fraction[2])/Number(fraction[3]):Number(raw)
 return raw&&Number.isFinite(n)&&from>0?String(Math.round(n*to/from*100)/100):amount
}
export function normalize(s:string){return s.toLocaleLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
export function filterRecipes(rows:Recipe[],q:string,category:string,favs:boolean,sort:string,lang:Lang){
 const terms=normalize(q).trim().split(/\s+/).filter(Boolean)
 return rows.filter(r=>(category==='all'||category===r.category)&&(!favs||r.favorite)&&terms.every(t=>normalize([r.title,r.description,r.notes,...r.ingredients.map(i=>i.name),...r.steps].join(' ')).includes(t))).sort((a,b)=>sort==='az'?a.title.localeCompare(b.title,lang):sort==='za'?b.title.localeCompare(a.title,lang):sort==='time'?(a.minutes||Infinity)-(b.minutes||Infinity):sort==='old'?a.created_at.localeCompare(b.created_at):b.created_at.localeCompare(a.created_at))
}
export async function compress(file:File):Promise<Blob>{
 if(!file.type.startsWith('image/'))throw Error('Unsupported image format')
 if(file.size>35*1024*1024)throw Error('Image exceeds 35 MB')
 const url=URL.createObjectURL(file)
 try{
 const img=new Image(); img.src=url; await img.decode()
 const factor=Math.min(1,1400/Math.max(img.width,img.height))
 const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.width*factor));canvas.height=Math.max(1,Math.round(img.height*factor))
 const ctx=canvas.getContext('2d')!;ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height)
 let result:Blob|null=null
 for(const quality of [.84,.72,.6,.48,.35]){
 result=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/jpeg',quality))
 if(result&&result.size<=350000)break
 }
 if(!result||result.size>1000000)throw Error('Could not compress photo');return result
 }finally{URL.revokeObjectURL(url)}
}
export function toData(blob:Blob):Promise<string>{return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=reject;reader.readAsDataURL(blob)})}
export function validateBackup(input:unknown):{recipes:Recipe[];categories:Category[]}{
 const b=input as {format?:string;version?:number;recipes?:unknown[];categories?:unknown[]}
 const str=(v:unknown):v is string=>typeof v==='string'
 if(!b||b.format!=='my-kitchen'||b.version!==1||!Array.isArray(b.recipes)||!Array.isArray(b.categories))throw Error('Invalid cookbook backup')
 if(b.recipes.length>10000||b.categories.length>1000)throw Error('Backup too large')
 const categories=b.categories.map(x=>{const c=x as Category;if(!c||!str(c.id)||!str(c.bg)||!str(c.en)||!c.bg.trim()||!c.en.trim()||c.bg.length>200||c.en.length>200)throw Error('Invalid category');return {id:c.id,bg:c.bg,en:c.en}})
 const ids=new Set([...defaults,...categories].map(c=>c.id))
 const recipes=b.recipes.map(x=>{const r=x as Recipe;if(!r||!str(r.title)||!r.title.trim()||r.title.length>200||!str(r.category)||!ids.has(r.category)||!str(r.description)||!str(r.notes)||!Number.isInteger(r.servings)||r.servings<1||r.servings>1000||!Number.isInteger(r.minutes)||r.minutes<0||r.minutes>10080||typeof r.favorite!=='boolean'||!Array.isArray(r.ingredients)||!r.ingredients.every(i=>i&&str(i.name)&&str(i.amount)&&str(i.unit))||!Array.isArray(r.steps)||!r.steps.every(str)||!Array.isArray(r.photos)||r.photos.length>6||!r.photos.every(p=>str(p)&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p)&&p.length<=1333358)||!str(r.created_at)||!Number.isFinite(Date.parse(r.created_at)))throw Error('Invalid recipe in backup');return {...blank(),title:r.title,category:r.category,description:r.description,notes:r.notes,minutes:r.minutes,servings:r.servings,ingredients:r.ingredients.map(({name,amount,unit})=>({name,amount,unit})),steps:r.steps,photos:r.photos,favorite:r.favorite,created_at:new Date(r.created_at).toISOString()}})
 return {recipes,categories}
}
