<script setup>
import { computed, ref, watch, defineAsyncComponent } from 'vue'
import { withBase } from 'vitepress'
import data from './hotrod-data.json'
import meta from '../../generated/benchmarks/meta.json'
import DocIcon from './DocIcon.vue'
const BenchmarkArchive=defineAsyncComponent(()=>import('./BenchmarkArchive.vue'))
const tab=ref('performance'), search=ref(''), family=ref('All'), vendor=ref('All'), method=ref('All'), ordering=ref('date'), direction=ref('desc'), page=ref(1), open=ref('')
const pageSize=12
const options=k=>['All',...new Set(data.benchmarks.map(b=>b[k]))]
const rate=b=>b.decode?.[1]??-1
const filtered=computed(()=>data.benchmarks.filter(b=>(family.value==='All'||b.family===family.value)&&(vendor.value==='All'||b.vendor===vendor.value)&&(method.value==='All'||b.method===method.value)&&[b.family,b.quant,b.gpu,b.context,b.mode,b.os,b.method].join(' ').toLowerCase().includes(search.value.trim().toLowerCase())).sort((a,b)=>{
  let cmp=ordering.value==='decode'?rate(a)-rate(b):ordering.value==='prefill'?(a.prefill??-1)-(b.prefill??-1):a.date.localeCompare(b.date)
  // Keep unrecorded measurements at the end in either direction.
  if(ordering.value==='decode' && (a.decode==null)!==(b.decode==null))return a.decode==null?1:-1
  if(ordering.value==='prefill' && (a.prefill==null)!==(b.prefill==null))return a.prefill==null?1:-1
  return direction.value==='desc'?-cmp:cmp
}))
const pages=computed(()=>Math.max(1,Math.ceil(filtered.value.length/pageSize)))
const visible=computed(()=>filtered.value.slice((page.value-1)*pageSize,page.value*pageSize))
watch([search,family,vendor,method,ordering,direction],()=>{page.value=1;open.value=''})
watch(page,()=>{open.value=''})
const fmt=n=>n==null?'—':Number(n).toLocaleString('en-US',{maximumFractionDigits:1})
const range=a=>a?fmt(a[0])+(a[0]!==a[1]?'–'+fmt(a[1]):''):'—'
function sort(key){if(ordering.value===key)direction.value=direction.value==='desc'?'asc':'desc';else {ordering.value=key;direction.value='desc'}}
const decodeMax=computed(()=>Math.max(1,...filtered.value.map(rate)))
const ppMax=computed(()=>Math.max(1,...filtered.value.map(b=>b.prefill??0)))
function reset(){search.value='';family.value=vendor.value=method.value='All';ordering.value='date';direction.value='desc'}
</script>
<template>
<main class="tool-shell benchmark-dashboard">
  <header class="tool-header"><div><h1>Benchmarks</h1><p>Explore inference performance across models, GPUs and workloads.</p></div><a class="tool-head-link" :href="withBase('/methodology/#benchmark-measurements')"><DocIcon name="info"/> Methodology</a></header>
  <div class="benchmark-overview">
    <div><DocIcon name="gauge"/><span>Performance measurements</span><strong>{{data.benchmarks.length}}</strong></div>
    <div><DocIcon name="layers"/><span>Published reports</span><strong>{{meta.groups}}</strong></div>
    <div><DocIcon name="chip"/><span>GPU vendors</span><strong>{{options('vendor').length-1}}</strong></div>
    <div><DocIcon name="book"/><span>Result tables</span><strong>{{meta.tables}}</strong></div>
  </div>
  <div class="tool-tabs" role="tablist" aria-label="Benchmark view">
    <button role="tab" :aria-selected="tab==='performance'" @click="tab='performance'">Performance <small>{{data.benchmarks.length}}</small></button>
    <button role="tab" :aria-selected="tab==='archive'" @click="tab='archive'">Report archive <small>{{meta.groups}}</small></button>
  </div>
  <section v-if="tab==='performance'" class="tool-panel" role="tabpanel">
    <div class="benchmark-filters">
      <label class="tool-label search-label">Search<input class="tool-input" type="search" v-model="search" placeholder="GPU, model, quantization..." /></label>
      <label class="tool-label">Model<select class="tool-select" v-model="family"><option v-for="v in options('family')" :key="v">{{v}}</option></select></label>
      <label class="tool-label">GPU vendor<select class="tool-select" v-model="vendor"><option v-for="v in options('vendor')" :key="v">{{v}}</option></select></label>
      <label class="tool-label">Test method<select class="tool-select" v-model="method"><option v-for="v in options('method')" :key="v">{{v}}</option></select></label>
      <button class="tool-btn" @click="reset">Reset</button>
    </div>
    <div class="table-caption"><span><strong>{{filtered.length}}</strong> measurements</span><span>Reported throughput · tokens/sec</span></div>
    <div class="tool-table-scroll" tabindex="0" aria-label="Benchmark performance results">
      <table class="tool-table performance-table">
        <thead><tr><th>Model / quant</th><th>GPU / memory</th><th>Context / mode</th><th :aria-sort="ordering==='decode'?(direction==='desc'?'descending':'ascending'):'none'"><button @click="sort('decode')">Decode {{ordering==='decode'?(direction==='desc'?'↓':'↑'):'↕'}}</button></th><th :aria-sort="ordering==='prefill'?(direction==='desc'?'descending':'ascending'):'none'"><button @click="sort('prefill')">Prefill {{ordering==='prefill'?(direction==='desc'?'↓':'↑'):'↕'}}</button></th><th :aria-sort="ordering==='date'?(direction==='desc'?'descending':'ascending'):'none'"><button @click="sort('date')">Date {{ordering==='date'?(direction==='desc'?'↓':'↑'):'↕'}}</button></th><th></th></tr></thead>
        <tbody>
          <template v-for="b in visible" :key="b.id">
            <tr>
              <td><strong>{{b.family}}</strong><small>{{b.quant}}</small></td>
              <td><strong>{{b.gpu}}</strong><small>{{b.vram}} GB VRAM · {{b.ram}} GB RAM</small></td>
              <td class="context-cell"><span>{{b.context}}</span><small>{{b.mode}}</small></td>
              <td class="number"><strong class="decode-value">{{range(b.decode)}}</strong><div class="rate-bar"><i :style="{width:Math.max(0,rate(b))/decodeMax*100+'%'}"></i></div></td>
              <td class="number"><strong class="prefill-value">{{fmt(b.prefill)}}</strong><div class="rate-bar blue"><i :style="{width:(b.prefill??0)/ppMax*100+'%'}"></i></div></td>
              <td class="date-cell">{{b.date}}</td>
              <td><button type="button" class="row-action" :aria-expanded="open===b.id" :aria-label="'Details for '+b.family+' '+b.gpu+' '+b.id" @click="open=open===b.id?'':b.id">{{open===b.id?'−':'+'}}</button></td>
            </tr>
            <tr v-if="open===b.id" class="detail-row"><td colspan="7"><div class="benchmark-detail"><div><span class="tool-chip">{{b.method}}</span> <span class="tool-chip">{{b.os}}</span><p>{{b.note}}</p></div><a class="tool-btn" :href="b.source">Original report <DocIcon name="external"/></a></div></td></tr>
          </template>
        </tbody>
      </table>
      <div v-if="!filtered.length" class="tool-empty">No matching measurements. <button class="tool-link" @click="reset">Clear filters</button></div>
    </div>
    <div class="tool-footer-row"><span class="tool-muted">{{filtered.length?(page-1)*pageSize+1:0}}–{{Math.min(page*pageSize,filtered.length)}} of {{filtered.length}}</span><div class="pager"><button class="tool-btn" :disabled="page===1" @click="page--">←</button><span>{{page}} / {{pages}}</span><button class="tool-btn" :disabled="page===pages" @click="page++">→</button></div></div>
  </section>
  <section v-else role="tabpanel"><Suspense><BenchmarkArchive/><template #fallback><div class="tool-panel tool-empty">Loading reports…</div></template></Suspense></section>
</main>
</template>
<style scoped>
.benchmark-overview{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));border:1px solid var(--vp-c-divider);border-radius:12px;background:var(--vp-c-bg-elv);margin-bottom:23px;overflow:hidden}
.benchmark-overview>div{padding:16px 20px;display:grid;grid-template-columns:1fr auto;gap:6px 12px;align-items:center;border-right:1px solid var(--vp-c-divider)}
.benchmark-overview>div:last-child{border:0}.benchmark-overview svg{grid-column:2;grid-row:1/3;width:26px;height:26px;color:var(--vp-c-text-3);opacity:.7}.benchmark-overview span{font-size:12px;color:var(--vp-c-text-2);grid-row:1}.benchmark-overview strong{font-size:27px;letter-spacing:-.04em;line-height:1.1;font-variant-numeric:tabular-nums}
.benchmark-filters{display:grid;grid-template-columns:1.5fr 1.2fr .7fr 1.2fr auto;gap:12px;align-items:end;padding:17px 18px;border-bottom:1px solid var(--vp-c-divider)}.benchmark-filters .tool-btn{height:39px}
.table-caption{display:flex;justify-content:space-between;gap:10px;padding:12px 18px;color:var(--vp-c-text-3);font-size:12px;flex-wrap:wrap}.table-caption strong{color:var(--vp-c-text-1)}
.performance-table{min-width:820px}.performance-table td:first-child{width:24%}.performance-table .context-cell{width:21%;font-size:12px;color:var(--vp-c-text-2)}.decode-value{color:var(--hr-accent);font-size:15px}.prefill-value{color:var(--hr-blue);font-size:15px}.rate-bar{height:4px;min-width:75px;margin-top:6px;border-radius:5px;background:var(--vp-c-bg-soft);overflow:hidden}.rate-bar i{display:block;height:100%;background:var(--hr-accent);opacity:.8}.rate-bar.blue i{background:var(--hr-blue)}.date-cell{white-space:nowrap;font-size:12px;color:var(--vp-c-text-3)}
.row-action{height:28px;width:28px;border-radius:6px;border:1px solid var(--vp-c-divider);color:var(--vp-c-text-2);font-size:18px;cursor:pointer}.row-action:hover{border-color:var(--vp-c-brand-1);color:var(--vp-c-brand-1)}.benchmark-detail{display:flex;justify-content:space-between;gap:14px;align-items:center}.benchmark-detail p{margin-top:8px;font-size:13px;max-width:800px}.benchmark-detail a{white-space:nowrap}.pager{display:flex;align-items:center;gap:10px;font-size:12px;color:var(--vp-c-text-2)}
@media(max-width:900px){.benchmark-filters{grid-template-columns:repeat(2,minmax(0,1fr))}.benchmark-filters .search-label{grid-column:1/-1}.benchmark-overview>div{padding:12px}.benchmark-overview svg{width:19px;height:19px}}@media(max-width:540px){.benchmark-overview{grid-template-columns:repeat(2,minmax(0,1fr))}.benchmark-overview>div:nth-child(2){border-right:0}.benchmark-overview>div:nth-child(-n+2){border-bottom:1px solid var(--vp-c-divider)}.benchmark-overview strong{font-size:24px}.benchmark-detail{flex-direction:column;align-items:flex-start}}
</style>
