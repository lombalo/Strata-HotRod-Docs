<script setup>
import { computed, ref } from 'vue'
import DocIcon from './DocIcon.vue'
import data from './hotrod-data.json'

const props = defineProps({ mode: { type: String, required: true } })
const search = ref('')
const family = ref('All')
const vendorFilter = ref('All')
const method = ref('All')
const metric = ref('decode')
const ordering = ref('date')
const families = ['All', ...new Set(data.benchmarks.map(b => b.family))]
const vendors = ['All', ...new Set(data.benchmarks.map(b => b.vendor))]
const methods = ['All', ...new Set(data.benchmarks.map(b => b.method))]
const value = b => metric.value === 'decode' ? b.decode : [b.prefill, b.prefill]
const filtered = computed(() => data.benchmarks.filter(b =>
  (family.value === 'All' || b.family === family.value) &&
  (vendorFilter.value === 'All' || b.vendor === vendorFilter.value) &&
  (method.value === 'All' || b.method === method.value) &&
  (metric.value === 'prefill' ? b.prefill != null : b.decode != null) &&
  [b.family,b.quant,b.gpu,b.mode,b.os].join(' ').toLowerCase().includes(search.value.toLowerCase().trim())
).sort((a,b) => ordering.value === 'rate' ? value(b)[1]-value(a)[1] : b.date.localeCompare(a.date)))
const max = computed(() => Math.max(1,...filtered.value.map(b => value(b)[1])))
const display = arr => arr[0] === arr[1] ? arr[0].toLocaleString('en-US') : arr.map(v => v.toLocaleString('en-US')).join('–')
const gpu = ref('RTX 4060 Ti')
const vendor = ref('NVIDIA')
const os = ref('Linux')
const vram = ref(8)
const ram = ref(64)
const disk = ref(200)
const storage = ref('NVMe')
const context = ref(131072)
const showAll = ref(false)
const normalize = s => s.toLowerCase().replace(/[^a-z0-9]/g, '')
const valid = computed(() => [vram.value,ram.value,disk.value,context.value].every(v => typeof v === 'number' && Number.isFinite(v) && v >= 0) && context.value > 0)
function check(p) {
  const gaps = []
  const cautions = []
  if (p.os !== os.value) gaps.push('Observed on ' + p.os + ', not your selected OS')
  if (vram.value < p.vram) gaps.push('Reference has ' + p.vram + ' GB VRAM')
  if (ram.value < p.ram) gaps.push('Reference has ' + p.ram + ' GB RAM')
  if (p.disk != null && disk.value < p.disk) gaps.push('Reference storage: ' + p.disk + ' GB')
  if (p.context != null && context.value > p.context) gaps.push('Requested context exceeds recorded configuration')
  if (storage.value === 'HDD') gaps.push('No HDD evidence in this catalog')
  else if (p.storage === 'NVMe' && storage.value !== 'NVMe') cautions.push('Reference used NVMe; slower storage can bottleneck inference')
  if (p.disk == null) cautions.push('Download and pack size not verified; check free space')
  if (p.diskKind === 'files') cautions.push('File size only; reserve extra space for packing and cache')
  if (p.context == null) cautions.push('Exact configured context not recorded')
  if (p.evidence.includes('Historical')) cautions.push('Older engine; verify current compatibility')
  if (p.evidence.includes('monitor')) cautions.push('Monitor reading, not a controlled average')
  const sameGpu = normalize(gpu.value).length > 2 && normalize(gpu.value) === normalize(p.gpu)
  return {...p,gaps,cautions,sameGpu,benchmark:data.benchmarks.find(b=>b.id===p.bench)}
}
const matches = computed(() => valid.value ? data.profiles.filter(p=>p.vendor===vendor.value).map(check).sort((a,b)=>a.gaps.length-b.gaps.length || Number(b.sameGpu)-Number(a.sameGpu) || a.cautions.length-b.cautions.length) : [])
const eligible = computed(()=>matches.value.filter(p=>p.gaps.length===0))
const results = computed(()=>showAll.value ? matches.value : eligible.value)
function preset(which) {
  if (which === '4060') { vendor.value='NVIDIA';gpu.value='RTX 4060 Ti';os.value='Linux';vram.value=8;ram.value=64;disk.value=200;storage.value='NVMe';context.value=131072 }
  if (which === '3060') { vendor.value='NVIDIA';gpu.value='RTX 3060';os.value='Linux';vram.value=12;ram.value=32;disk.value=200;storage.value='NVMe';context.value=131072 }
  if (which === 'large') { vendor.value='NVIDIA';gpu.value='RTX 3060';os.value='Linux';vram.value=12;ram.value=32;disk.value=500;storage.value='NVMe';context.value=262144 }
  if (which === 'amd') { vendor.value='AMD';gpu.value='RX 9070 XT';os.value='Windows';vram.value=16;ram.value=128;disk.value=200;storage.value='SSD';context.value=65536 }
}
</script>

<template>
  <div class="ht-tool">
    <template v-if="props.mode === 'benchmarks'">
      <div class="ht-banner"><DocIcon name="gauge"/><div><strong>Measured, not predicted</strong><p>Curated upstream and community reports with original sources. Different workloads, versions and measurement methods are not a controlled leaderboard.</p></div></div>
      <div class="ht-summary"><div><strong>{{ data.benchmarks.length }}</strong><span>Measurements</span></div><div><strong>{{ families.length - 1 }}</strong><span>Model families / variants</span></div><div><strong>{{ vendors.length - 1 }}</strong><span>GPU vendors</span></div></div>
      <div class="ht-panel">
        <div class="ht-panel-heading"><DocIcon name="sliders"/><strong>Filter results</strong></div>
        <div class="ht-fields">
          <label>Search <input v-model="search" placeholder="GPU, model, quant..." type="search"></label>
          <label>Model <select v-model="family"><option v-for="f in families" :key="f">{{ f }}</option></select></label>
          <label>GPU vendor <select v-model="vendorFilter"><option v-for="v in vendors" :key="v">{{ v }}</option></select></label>
          <label>Measurement method <select v-model="method"><option v-for="m in methods" :key="m">{{ m }}</option></select></label>
          <label>Metric <select v-model="metric"><option value="decode">Output / decode</option><option value="prefill">Input / prefill</option></select></label>
          <label>Sort <select v-model="ordering"><option value="date">Newest first</option><option value="rate">Reported throughput (high first)</option></select></label>
        </div>
      </div>
      <div class="ht-result-head" aria-live="polite"><strong>{{ filtered.length }} matching results</strong><span>Throughput in tokens/s · bars scaled to visible results</span></div>
      <div v-if="!filtered.length" class="ht-empty">No measurements match these filters. Try another model or metric.</div>
      <article v-for="b in filtered" :key="b.id" class="ht-result">
        <div class="ht-result-top"><span class="ht-tag">{{ b.method }}</span><span class="ht-date">{{ b.date }}</span></div>
        <div class="ht-row"><div class="ht-title"><DocIcon name="chip"/><div><h3>{{ b.family }}</h3><span>{{ b.quant }} · {{ b.mode }}</span></div></div><div class="ht-rate"><strong>{{ display(value(b)) }}</strong><span>tok/s</span></div></div>
        <div class="ht-bar" role="img" :aria-label="display(value(b)) + ' tokens per second'"><div class="ht-bar-low" :style="{width:(value(b)[0]/max*100)+'%'}"></div><div class="ht-bar-range" :style="{width:((value(b)[1]-value(b)[0])/max*100)+'%'}"></div></div>
        <div class="ht-meta"><span>{{ b.gpu }} {{ b.vram }} GB VRAM</span><span>{{ b.ram }} GB RAM</span><span>{{ b.os }}</span><span>Context: {{ b.context }}</span></div>
        <p>{{ b.note }}</p><a class="ht-source" :href="b.source">Original report <DocIcon name="external"/></a>
      </article>
    </template>

    <template v-else>
      <div class="ht-banner"><DocIcon name="chip"/><div><strong>Find a documented starting point</strong><p>Match your hardware to published run configurations. Matching resource capacities is not a guarantee of compatibility or speed; the exact GPU, drivers, CPU, context usage and disk I/O matter.</p></div></div>
      <div class="ht-panel">
        <div class="ht-panel-heading"><DocIcon name="sliders"/><strong>Your system</strong></div>
        <div class="ht-presets"><button @click="preset('4060')">8 GB / 64 GB</button><button @click="preset('3060')">12 GB / 32 GB</button><button @click="preset('large')">12 GB / 500 GB disk</button><button @click="preset('amd')">AMD historical</button></div>
        <div class="ht-fields">
          <label>GPU vendor <select v-model="vendor"><option>NVIDIA</option><option>AMD</option><option>Intel</option><option>Apple</option><option>Other / CPU</option></select></label>
          <label>GPU model (optional) <input v-model="gpu" placeholder="e.g. RTX 4060 Ti"></label>
          <label>OS <select v-model="os"><option>Linux</option><option>Windows</option><option>macOS</option><option>Other</option></select></label>
          <label>VRAM (GB) <input v-model.number="vram" type="number" min="0" max="1024"></label>
          <label>System RAM (GB) <input v-model.number="ram" type="number" min="0" max="4096"></label>
          <label>Free model disk (GB) <input v-model.number="disk" type="number" min="0" max="100000"></label>
          <label>Storage type <select v-model="storage"><option>NVMe</option><option>SSD</option><option>HDD</option><option>Unknown</option></select></label>
          <label>Target max context (tokens) <input v-model.number="context" type="number" min="1" step="1"></label>
        </div>
        <p class="ht-hint">Only the hardware capacities and source evidence shown here are evaluated. This tool runs entirely in your browser and does not upload hardware details.</p>
      </div>
      <div v-if="!valid" class="ht-empty">Enter valid non-negative hardware capacities and a positive context size.</div>
      <template v-else>
        <div class="ht-result-head" aria-live="polite"><strong>{{ eligible.length }} capacity-matched profiles</strong><label class="ht-check"><input v-model="showAll" type="checkbox"> Include reference mismatches</label></div>
        <div v-if="!results.length" class="ht-empty"><strong>No matching recorded profile.</strong><p v-if="matches.length">Enable reference mismatches to see how this configuration differs from the measured systems. Lowering context or changing storage may help only after validation.</p><p v-else>This catalog has no verified reference for this vendor; check upstream and community reports. This does not mean that your device cannot run HotRod.</p></div>
        <article class="ht-result" v-for="p in results" :key="p.id">
          <div class="ht-result-top"><span :class="['ht-tag',p.gaps.length?'ht-warn':'ht-ok']">{{ p.gaps.length ? 'Reference mismatch' : 'Capacity match · verify fit' }}</span><span class="ht-date">{{ p.branch }}</span></div>
          <div class="ht-row"><div class="ht-title"><DocIcon name="layers"/><div><h3>{{ p.family }}</h3><span>{{ p.quant }}</span></div></div><div v-if="p.benchmark" class="ht-rate"><strong>{{ display(p.benchmark.decode) }}</strong><span>ref. tok/s</span></div></div>
          <div class="ht-meta"><span>{{ p.sameGpu ? 'Exact GPU name match' : 'Reference: '+p.gpu }}</span><span>{{ p.vram }} GB VRAM</span><span>{{ p.ram }} GB RAM</span><span>{{ p.disk == null ? 'Disk unverified' : p.disk + ' GB ' + (p.diskKind==='install'?'install reference':'files') }}</span><span>{{ p.context == null ? 'Context unrecorded' : p.context.toLocaleString('en-US')+' configured context' }}</span></div>
          <p>{{ p.note }}</p>
          <div v-if="p.gaps.length || p.cautions.length" class="ht-caution"><DocIcon name="info"/><ul><li v-for="g in [...p.gaps,...p.cautions]" :key="g">{{ g }}</li></ul></div>
          <p class="ht-hint">{{ p.evidence }}. Reference decode is not a forecast of your system's speed.</p>
          <a class="ht-source" :href="p.source">Read hardware and model reference <DocIcon name="external"/></a>
        </article>
      </template>
    </template>
    <div class="ht-foot">Source review: {{data.reviewed}} · <a href="https://github.com/sangharshadhyeta/Strata-HotRod/tree/main/bench/results">Upstream benchmark archive</a></div>
  </div>
</template>

<style scoped>
.ht-tool, .ht-tool * { box-sizing: border-box; min-width: 0; overflow-wrap: anywhere; }
.ht-tool { display: grid; gap: 14px; margin: 22px 0; font-size: 14px; line-height: 1.5; }
.ht-banner, .ht-panel, .ht-result, .ht-empty { border: 1px solid var(--vp-c-divider); border-radius: 14px; background: var(--vp-c-bg-elv); padding: 18px; }
.ht-banner { display: flex; align-items: flex-start; gap: 12px; color: var(--vp-c-text-1); background: linear-gradient(120deg,var(--vp-c-brand-soft),var(--vp-c-bg-elv)); }
.ht-banner svg { flex: 0 0 26px; color: var(--vp-c-brand-1); margin-top: 2px; }
.ht-tool p { margin: 6px 0 0; color: var(--vp-c-text-2); line-height: 1.55; }
.ht-summary { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 8px; }
.ht-summary > div { background: var(--vp-c-bg-elv); border: 1px solid var(--vp-c-divider); border-radius: 12px; padding: 13px; display: grid; gap: 3px; }
.ht-summary strong { font-size: 25px; color: var(--vp-c-brand-1); line-height: 1.2; }
.ht-summary span { color: var(--vp-c-text-2); font-size: 12px; }
.ht-panel-heading { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; font-size: 16px; }
.ht-panel-heading svg { color: var(--vp-c-brand-1); flex: 0 0 20px; }
.ht-fields { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit,minmax(min(100%,170px),1fr)); }
.ht-fields label { display: grid; gap: 5px; font-size: 12px; font-weight: 650; color: var(--vp-c-text-2); }
.ht-fields input,.ht-fields select { width: 100%; color: var(--vp-c-text-1); font: inherit; font-size: 14px; min-height: 42px; padding: 8px; background: var(--vp-c-bg); border: 1px solid var(--vp-c-border); border-radius: 8px; }
.ht-fields select { appearance: auto; text-overflow: ellipsis; }
.ht-fields input:focus,.ht-fields select:focus, .ht-presets button:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 1px; }
.ht-presets { display: flex; flex-wrap: wrap; gap: 7px; margin-bottom: 14px; }
.ht-presets button { border: 1px solid var(--vp-c-border); color: var(--vp-c-brand-1); border-radius: 8px; background: var(--vp-c-brand-soft); padding: 7px 10px; font-size: 12px; cursor: pointer; }
.ht-presets button:hover { border-color: var(--vp-c-brand-1); }
.ht-result-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; margin: 4px 0 0; }
.ht-result-head span,.ht-hint { color: var(--vp-c-text-2); font-size: 12px !important; }
.ht-check { display: flex; gap: 7px; align-items: center; color: var(--vp-c-text-2); font-size: 12px; }
.ht-check input { appearance: auto; accent-color: var(--vp-c-brand-1); }
.ht-result { display: grid; gap: 13px; }
.ht-result-top,.ht-row { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px; }
.ht-tag { display: inline-flex; background: var(--vp-c-brand-soft); color: var(--vp-c-brand-1); border-radius: 6px; padding: 4px 8px; font-size: 11px; font-weight: 650; }
.ht-tag.ht-ok { color: var(--hr-icon-mint); background: color-mix(in srgb,var(--hr-icon-mint) 13%,transparent); }
.ht-tag.ht-warn { color: var(--hr-icon-amber); background: color-mix(in srgb,var(--hr-icon-amber) 13%,transparent); }
.ht-date { font-size: 12px; color: var(--vp-c-text-3); }
.ht-title { display: flex; gap: 9px; align-items: flex-start; flex: 1 1 200px; }
.ht-title svg { flex: 0 0 23px; color: var(--vp-c-brand-1); margin-top: 2px; }
.ht-title h3 { margin: 0; padding: 0; border: 0; font-size: 17px; line-height: 1.3; letter-spacing: -.015em; }
.ht-title span { font-size: 12px; color: var(--vp-c-text-2); }
.ht-rate { text-align: right; display: grid; gap: 2px; }
.ht-rate strong { font-size: 24px; line-height: 1.15; color: var(--vp-c-brand-1); font-variant-numeric: tabular-nums; }
.ht-rate span { font-size: 12px; color: var(--vp-c-text-2); }
.ht-bar { display: flex; width: 100%; height: 9px; background: var(--vp-c-bg-soft); border-radius: 8px; overflow: hidden; }
.ht-bar-low { background: var(--vp-c-brand-1); }
.ht-bar-range { background: color-mix(in srgb,var(--vp-c-brand-1) 40%,transparent); }
.ht-meta { display: flex; flex-wrap: wrap; gap: 6px; }
.ht-meta span { font-size: 12px; padding: 4px 8px; border-radius: 6px; border: 1px solid var(--vp-c-divider); color: var(--vp-c-text-2); background: var(--vp-c-bg); }
.ht-caution { display: flex; align-items: flex-start; gap: 8px; padding: 10px; border: 1px solid var(--vp-c-divider); border-radius: 9px; background: var(--vp-c-bg-alt); color: var(--vp-c-text-2); }
.ht-caution svg { flex: 0 0 18px; color: var(--hr-icon-amber); margin-top: 3px; }
.ht-caution ul { margin: 0; padding-left: 18px; font-size: 12px; }
.ht-source { display: inline-flex; align-items: center; gap: 6px; width: fit-content; font-size: 13px; }
.ht-source svg { width: 15px; height: 15px; flex: 0 0 15px; }
.ht-foot { font-size: 12px; color: var(--vp-c-text-3); }
@media(max-width:500px) { .ht-banner,.ht-panel,.ht-result,.ht-empty{padding:12px} .ht-summary strong{font-size:20px} .ht-summary>div{padding:9px} .ht-rate{text-align:left} .ht-rate strong{font-size:22px} }
</style>
