<script setup>
import {computed,ref,watch} from 'vue'
import data from './hotrod-data.json'
import {rankProfiles,memoryPlan,estimateTime} from './hardware-planner.mjs'
const vendor=ref('NVIDIA'), gpu=ref('RTX 4060 Ti'), os=ref('Linux'), ram=ref(64), vram=ref(8), disk=ref(200), storage=ref('SSD')
const family=ref('All'), context=ref(262144), lanes=ref(1), goal=ref('balanced')
const prompt=ref(8192), output=ref(1024)
const kvKiB=ref(0), fixedGpu=ref(0), fixedHost=ref(0), targetExpert=ref(2), hostReserve=ref(8), cache=ref(0), modelFiles=ref(0), packFiles=ref(0), residentLimit=ref(32768)
const reserve=computed(()=>os.value==='Windows'?1:0.5)
const machine=computed(()=>({vendor:vendor.value,gpu:gpu.value,os:os.value,ram:ram.value,vram:vram.value,disk:disk.value,storage:storage.value,context:context.value,family:family.value}))
const valid=computed(()=>[vram.value,ram.value,disk.value,context.value,lanes.value].every(x=>typeof x==='number'&&Number.isFinite(x)&&x>=0)&&context.value>0&&Number.isInteger(context.value)&&lanes.value>=1&&Number.isInteger(lanes.value))
const ranked=computed(()=>valid.value?rankProfiles(data.profiles,machine.value):[])
const picked=ref('')
const profiles=computed(()=>ranked.value)
const profile=computed(()=>profiles.value.find(p=>p.id===picked.value)||profiles.value[0])
watch([vendor,family],()=>{picked.value='';kvKiB.value=0;fixedGpu.value=0;fixedHost.value=0})
watch(()=>profile.value?.id,()=>{kvKiB.value=0;fixedGpu.value=0;fixedHost.value=0;modelFiles.value=0;packFiles.value=0})
const benchmark=computed(()=>data.benchmarks.find(b=>b.id===profile.value?.bench))
const planning=computed(()=>!profile.value?null:memoryPlan({vram:vram.value,ram:ram.value,disk:disk.value,context:context.value,lanes:lanes.value,kvKiB:kvKiB.value,fixedGpu:fixedGpu.value,fixedHost:fixedHost.value,expertTarget:targetExpert.value,osReserve:reserve.value,hostReserve:hostReserve.value,cache:cache.value,modelFiles:modelFiles.value,packFiles:packFiles.value,requestedResident:residentLimit.value,referenceContext:profile.value.context||Math.min(context.value,32768)}))
const resultContext=computed(()=>planning.value?.context||0)
const supported=computed(()=>profile.value&&profile.value.vendor==='NVIDIA'&&profile.value.branch.startsWith('main')&&profile.value.sameOs&&profile.value.deficits===0&&(profile.value.disk==null||disk.value>=profile.value.disk)&&storage.value!=='HDD'&&!(planning.value?.calibrated&&!planning.value.baseFits))
const flags=computed(()=>{
  if(!supported.value||!resultContext.value||planning.value?.calibrated&&!planning.value.resident) return null
  const q4=profile.value.family==='Qwen4-35B-A3B'
  // The uncalibrated resident window is deliberately not emitted: engine chooses automatically.
  let args=['--max-context',String(resultContext.value),'--kv','int8','--expert-cache','auto','--prefill',q4?'auto:4096':'auto','--vram-safe-mib',String(Math.round(reserve.value*1024))]
  if(planning.value.calibrated&&planning.value.resident>0&&planning.value.resident<resultContext.value)args.push('--kv-resident',String(planning.value.resident))
  if(q4)args.push('--spec','4','--mtp','<MTP_RT_DIR>')
  return JSON.stringify({args,parallel:1},null,2)
})
const prefillOptions=computed(()=>!benchmark.value?[]:data.benchmarks.filter(b=>b.family===benchmark.value.family&&b.quant===benchmark.value.quant&&b.gpu===benchmark.value.gpu&&b.os===benchmark.value.os&&b.source===benchmark.value.source&&b.prefill!=null))
const ppChoice=ref('')
watch(()=>profile.value?.id,()=>{ppChoice.value=''})
const prefillBench=computed(()=>prefillOptions.value.find(b=>b.id===ppChoice.value)||(benchmark.value?.prefill!=null?benchmark.value:null))
const time=computed(()=>benchmark.value?estimateTime(prompt.value,output.value,prefillBench.value?.prefill,benchmark.value.decode):null)
const num=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:2})
const range=a=>a?num(a[0])+(a[0]===a[1]?'':'–'+num(a[1])):'Not recorded'
const copyState=ref('')
async function copy(){try{await navigator.clipboard.writeText(flags.value);copyState.value='Copied'}catch{copyState.value='Select and copy the text manually'}}
function preset(g){gpu.value=g==='4060'?'RTX 4060 Ti':'RTX 3060';vendor.value='NVIDIA';os.value='Linux';vram.value=g==='4060'?8:12;ram.value=g==='4060'?64:32;storage.value=g==='4060'?'SSD':'NVMe';context.value=g==='4060'?500000:131072;picked.value=''}
</script>

<template>
<section class="hp">
  <div class="hp-panel">
    <h2>Your hardware</h2>
    <div class="hp-buttons"><button @click="preset('4060')">RTX 4060 Ti · 8 / 64 GiB</button><button @click="preset('3060')">RTX 3060 · 12 / 32 GiB</button></div>
    <div class="hp-grid">
      <label>GPU vendor<select v-model="vendor"><option>NVIDIA</option><option>AMD</option><option>Intel</option><option>Apple</option><option>Other / CPU</option></select></label>
      <label>GPU model<input v-model="gpu" placeholder="RTX 4060 Ti"></label>
      <label>Operating system<select v-model="os"><option>Linux</option><option>Windows</option><option>macOS</option></select></label>
      <label>VRAM (GiB)<input v-model.number="vram" type="number" min="0"></label>
      <label>Installed RAM (GiB)<input v-model.number="ram" type="number" min="0"></label>
      <label>Free disk (GiB)<input v-model.number="disk" type="number" min="0"></label>
      <label>Storage<select v-model="storage"><option>NVMe</option><option>SSD</option><option>HDD</option><option>Unknown</option></select></label>
      <label>Model family<select v-model="family"><option>All</option><option v-for="f in [...new Set(data.profiles.map(p=>p.family))]" :key="f">{{f}}</option></select></label>
      <label>Context per request (tokens)<input v-model.number="context" type="number" min="1" step="1"></label>
      <label>Concurrent requests for memory scenario<input v-model.number="lanes" type="number" min="1" step="1"></label>
      <label>Priority<select v-model="goal"><option value="balanced">Balanced</option><option value="quality">Quality / exactness</option><option value="speed">Speed</option></select></label>
    </div>
  </div>
  <div v-if="!valid" class="hp-panel">Enter valid non-negative capacities and positive integer context and concurrency.</div>
  <div v-else-if="!profile" class="hp-panel">No normalized hardware profile for this selection. Consult the complete benchmark archive; absence is not a compatibility verdict.</div>
  <template v-else>
    <div class="hp-panel">
      <h2>Closest published reference</h2>
      <label>Reference configuration<select v-model="picked"><option value="">Auto-select nearest</option><option v-for="p in profiles" :value="p.id" :key="p.id">{{p.family}} · {{p.quant}} · {{p.gpu}} · {{p.context||'context unknown'}}</option></select></label>
      <h3>{{profile.family}} · {{profile.quant}}</h3>
      <div class="hp-pills"><span>{{profile.gpu}}</span><span>{{profile.vram}} GB VRAM</span><span>{{profile.ram}} GB RAM</span><span>{{profile.os}}</span><span>{{profile.branch}}</span></div>
      <p>{{profile.note}}</p>
      <p v-if="!profile.exactGpu || !profile.sameOs || profile.deficits" class="hp-warning">Different GPU, OS or smaller memory capacity than the reference. No performance forecast or compatibility guarantee.</p>
      <p v-if="profile.context && context>profile.context" class="hp-warning">Requested context exceeds the reference; the planner caps the starting context at the reference configuration.</p>
      <p v-if="profile.disk==null" class="hp-warning">Install size not verified.</p><p v-else-if="disk<profile.disk" class="hp-warning">Free disk is below the published {{profile.disk}} GB {{profile.diskKind}} reference.</p>
      <p v-if="storage==='HDD'||(profile.storage==='NVMe'&&storage!=='NVMe')" class="hp-warning">Storage differs from the recommended tier; SSD throughput and paging may dominate decode.</p>
      <a :href="profile.source">Read original reference</a>
    </div>
    <div class="hp-panel">
      <h2>Memory and context planner</h2>
      <div class="hp-stats"><div><strong>{{num(resultContext)}}</strong><span>Starting context / request</span></div><div><strong>{{num(reserve*1024)}} MiB</strong><span>VRAM safety line</span></div><div><strong>INT8</strong><span>KV starting format</span></div></div>
      <p v-if="!planning?.calibrated">Reference-capped starting context only. Enter measured fixed memory and KV cost below for a calculated fit. Installed RAM alone cannot establish usable expert-cache capacity.</p>
      <p v-if="lanes>1" class="hp-warning">Multi-client memory scenario only. KV is multiplied by requests (conservative independent caches); engine scheduling, shared caches and throughput are not validated. Start with one client.</p>
      <details open><summary>Calibrate memory with startup log values</summary>
        <p class="hp-muted">Use the selected model and KV format. Fixed GPU excludes expert cache, KV and safety line; fixed host includes model/expert allocations and runtime overhead, excluding KV, conversation cache and system reserve. Use peak measurements where possible.</p>
        <div class="hp-grid">
          <label>INT8 KV (KiB per token / request)<input v-model.number="kvKiB" type="number" min="0" step=".01"></label>
          <label>Fixed GPU memory (GiB)<input v-model.number="fixedGpu" type="number" min="0" step=".1"></label>
          <label>Fixed host memory (GiB)<input v-model.number="fixedHost" type="number" min="0" step=".1"></label>
          <label>Target GPU expert cache (GiB)<input v-model.number="targetExpert" type="number" min="0" step=".1"></label>
          <label>OS / other apps reserve (GiB)<input v-model.number="hostReserve" type="number" min="0" step=".1"></label>
          <label>Conversation cache budget (GiB)<input v-model.number="cache" type="number" min="0" step=".1"></label>
          <label>Maximum desired resident KV tokens<input v-model.number="residentLimit" type="number" min="0" step="1024"></label>
          <label>GGUF download size (GiB)<input v-model.number="modelFiles" type="number" min="0" step=".1"></label>
          <label>Pack + auxiliary files (GiB)<input v-model.number="packFiles" type="number" min="0" step=".1"></label>
        </div>
        <button v-if="profile.family==='Qwen3.8-Flash-Next'" @click="kvKiB=14.13">Use Flash-Next reference KV cost (14.13 KiB/token)</button>
        <p v-if="profile.family==='Qwen3.8-Flash-Next'" class="hp-muted">Derived from 3.09 GiB of pinned RAM / (262,144 − 32,768) cells in the <a href="https://github.com/sangharshadhyeta/Strata-HotRod/blob/857ac585cea6174c5766bf9dba378f6c145927e1/bench/results/2026-10-02-community-rtx2080ti-11gb/README.md">2080 Ti INT8 report</a>. Approximate; do not reuse for another architecture without checking its log.</p>
      </details>
      <div v-if="planning?.calibrated" class="hp-mem">
        <div><strong>GPU total: {{num(planning.gpuUsed)}} / {{num(vram)}} GiB</strong><div class="hp-bar"><i :style="{width:Math.min(100,planning.gpuUsed/Math.max(.01,vram)*100)+'%'}"></i></div><span class="hp-muted">{{num(planning.gpuKv)}} GiB resident KV · {{num(planning.resident)}} resident tokens / request</span></div>
        <div><strong>Host total: {{num(planning.hostUsed)}} / {{num(ram)}} GiB</strong><div class="hp-bar"><i :style="{width:Math.min(100,planning.hostUsed/Math.max(.01,ram)*100)+'%'}"></i></div><span class="hp-muted">{{num(planning.hostKv)}} GiB streamed KV</span></div>
        <p :class="planning.fit?'hp-ok':'hp-warning'">{{planning.fit?'Fits the entered memory budget (estimate, not validated).':'Requested configuration is not established to fit; reduce context, lanes, cache or other allocations and recheck.'}}</p>
      </div>
      <p v-if="planning?.diskRequired!=null" :class="planning.diskRequired>disk?'hp-warning':'hp-muted'">Estimated install space: {{num(planning.diskRequired)}} GiB (GGUF + pack/auxiliary + 15% headroom). Temporary build files may need extra space.</p>
      <p v-if="!planning" class="hp-warning">Invalid calibration inputs.</p>
    </div>
    <div class="hp-panel">
      <h2>Reference workload timing</h2>
      <div class="hp-grid"><label>Fresh prompt tokens<input v-model.number="prompt" type="number" min="0"></label><label>Output tokens<input v-model.number="output" type="number" min="0"></label></div>
      <label v-if="prefillOptions.length">Reference prefill workload<select v-model="ppChoice"><option value="">Use selected reference (if available)</option><option v-for="b in prefillOptions" :key="b.id" :value="b.id">{{b.prefill}} tok/s · {{b.context}}</option></select></label>
      <div v-if="benchmark&&time" class="hp-stats"><div><strong>{{range(benchmark.decode)}}</strong><span>Reference decode tok/s</span></div><div><strong>{{prefillBench?.prefill==null?'—':num(prefillBench.prefill)}}</strong><span>Reference prompt tok/s</span></div><div><strong>{{time.generation?range(time.generation)+' s':'—'}}</strong><span>Output time at reference rate</span></div><div><strong>{{time.prefill==null?'—':num(time.prefill)+' s'}}</strong><span>Prompt time at reference rate</span></div><div><strong>{{time.total?range(time.total)+' s':'—'}}</strong><span>Illustrative combined time</span></div></div>
      <p v-if="prompt+output>resultContext" class="hp-warning">The workload exceeds the suggested context; timing arithmetic alone cannot establish it will fit.</p>
      <p class="hp-muted">Tokens ÷ reported rate. The prompt and generation rates may originate from different workloads. Not a speed prediction for your GPU, nor time to first token. Prefill slope, cache reuse, acceptance, drivers, storage and concurrent requests change measured throughput. {{benchmark?.method}} — {{benchmark?.note}}</p>
      <a v-if="benchmark" :href="benchmark.source">Timing evidence</a>
    </div>
    <div class="hp-panel">
      <h2>Suggested configuration</h2>
      <p v-if="goal==='quality'">Quality priority: start without approximation/stand-ins, use exact settings from your model guide and run correctness checks. Quantization bit width alone does not establish quality.</p>
      <p v-else-if="goal==='speed'">Speed priority: start with MTP where supported and auto expert caching; compare identical requests before enabling any approximation. No unverified speed switches are generated.</p>
      <p v-else>Balanced: use INT8 KV and automatic expert cache; leave experimental switches off.</p>
      <p v-if="flags">Merge these fields into an existing model config, retaining the required pack, native GGUF, tokenizer, MTP directory, model-specific flags and expert profile. Placeholders must be replaced. Start with one parallel request; increase only after measuring memory and correctness.</p>
      <div v-if="flags"><pre>{{flags}}</pre><button @click="copy">{{copyState||'Copy config fragment'}}</button></div>
      <p v-else class="hp-warning">No config fragment is generated for an unsupported reference, incompatible hardware envelope or insufficient calibrated resident KV. Follow the reference's backend and branch instructions.</p>
      <p class="hp-muted">Qwen4 reference flags: <a href="https://github.com/sangharshadhyeta/Strata-HotRod/blob/857ac585cea6174c5766bf9dba378f6c145927e1/README.md#run-it">upstream run guide</a>. The automatic setup path for Qwen4 was not yet enabled at the source revision. Validate startup log and run the upstream benchmark before increasing context.</p>
    </div>
  </template>
</section>
</template>

<style scoped>
.hp{display:grid;gap:16px;min-width:0;font-size:14px}.hp *{box-sizing:border-box;min-width:0;overflow-wrap:anywhere}.hp-panel{border:1px solid var(--vp-c-divider);background:var(--vp-c-bg-elv);border-radius:14px;padding:18px}.hp-panel h2{font-size:19px;letter-spacing:-.02em;margin:0 0 12px;padding:0;border:0}.hp-panel h3{font-size:17px;margin:14px 0 8px}.hp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,175px),1fr));gap:12px}.hp label{display:grid;gap:5px;color:var(--vp-c-text-2);font-size:12px;font-weight:600}.hp input,.hp select{width:100%;padding:9px;background:var(--vp-c-bg);border:1px solid var(--vp-c-border);border-radius:8px;color:var(--vp-c-text-1);font-size:14px;appearance:auto}.hp-buttons,.hp-pills{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:12px}.hp button{background:var(--vp-c-brand-soft);color:var(--vp-c-brand-1);border:1px solid var(--vp-c-border);padding:8px 12px;border-radius:8px;cursor:pointer}.hp-pills span{border:1px solid var(--vp-c-divider);padding:4px 8px;font-size:12px;border-radius:6px}.hp-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,135px),1fr));gap:9px;margin-top:10px}.hp-stats>div{border:1px solid var(--vp-c-divider);border-radius:9px;padding:11px;display:grid;gap:4px}.hp-stats strong{color:var(--vp-c-brand-1);font-size:21px;font-variant-numeric:tabular-nums}.hp-stats span,.hp-muted{font-size:12px;color:var(--vp-c-text-2)}.hp-warning{padding:10px;border-left:3px solid var(--vp-c-warning-1);background:var(--vp-c-warning-soft);border-radius:5px;font-size:13px}.hp-ok{color:var(--vp-c-brand-1)}.hp details{margin:12px 0}.hp summary{cursor:pointer;font-weight:600}.hp details button{margin-top:10px}.hp-mem{display:grid;gap:12px}.hp-bar{height:10px;border-radius:8px;background:var(--vp-c-bg-soft);overflow:hidden;margin:6px 0}.hp-bar i{display:block;height:100%;background:var(--vp-c-brand-1)}.hp pre{white-space:pre-wrap;padding:12px;background:var(--vp-code-block-bg);border-radius:8px;font-size:12px}@media(max-width:540px){.hp-panel{padding:12px}}
</style>
