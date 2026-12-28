// Pure planning arithmetic. No hardware detection, setup side-effects, or invented cross-GPU throughput.
export const KiB_PER_GiB = 1024 * 1024
const finite = x => typeof x === 'number' && Number.isFinite(x) && x >= 0
const floorStep = (n, step=1024) => Math.max(0, Math.floor(n / step) * step)
export const normalizeGpu = s => String(s).toLowerCase().replace(/nvidia|geforce|amd|radeon|intel/g,'').replace(/[^a-z0-9]/g,'')
export function rankProfiles(profiles, input) {
  return profiles.filter(p=>p.vendor===input.vendor && (input.family==='All' || p.family===input.family)).map(p=>{
    const exactGpu = normalizeGpu(input.gpu) !== '' && normalizeGpu(input.gpu)===normalizeGpu(p.gpu)
    const sameOs=p.os===input.os
    const deficits = Math.max(0,p.vram-input.vram)/p.vram + Math.max(0,p.ram-input.ram)/p.ram
    const contextGap = p.context == null ? 0.5 : Math.max(0,input.context-p.context)/input.context
    const diskGap = p.disk==null ? 0.2 : Math.max(0,p.disk-input.disk)/p.disk
    const storageGap = input.storage==='HDD' ? 2 : p.storage==='NVMe' && input.storage!=='NVMe' ? .5 : 0
    // Similarity is a ranking heuristic, not a probability or speed multiplier.
    const cost=deficits*8+contextGap*3+diskGap*5+storageGap+(exactGpu?0:2)+(sameOs?0:3)+(p.evidence.includes('Historical')?1:0)
    return {...p,exactGpu,sameOs,deficits,contextGap,diskGap,cost}
  }).sort((a,b)=>a.cost-b.cost || a.id.localeCompare(b.id))
}
export function memoryPlan({vram,ram,disk,context,lanes,kvKiB,fixedGpu,fixedHost,expertTarget,osReserve,hostReserve,cache,modelFiles,packFiles,requestedResident,referenceContext}) {
  if (![vram,ram,disk,context,lanes,kvKiB,fixedGpu,fixedHost,expertTarget,osReserve,hostReserve,cache,modelFiles,packFiles,requestedResident,referenceContext].every(finite) ||
      context<1 || lanes<1 || !Number.isInteger(lanes) || !Number.isInteger(context)) return null
  const gpuBudget=Math.max(0,vram-osReserve-fixedGpu-expertTarget)
  const hostBudget=Math.max(0,ram-hostReserve-fixedHost-cache)
  const upper=Math.floor(Math.min(context,referenceContext||context))
  const totalDisk=modelFiles+packFiles
  const diskRequired=modelFiles>0&&packFiles>0?totalDisk*1.15:null
  // No KV coefficient or fixed memory measurements: do not pretend to know fit.
  if (!(kvKiB>0 && fixedGpu>0 && fixedHost>0)) return {calibrated:false,context:upper,gpuBudget,hostBudget,diskRequired}
  const rate=kvKiB*lanes/KiB_PER_GiB
  const residentCapacity=Math.floor(gpuBudget/rate)
  const hostCapacity=Math.floor(hostBudget/rate)
  const maxResident=Math.min(residentCapacity,requestedResident,upper)
  const resident= maxResident >= 1024 ? floorStep(maxResident) : 0
  const capacity = resident + hostCapacity
  const selected = Math.min(upper,capacity)
  const chosen = selected===upper?upper:floorStep(selected)
  const residentTokens=Math.min(chosen,resident)
  const gpuKv=residentTokens*rate
  const hostKv=Math.max(0,chosen-residentTokens)*rate
  const gpuUsed=fixedGpu+expertTarget+osReserve+gpuKv
  const hostUsed=fixedHost+cache+hostReserve+hostKv
  const baseFits=gpuUsed<=vram+1e-9 && hostUsed<=ram+1e-9
  return {calibrated:true,context:chosen,resident:residentTokens,gpuKv,hostKv,gpuUsed,hostUsed,gpuBudget,hostBudget,diskRequired,baseFits,fit:baseFits&&chosen>0&&residentTokens>0&&chosen===context&&(diskRequired==null||diskRequired<=disk)}
}
export function estimateTime(prompt,output,pp,decode) {
  if (![prompt,output].every(finite)) return null
  const prefill=pp>0 ? prompt/pp : null
  const generation=Array.isArray(decode)&&decode.length===2&&decode.every(x=>finite(x)&&x>0) ? [output/Math.max(...decode),output/Math.min(...decode)] : null
  return {prefill,generation,total:prefill!==null&&generation?[prefill+generation[0],prefill+generation[1]]:null}
}
