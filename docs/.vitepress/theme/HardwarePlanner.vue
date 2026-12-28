<script setup>
import {computed,ref,watch} from 'vue'
import data from './hotrod-data.json'
import DocIcon from './DocIcon.vue'
import { withBase } from 'vitepress'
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
const referenceStatus=computed(()=>!profile.value?'No reference':profile.value.exactGpu&&profile.value.sameOs&&!profile.value.deficits?'Hardware match':'Similar system')
const compactContext=n=>n>=1000?num(n/1000)+'K':num(n)
function memoryPercent(used,total){return Math.min(100,Math.max(0,used/Math.max(.01,total)*100))}
watch(flags,()=>{copyState.value=''})
async function copy(){try{await navigator.clipboard.writeText(flags.value);copyState.value='Copied'}catch{copyState.value='Select and copy the text manually'}}
function preset(g){gpu.value=g==='4060'?'RTX 4060 Ti':'RTX 3060';vendor.value='NVIDIA';os.value='Linux';vram.value=g==='4060'?8:12;ram.value=g==='4060'?64:32;storage.value=g==='4060'?'SSD':'NVMe';context.value=g==='4060'?500000:131072;picked.value=''}
</script>

<template>
<main class="tool-shell hardware-finder">
  <header class="tool-header"><div><h1>Hardware Finder</h1><p>Find a model and build a starting configuration for your machine.</p></div><a class="tool-head-link" :href="withBase('/methodology/#hardware-finder')"><DocIcon name="info"/> How it works</a></header>
  <div class="finder-layout">
    <aside class="finder-input">
      <section class="tool-panel">
        <div class="tool-panel-head"><h2><DocIcon name="chip"/> Your system</h2></div>
        <div class="tool-panel-body input-body">
          <div class="preset-row"><button class="tool-btn" @click="preset('4060')">4060 Ti · 8 GB</button><button class="tool-btn" @click="preset('3060')">3060 · 12 GB</button></div>
          <div class="tool-grid">
            <label class="tool-label span-all">GPU model<input class="tool-input" v-model="gpu" placeholder="RTX 4060 Ti"></label>
            <label class="tool-label">Vendor<select class="tool-select" v-model="vendor"><option>NVIDIA</option><option>AMD</option><option>Intel</option><option>Apple</option><option>Other / CPU</option></select></label>
            <label class="tool-label">OS<select class="tool-select" v-model="os"><option>Linux</option><option>Windows</option><option>macOS</option></select></label>
            <label class="tool-label">VRAM (GiB)<input class="tool-input" v-model.number="vram" type="number" min="0"></label>
            <label class="tool-label">RAM (GiB)<input class="tool-input" v-model.number="ram" type="number" min="0"></label>
            <label class="tool-label">Storage<select class="tool-select" v-model="storage"><option>NVMe</option><option>SSD</option><option>HDD</option><option>Unknown</option></select></label>
            <label class="tool-label">Free disk (GiB)<input class="tool-input" v-model.number="disk" type="number" min="0"></label>
          </div>
          <div class="input-divider"></div>
          <h3>Workload</h3>
          <div class="tool-grid">
            <label class="tool-label span-all">Model family<select class="tool-select" v-model="family"><option>All</option><option v-for="f in [...new Set(data.profiles.map(p=>p.family))]" :key="f">{{f}}</option></select></label>
            <label class="tool-label span-all">Context tokens<input class="tool-input" v-model.number="context" type="number" min="1" step="1"></label>
            <div class="context-options span-all"><button v-for="n in [32768,131072,262144,500000]" :key="n" @click="context=n" :class="['tool-btn',context===n?'active-preset':'']">{{n===500000?'500':Math.round(n/1024)}}K<span v-if="n===500000" class="sr-only"> tokens</span></button></div>
            <label class="tool-label">Concurrent requests<input class="tool-input" v-model.number="lanes" type="number" min="1" step="1"></label>
            <label class="tool-label">Priority<select class="tool-select" v-model="goal"><option value="balanced">Balanced</option><option value="quality">Quality</option><option value="speed">Speed</option></select></label>
          </div>
        </div>
        <details class="tool-disclosure">
          <summary><span>Advanced memory calibration</span><span class="tool-chip">{{planning?.calibrated?'Active':'Optional'}}</span></summary>
          <div><div class="tool-grid">
            <label class="tool-label span-all">INT8 KV (KiB / token)<input class="tool-input" v-model.number="kvKiB" type="number" min="0" step=".01"></label>
            <label class="tool-label">Fixed GPU (GiB)<input class="tool-input" v-model.number="fixedGpu" type="number" min="0" step=".1"></label>
            <label class="tool-label">Fixed host (GiB)<input class="tool-input" v-model.number="fixedHost" type="number" min="0" step=".1"></label>
            <label class="tool-label">Expert cache (GiB)<input class="tool-input" v-model.number="targetExpert" type="number" min="0" step=".1"></label>
            <label class="tool-label">OS reserve (GiB)<input class="tool-input" v-model.number="hostReserve" type="number" min="0" step=".1"></label>
            <label class="tool-label">Conversation cache (GiB)<input class="tool-input" v-model.number="cache" type="number" min="0" step=".1"></label>
            <label class="tool-label">Resident KV limit<input class="tool-input" v-model.number="residentLimit" type="number" min="0" step="1024"></label>
            <label class="tool-label">GGUF size (GiB)<input class="tool-input" v-model.number="modelFiles" type="number" min="0" step=".1"></label>
            <label class="tool-label">Pack / aux (GiB)<input class="tool-input" v-model.number="packFiles" type="number" min="0" step=".1"></label>
          </div>
          <button class="tool-btn ref-kv" v-if="profile?.family==='Qwen3.8-Flash-Next'" @click="kvKiB=14.13">Use Flash-Next KV reference</button>
          <a class="tool-link calibration-link" :href="withBase('/methodology/#calibration')">Calibration instructions ↗</a></div>
        </details>
      </section>
    </aside>
    <section class="finder-results">
      <div v-if="!valid" class="tool-panel tool-empty">Enter valid memory values and a positive context and request count.</div>
      <div v-else-if="!profile" class="tool-panel tool-empty">No reference found. <a class="tool-link" :href="withBase('/benchmarks/')">Browse all benchmarks</a>.</div>
      <template v-else>
        <section class="tool-panel recommendation">
          <div class="recommendation-top">
            <div class="recommendation-label"><span class="tool-chip good"><DocIcon name="layers"/> Recommended reference</span><span :class="['tool-chip',referenceStatus==='Hardware match'?'good':'warn']">{{referenceStatus}}</span></div>
            <h2>{{profile.family}}</h2><div class="rec-quant">{{profile.quant}}</div>
            <div class="rec-specs"><span><DocIcon name="chip"/>{{profile.gpu}}</span><span>{{profile.vram}} GB VRAM</span><span>{{profile.ram}} GB RAM</span><span>{{profile.os}}</span></div>
            <div v-if="profile.context&&context>profile.context" class="status-line"><span class="tool-chip warn">Context capped</span><span>{{num(profile.context)}} tokens in reference</span></div>
            <div v-if="profile.disk!=null&&disk<profile.disk" class="status-line"><span class="tool-chip warn">Disk below reference</span><span>{{profile.disk}} GB required by reference</span></div>
            <div v-if="storage==='HDD'||(profile.storage==='NVMe'&&storage!=='NVMe')" class="status-line"><span class="tool-chip warn">Storage mismatch</span><span>{{profile.storage}} reference</span></div>
          </div>
          <div class="rec-metrics">
            <div><span>Starting context</span><strong>{{num(resultContext)}}</strong><small>tokens / request</small></div>
            <div><span>Reference decode</span><strong>{{range(benchmark?.decode)}}</strong><small>tokens/sec</small></div>
            <div><span>Reference prefill</span><strong>{{prefillBench?.prefill==null?'—':num(prefillBench.prefill)}}</strong><small>tokens/sec</small></div>
          </div>
          <details class="tool-disclosure">
            <summary>Reference details <span class="tool-muted">{{profiles.length}} matching profiles</span></summary>
            <div class="reference-details"><label class="tool-label">Select reference<select class="tool-select" v-model="picked"><option value="">Auto-select nearest</option><option v-for="p in profiles" :value="p.id" :key="p.id">{{p.family}} · {{p.quant}} · {{p.gpu}} · {{p.context||'context unknown'}}</option></select></label><p>{{profile.note}}</p><p>{{benchmark?.method}} · {{profile.branch}}</p><a class="tool-link" :href="profile.source">Original report ↗</a></div>
          </details>
        </section>
        <section class="tool-panel memory-panel">
          <div class="tool-panel-head"><h2><DocIcon name="gauge"/> Memory plan</h2><span :class="['tool-chip',planning?.fit?'good':planning?.calibrated?'warn':'']">{{planning?.fit?'Fits budget':planning?.calibrated?'Review fit':'Reference-based'}}</span></div>
          <div class="tool-panel-body">
            <div class="memory-values">
              <div><span>KV cache</span><strong>INT8</strong></div><div><span>VRAM reserve</span><strong>{{num(reserve*1024)}} <small>MiB</small></strong></div><div><span>Expert cache</span><strong>Auto</strong></div>
            </div>
            <div v-if="planning?.calibrated" class="memory-bars">
              <div><div class="memory-line"><span>GPU memory</span><strong>{{num(planning.gpuUsed)}} / {{num(vram)}} GiB</strong></div><div class="memory-bar"><i :style="{width:memoryPercent(planning.gpuUsed,vram)+'%'}"></i></div><small>{{num(planning.gpuKv)}} GiB resident KV · {{num(planning.resident)}} tokens</small></div>
              <div><div class="memory-line"><span>Host memory</span><strong>{{num(planning.hostUsed)}} / {{num(ram)}} GiB</strong></div><div class="memory-bar host"><i :style="{width:memoryPercent(planning.hostUsed,ram)+'%'}"></i></div><small>{{num(planning.hostKv)}} GiB streamed KV</small></div>
            </div>
            <div v-else class="memory-bars"><div><div class="memory-line"><span>Reference VRAM</span><strong>{{profile.vram}} / {{num(vram)}} GB</strong></div><div class="memory-bar"><i :style="{width:memoryPercent(profile.vram,vram)+'%'}"></i></div></div><div><div class="memory-line"><span>Reference RAM</span><strong>{{profile.ram}} / {{num(ram)}} GB</strong></div><div class="memory-bar host"><i :style="{width:memoryPercent(profile.ram,ram)+'%'}"></i></div></div><p class="tool-muted">Reference capacities · calibrate to estimate actual usage.</p></div>
            <div v-if="planning?.diskRequired!=null" class="memory-line"><span>Estimated install space</span><strong :class="planning.diskRequired>disk?'warn-text':''">{{num(planning.diskRequired)}} GiB</strong></div>
            <p v-if="!planning" class="warn-text">Invalid calibration inputs.</p><p v-if="lanes>1" class="tool-muted">Memory scenario: {{lanes}} requests · generated config starts with 1.</p>
          </div>
        </section>
        <section class="tool-panel config-panel">
          <div class="tool-panel-head"><h2><DocIcon name="terminal"/> Configuration</h2><button v-if="flags" class="tool-btn tool-btn-primary" @click="copy">{{copyState||'Copy JSON'}}</button></div>
          <div v-if="flags" class="config-content"><div class="code-label"><span>config.json</span><span>Fragment</span></div><pre><code>{{flags}}</code></pre></div>
          <div v-else class="tool-panel-body"><p class="warn-text">Configuration unavailable for this reference or memory budget.</p><a class="tool-link" :href="profile.source">View source settings ↗</a></div>
          <details class="tool-disclosure"><summary>Configuration notes</summary><div class="reference-details"><p v-if="goal==='quality'">Prefer exact settings and avoid unverified approximations; compare correctness on your workload.</p><p v-else-if="goal==='speed'">Use MTP where supported and automatic expert caching; measure before enabling approximation.</p><p v-else>Use INT8 KV and automatic expert cache; leave experimental switches off.</p><p>Merge the fragment into an existing model configuration and replace placeholders. The model-specific paths and settings remain required.</p><a class="tool-link" :href="withBase('/methodology/#configuration-fragments')">Configuration reference ↗</a></div></details>
        </section>
        <section class="tool-panel timing-panel">
          <details class="tool-disclosure timing-disclosure"><summary><span class="timing-title"><DocIcon name="gauge"/> Workload timing</span><span class="tool-muted">Reference rates</span></summary>
            <div><div class="tool-grid"><label class="tool-label">Fresh prompt tokens<input class="tool-input" v-model.number="prompt" type="number" min="0"></label><label class="tool-label">Output tokens<input class="tool-input" v-model.number="output" type="number" min="0"></label><label class="tool-label span-all" v-if="prefillOptions.length">Prefill workload<select class="tool-select" v-model="ppChoice"><option value="">Selected reference (if available)</option><option v-for="b in prefillOptions" :key="b.id" :value="b.id">{{b.prefill}} tok/s · {{b.context}}</option></select></label></div>
            <div v-if="time" class="timing-values"><div><span>Output time</span><strong>{{time.generation?range(time.generation)+' s':'—'}}</strong></div><div><span>Prompt time</span><strong>{{time.prefill==null?'—':num(time.prefill)+' s'}}</strong></div><div><span>Combined time</span><strong>{{time.total?range(time.total)+' s':'—'}}</strong></div></div><p v-if="prompt+output>resultContext" class="warn-text">Workload exceeds the starting context.</p><a class="tool-link" v-if="benchmark" :href="benchmark.source">Timing evidence ↗</a></div>
          </details>
        </section>
      </template>
    </section>
  </div>
</main>
</template>
<style scoped>
.finder-layout{display:grid;grid-template-columns:minmax(286px,350px) minmax(0,1fr);gap:20px;align-items:start}.finder-input,.finder-results{min-width:0;display:grid;gap:16px}.input-body{display:grid;gap:17px}.preset-row{display:flex;gap:7px;flex-wrap:wrap}.preset-row .tool-btn{font-size:11px;padding:6px 8px;color:var(--vp-c-text-2)}.input-divider{height:1px;background:var(--vp-c-divider)}.span-all{grid-column:1/-1}.context-options{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin-top:-4px}.context-options .tool-btn{font-size:11px;padding:6px 2px}.active-preset{border-color:var(--vp-c-brand-1);background:var(--vp-c-brand-soft);color:var(--vp-c-brand-1)}.ref-kv{margin-top:10px;font-size:11px}.calibration-link{display:block;margin-top:10px}.recommendation-top{position:relative;padding:23px 23px 20px;background:linear-gradient(110deg,var(--vp-c-brand-soft),transparent 80%)}.recommendation-label{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:12px}.recommendation-label svg{width:13px;height:13px}.recommendation-top h2{font-size:clamp(24px,3vw,33px);line-height:1.15;letter-spacing:-.045em;overflow-wrap:anywhere}.rec-quant{font-family:var(--vp-font-family-mono);color:var(--vp-c-text-2);font-size:13px;margin-top:7px}.rec-specs{display:flex;gap:10px 15px;flex-wrap:wrap;margin-top:16px;color:var(--vp-c-text-2);font-size:12px}.rec-specs span{display:inline-flex;gap:5px;align-items:center}.rec-specs svg{width:15px;height:15px}.status-line{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:12px;color:var(--vp-c-text-2);margin-top:10px}.rec-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border-block-start:1px solid var(--vp-c-divider)}.rec-metrics>div{padding:15px 20px;border-right:1px solid var(--vp-c-divider)}.rec-metrics>div:last-child{border:0}.rec-metrics span,.memory-values span,.timing-values span{display:block;color:var(--vp-c-text-3);font-size:12px;font-weight:550}.rec-metrics strong{display:block;font-size:clamp(21px,2.3vw,28px);letter-spacing:-.045em;line-height:1.15;font-variant-numeric:tabular-nums;margin:7px 0 4px;color:var(--vp-c-brand-1);overflow-wrap:anywhere}.rec-metrics small{font-size:11px;color:var(--vp-c-text-3)}.reference-details{display:grid;gap:9px}.memory-values,.timing-values{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.memory-values strong,.timing-values strong{display:block;font-size:19px;letter-spacing:-.03em;line-height:1.25;margin-top:4px;overflow-wrap:anywhere}.memory-values small{font-size:11px;color:var(--vp-c-text-3)}.memory-bars{display:grid;gap:13px;margin-top:18px}.memory-line{display:flex;justify-content:space-between;gap:8px;color:var(--vp-c-text-2);font-size:12px;align-items:center}.memory-line strong{color:var(--vp-c-text-1);font-variant-numeric:tabular-nums}.memory-bar{height:7px;border-radius:5px;background:var(--vp-c-bg-soft);margin-top:6px;overflow:hidden}.memory-bar i{display:block;height:100%;background:var(--hr-accent);border-radius:5px}.memory-bar.host i{background:var(--hr-blue)}.memory-bars small{font-size:11px;color:var(--vp-c-text-3)}.memory-panel p,.memory-panel .memory-line:last-child:not(:first-child){margin-top:11px;font-size:12px}.warn-text{color:var(--hr-warn)!important;font-size:12px}.config-content{background:var(--vp-c-bg-alt);padding:13px 20px 17px}.code-label{display:flex;justify-content:space-between;color:var(--vp-c-text-3);font-size:11px;font-family:var(--vp-font-family-mono);margin-bottom:9px}.config-content pre{margin:0;white-space:pre-wrap;overflow-wrap:anywhere;padding:0;color:var(--vp-c-text-2);font-size:12px;line-height:1.6;font-family:var(--vp-font-family-mono)}.config-panel .tool-btn{white-space:nowrap}.timing-disclosure{border-top:0!important}.timing-title{display:flex;align-items:center;gap:8px;font-size:16px;font-weight:680}.timing-title svg{width:17px;height:17px;color:var(--vp-c-text-3)}.timing-values{margin:14px 0}.sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}
@media(max-width:900px){.finder-layout{grid-template-columns:minmax(245px,295px) minmax(0,1fr);gap:12px}.rec-metrics>div{padding:14px 12px}.recommendation-top{padding:18px}.memory-values strong{font-size:17px}}@media(max-width:700px){.finder-layout{grid-template-columns:1fr}.finder-input{order:0}.finder-results{order:1}.rec-metrics>div{padding:12px 10px}.rec-metrics span{font-size:11px}.rec-metrics strong{font-size:20px}.recommendation-top{padding:17px}.tool-panel-head h2{font-size:16px}.memory-values strong{font-size:16px}}
</style>
