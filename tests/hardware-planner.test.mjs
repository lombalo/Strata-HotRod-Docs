import test from 'node:test'
import assert from 'node:assert/strict'
import {memoryPlan,rankProfiles,estimateTime} from '../docs/.vitepress/theme/hardware-planner.mjs'
import fs from 'node:fs'
const data=JSON.parse(fs.readFileSync(new URL('../docs/.vitepress/theme/hotrod-data.json',import.meta.url)))
const baseline={vram:8,ram:64,disk:200,context:500000,lanes:1,kvKiB:14.13,fixedGpu:2,fixedHost:20,expertTarget:2,osReserve:.5,hostReserve:8,cache:2,modelFiles:15,packFiles:5,requestedResident:32768,referenceContext:500000}
test('reference ranking prefers exact matching 8 GB / 64 GB 500K system',()=>{
 const p=rankProfiles(data.profiles,{gpu:'NVIDIA GeForce RTX 4060 Ti',vendor:'NVIDIA',os:'Linux',vram:8,ram:64,disk:200,context:500000,storage:'SSD',family:'Qwen4-35B-A3B'})[0]
 assert.equal(p.id,'q4-gsq-500k')
 assert.equal(p.exactGpu,true)
})
test('KV memory accounts for both tiers and concurrent clients',()=>{
 const a=memoryPlan(baseline),b=memoryPlan({...baseline,lanes:4})
 assert.ok(a.calibrated && a.fit)
 assert.equal(a.resident,32768)
 assert.ok(Math.abs(a.gpuKv+a.hostKv-500000*14.13/1048576)<1e-9)
 assert.ok(b.gpuKv+b.hostKv>=a.gpuKv+a.hostKv)
 assert.ok(b.context<=a.context)
 assert.ok(a.gpuUsed<=baseline.vram&&a.hostUsed<=baseline.ram)
})
test('reference cap and no calibration do not imply fit',()=>{
 const a=memoryPlan({...baseline,kvKiB:0,referenceContext:262144})
 assert.equal(a.calibrated,false)
 assert.equal(a.context,262144)
 assert.equal(a.fit,undefined)
})
test('disk headroom, invalid input, and impossible GPU fixed allocation',()=>{
 assert.equal(memoryPlan(baseline).diskRequired,23)
 assert.equal(memoryPlan({...baseline,disk:5}).fit,false)
 assert.equal(memoryPlan({...baseline,lanes:0}),null)
 assert.equal(memoryPlan({...baseline,fixedGpu:9}).fit,false)
 assert.equal(memoryPlan({...baseline,fixedGpu:9}).resident,0)
})
test('rates are workload arithmetic, missing rates stay null',()=>{
 assert.deepEqual(estimateTime(1000,100,500,[50,100]),{prefill:2,generation:[1,2],total:[3,4]})
 assert.deepEqual(estimateTime(1000,100,null,null),{prefill:null,generation:null,total:null})
})
test('benchmark archive references complete and IDs unique',()=>{
 const dir=new URL('../docs/generated/benchmarks/',import.meta.url)
 const meta=JSON.parse(fs.readFileSync(new URL('meta.json',dir)))
 const reports=fs.readdirSync(dir).filter(f=>f.startsWith('part-')).flatMap(f=>JSON.parse(fs.readFileSync(new URL(f,dir))))
 assert.equal(reports.length,meta.groups)
 assert.equal(new Set(reports.map(r=>r.id)).size,reports.length)
 assert.equal(reports.filter(r=>!r.id.startsWith('reference-')).length,meta.resultFolders)
 assert.equal(reports.reduce((n,r)=>n+r.files.length,0),meta.files)
 assert.equal(reports.reduce((n,r)=>n+r.documents.reduce((a,d)=>a+d.tables.length,0),0),meta.tables)
 assert.ok(reports.some(r=>r.id.includes('500k')))
 assert.equal(new Set(data.benchmarks.map(b=>b.id)).size,data.benchmarks.length)
 for(const p of data.profiles) assert.ok(data.benchmarks.some(b=>b.id===p.bench))
})
