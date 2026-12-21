const url='https://samygcoddnssdgevsrbw.supabase.co'
const key="sb_publishable_XLfe2BfPXbr2kUIMOpuviQ_4buTMGVp"
export async function fetchCloudCatalog(){const response=await fetch(url+'/rest/v1/ingredients?select=id,name,aliases&order=name',{headers:{apikey:key},signal:AbortSignal.timeout(5000)});if(!response.ok)throw Error('Cloud catalog unavailable');return response.json()}

import {validatePantry,type Item} from './pantry'
export type Session={access_token:string;user:{id:string;email?:string}}
async function request(path:string,method='GET',body?:unknown,token?:string,prefer?:string){
 const headers:Record<string,string>={apikey:key,'Content-Type':'application/json'}
 if(token)headers.Authorization='Bearer '+token
 if(prefer)headers.Prefer=prefer
 const r=await fetch(url+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(15000),cache:'no-store'})
 if(!r.ok)throw Error('Cloud request failed ('+r.status+'). Check credentials or sign in again.')
 return r.status===204||r.headers.get('content-length')==='0'?null:await r.text().then(t=>t?JSON.parse(t):null)
}
export async function signIn(email:string,password:string):Promise<Session>{const s=await request('/auth/v1/token?grant_type=password','POST',{email,password});if(!s?.access_token||!s?.user?.id)throw Error('Invalid session');return s}
export async function signUp(email:string,password:string){await request('/auth/v1/signup','POST',{email,password})}
export async function signOut(s:Session){await request('/auth/v1/logout','POST',undefined,s.access_token)}
export async function uploadPantry(s:Session,items:Item[]){if(!validatePantry(items))throw Error('Invalid pantry');await request('/rest/v1/pantry_backups?on_conflict=user_id','POST',{user_id:s.user.id,items,updated_at:new Date().toISOString()},s.access_token,'resolution=merge-duplicates,return=minimal')}
export async function downloadPantry(s:Session):Promise<Item[]|null>{const rows=await request('/rest/v1/pantry_backups?select=items&user_id=eq.'+encodeURIComponent(s.user.id),'GET',undefined,s.access_token);if(!Array.isArray(rows))throw Error('Invalid backup');if(!rows.length)return null;if(!validatePantry(rows[0].items))throw Error('Invalid backup');return rows[0].items}

export async function askRecipeAssistant(s:Session,items:Item[]):Promise<string>{const data=await request('/functions/v1/recipe-assistant','POST',{ingredients:items.slice(0,100).map(i=>i.name.slice(0,100))},s.access_token);if(typeof data?.answer!=='string')throw Error('No AI response');return data.answer}
