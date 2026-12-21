import {describe,it,expect} from 'vitest'
import {recipes,matchRecipes} from './recipes'
describe('recipe discovery',()=>{
 it('includes ten unique recipes with cooking instructions',()=>{expect(recipes.length).toBeGreaterThanOrEqual(10);expect(new Set(recipes.map(r=>r.id)).size).toBe(recipes.length);expect(recipes.every(r=>r.ingredients.length>0&&r.steps.length>0)).toBe(true)})
 it('matches avocado toast from owned ingredients',()=>{const result=matchRecipes([{id:'1',ingredientId:'avocado',name:'avocado',qtyLabel:'1'},{id:'2',ingredientId:'bread',name:'bread',qtyLabel:'2'}]);expect(result.find(r=>r.id==='avocado-toast')?.missing).toEqual([])})
 it('does not invent matches for empty inventory',()=>expect(matchRecipes([])).toEqual([]))
})
