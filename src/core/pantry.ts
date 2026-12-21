import { assessExpiry } from './expiry'
export type Ingredient={id:string;name:string;aliases:string[]}
export type Item={id:string;ingredientId:string|null;name:string;qtyLabel:string;expiryDate?:string;openedOn?:string}
const norm=(s:string)=>s.trim().toLowerCase()
export function matchIngredient(catalog:Ingredient[],name:string){const matches=catalog.filter(i=>[i.name,...i.aliases].some(a=>norm(a)===norm(name)));return matches.length===1?matches[0]:undefined}
export function parseIntake(input:string){return input.split(/[,;\n]+/).map(s=>s.trim()).filter(Boolean).map(s=>{const first=s.match(/^(\d+(?:\.\d+)?(?:\s+(?:kg|g|ml|l|pcs)\b)?)\s+(.+)$/i);const last=s.match(/^(.+?)\s+(\d+(?:\.\d+)?(?:\s+(?:kg|g|ml|l|pcs))?)$/i);return first?{name:first[2],qtyLabel:first[1]}:last?{name:last[1],qtyLabel:last[2]}:{name:s,qtyLabel:''}})}
function validDate(s:unknown):boolean{if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s}
export function markOpened(item:Item,date:string):Item{if(!validDate(date))throw Error('Invalid opening date');return item.openedOn?item:{...item,openedOn:date}}
export function itemUrgency(item:Item,today:string){const status=assessExpiry(item.expiryDate??'',today);return item.openedOn&&status!=='expired'?'review':status}
export function validatePantry(value:unknown):value is Item[]{if(!Array.isArray(value))return false;const ids=new Set<string>();return value.every(i=>{if(!i||typeof i.id!=='string'||!i.id||ids.has(i.id)||typeof i.name!=='string'||!i.name.trim()||typeof i.qtyLabel!=='string'||!(i.ingredientId===null||typeof i.ingredientId==='string')||!(i.expiryDate===undefined||i.expiryDate===''||validDate(i.expiryDate))||!(i.openedOn===undefined||validDate(i.openedOn)))return false;ids.add(i.id);return true})}
