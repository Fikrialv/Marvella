const url='https://samygcoddnssdgevsrbw.supabase.co'
const key="sb_publishable_XLfe2BfPXbr2kUIMOpuviQ_4buTMGVp"
export async function fetchCloudCatalog(){const response=await fetch(url+'/rest/v1/ingredients?select=id,name,aliases&order=name',{headers:{apikey:key},signal:AbortSignal.timeout(5000)});if(!response.ok)throw Error('Cloud catalog unavailable');return response.json()}
