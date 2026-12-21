import { describe, expect, it } from 'vitest'
import { matchIngredient, parseIntake, markOpened, itemUrgency, validatePantry } from './pantry'
const catalog = [{id:'egg',name:'egg',aliases:['egg','telur']},{id:'milk',name:'milk',aliases:['milk','susu']}]
const item = {id:'a',ingredientId:'milk',name:'milk',qtyLabel:'1 L',expiryDate:'2026-12-25'}
describe('pantry regression cases', () => {
  it('matches a canonical name and a trimmed Indonesian alias', () => {
    expect(matchIngredient(catalog,' TELUR ')?.id).toBe('egg')
    expect(matchIngredient([{id:'x',name:'X',aliases:[]}],'x')?.id).toBe('x')
  })
  it('rejects ambiguous alias matches', () => {
    expect(matchIngredient([...catalog,{id:'other',name:'other',aliases:['telur']}],'telur')).toBeUndefined()
  })
  it('parses multiple simple entries without inventing dates', () => {
    expect(parseIntake('2 telur, susu 500 ml')).toEqual([{name:'telur',qtyLabel:'2'},{name:'susu',qtyLabel:'500 ml'}])
  })
  it('keeps original expiry and first opening date', () => {
    const opened = markOpened(item,'2026-12-21')
    expect(markOpened(opened,'2026-12-22')).toEqual(opened)
    expect(opened.expiryDate).toBe(item.expiryDate)
    expect(itemUrgency(opened,'2026-12-21')).toBe('review')
  })
  it('does not accept malformed dates or duplicate ids in imported pantry', () => {
    expect(validatePantry([item,item])).toBe(false)
    expect(validatePantry([{...item,expiryDate:'2026-02-30'}])).toBe(false)
    expect(validatePantry([item])).toBe(true)
  })
  it('preserves legacy pantry records and unknown expiry', () => {
    expect(validatePantry([{id:'legacy',ingredientId:null,name:'Custom',qtyLabel:''}])).toBe(true)
    expect(itemUrgency({id:'legacy',ingredientId:null,name:'Custom',qtyLabel:''},'2026-12-21')).toBe('unknown')
  })
})
