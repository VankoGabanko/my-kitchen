import {describe,it,expect} from 'vitest'
import {blank,scale,filterRecipes,validateBackup} from './model'
describe('cookbook logic',()=>{
 it('scales numeric and fractional quantities, preserves text',()=>{expect(scale('1 1/2',4,8)).toBe('3');expect(scale('0,5',4,2)).toBe('0.25');expect(scale('на вкус',4,8)).toBe('на вкус');expect(scale('',4,8)).toBe('')})
 it('finds Bulgarian titles and ingredients, filters favourites and sorts',()=>{const a={...blank(),title:'Баница',ingredients:[{name:'Сирене',amount:'200',unit:'г'}],favorite:true,minutes:45,category:'baking'},b={...blank(),title:'Салата',minutes:10,category:'salads'};expect(filterRecipes([a,b],'сирене','all',true,'new','bg')).toEqual([a]);expect(filterRecipes([a,b],'','all',false,'time','bg')).toEqual([b,a]);expect(filterRecipes([a,b],'','salads',false,'new','bg')).toEqual([b])})
 it('validates backup and regenerates IDs',()=>{const r={...blank(),title:'Soup'};const out=validateBackup({format:'my-kitchen',version:1,recipes:[r],categories:[]});expect(out.recipes[0].title).toBe('Soup');expect(out.recipes[0].id).not.toBe(r.id);expect(()=>validateBackup({format:'bad'})).toThrow();expect(()=>validateBackup({format:'my-kitchen',version:1,recipes:[{...r,photos:['https://example.com/image.jpg']}],categories:[]})).toThrow()})
})
