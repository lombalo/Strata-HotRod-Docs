<script setup>
import { computed, ref, watch } from 'vue'
import meta from '../../generated/benchmarks/meta.json'
const parts = import.meta.glob('../../generated/benchmarks/part-*.json', { eager: true, import: 'default' })
const records = Object.values(parts).flat().sort((a,b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title))
const query = ref('')
const kind = ref('All')
const page = ref(1)
const pageSize = 10
const filters = computed(() => query.value.toLowerCase().trim().split(/\s+/).filter(Boolean))
const index = records.map(r => ({ record:r, search:[r.id,r.title,...r.documents.flatMap(d=>[d.title,...d.tables.flatMap(t=>[t.heading,...t.columns,...t.rows.flat()])])].join(' ').toLowerCase() }))
const filtered = computed(() => index.filter(({record:r,search}) => (kind.value === 'All' || r.kind === kind.value) && filters.value.every(s=>search.includes(s))).map(x=>x.record))
const pages = computed(()=>Math.max(1,Math.ceil(filtered.value.length/pageSize)))
const visible = computed(()=>filtered.value.slice((page.value-1)*pageSize,page.value*pageSize))
watch([query,kind],()=>{page.value=1})
const source = p => meta.sourceBase + p.split('/').map(encodeURIComponent).join('/')
const folder = r => 'https://github.com/sangharshadhyeta/Strata-HotRod/tree/'+meta.revision+'/bench/results/'+encodeURIComponent(r.id)
const expanded = ref([])
function toggle(id) { expanded.value = expanded.value.includes(id) ? expanded.value.filter(x=>x!==id) : [...expanded.value,id] }
</script>

<template>
<section class="ba">
  <div class="ba-summary">
    <div><strong>{{ meta.resultFolders }}</strong><span>Result folders</span></div>
    <div><strong>{{ meta.tables }}</strong><span>Numeric tables</span></div>
    <div><strong>{{ meta.files.toLocaleString('en-US') }}</strong><span>Source artifacts</span></div>
  </div>
  <p class="ba-muted">Complete main-branch result-folder index, plus technical references. Tables preserve original labels and units; raw JSON, scripts, logs, charts and other attachments are linked at the pinned revision. Historical results, simulations, quality scores and speed measurements are not interchangeable.</p>
  <div class="ba-filter">
    <label>Search reports and table values<input v-model="query" type="search" placeholder="RTX 4060 Ti, IQ3_S, 500K, recall..."></label>
    <label>Report type<select v-model="kind"><option>All</option><option>Community</option><option>Upstream / technical</option></select></label>
  </div>
  <div class="ba-row"><strong aria-live="polite">{{ filtered.length }} reports</strong><a :href="'https://github.com/sangharshadhyeta/Strata-HotRod/tree/'+meta.revision">Source revision {{ meta.revision.slice(0,8) }}</a></div>
  <p v-if="!filtered.length">No reports match. Clear your filters or try a GPU or quantization name.</p>
  <article v-for="r in visible" :key="r.id" class="ba-card">
    <div class="ba-row"><span class="ba-type">{{ r.kind }}</span><span class="ba-muted">{{ r.date || 'Technical reference' }}</span></div>
    <h3>{{ r.title }}</h3>
    <div class="ba-row"><span class="ba-muted">{{ r.documents.reduce((n,d)=>n+d.tables.length,0) }} tables · {{ r.files.length }} source files</span><a v-if="!r.id.startsWith('reference-')" :href="folder(r)">Original report folder</a><a v-else :href="source(r.files[0])">Original reference</a></div>
    <button type="button" class="ba-button" :aria-expanded="expanded.includes(r.id)" @click="toggle(r.id)">{{ expanded.includes(r.id) ? 'Hide details' : 'View results and source files' }}</button>
    <div v-if="expanded.includes(r.id)">
      <section v-for="d in r.documents" :key="d.path" class="ba-doc">
        <a :href="source(d.path)">{{ d.path.split('/').pop() }} — source</a>
        <div v-for="(t,i) in d.tables" :key="i" class="ba-table">
          <strong>{{ t.heading || 'Reported values' }}</strong>
          <div class="ba-scroll" tabindex="0" aria-label="Scrollable benchmark table">
            <table><thead><tr><th v-for="(c,j) in t.columns" :key="j">{{ c }}</th></tr></thead><tbody><tr v-for="(row,k) in t.rows" :key="k"><td v-for="(cell,j) in row" :key="j">{{ cell }}</td></tr></tbody></table>
          </div>
        </div>
      </section>
      <details><summary>All source files ({{ r.files.length }})</summary><ul class="ba-files"><li v-for="f in r.files" :key="f"><a :href="source(f)">{{ r.id.startsWith('reference-') ? f : f.split('/').slice(3).join('/') }}</a></li></ul></details>
    </div>
  </article>
  <div class="ba-row" v-if="pages>1"><button class="ba-button" :disabled="page===1" @click="page--">Previous</button><span>Page {{page}} of {{pages}}</span><button class="ba-button" :disabled="page===pages" @click="page++">Next</button></div>
</section>
</template>

<style scoped>
.ba{display:grid;gap:14px;min-width:0;font-size:14px}.ba *{box-sizing:border-box;min-width:0;overflow-wrap:anywhere}.ba-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.ba-summary>div,.ba-card,.ba-filter{background:var(--vp-c-bg-elv);border:1px solid var(--vp-c-divider);border-radius:12px;padding:14px}.ba-summary strong{display:block;color:var(--vp-c-brand-1);font-size:26px}.ba-summary span,.ba-muted{color:var(--vp-c-text-2);font-size:12px}.ba-row{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}.ba-filter{display:grid;grid-template-columns:2fr 1fr;gap:10px}.ba-filter label{display:grid;gap:5px;color:var(--vp-c-text-2);font-size:12px;font-weight:600}.ba-filter input,.ba-filter select{width:100%;padding:10px;background:var(--vp-c-bg);border:1px solid var(--vp-c-border);border-radius:8px;color:var(--vp-c-text-1);font-size:14px;appearance:auto}.ba-card h3{margin:10px 0;font-size:17px;line-height:1.4}.ba-type{background:var(--vp-c-brand-soft);color:var(--vp-c-brand-1);border-radius:6px;padding:4px 8px;font-weight:600;font-size:11px}.ba-button{margin-top:9px;border:1px solid var(--vp-c-border);border-radius:8px;padding:7px 12px;color:var(--vp-c-brand-1);background:var(--vp-c-brand-soft);cursor:pointer}.ba-button:disabled{opacity:.45;cursor:default}.ba-doc,.ba-table{margin-top:14px}.ba-scroll{overflow:auto;max-width:100%;margin-top:6px}.ba-scroll table{display:table;margin:0;min-width:100%;font-size:12px}.ba-scroll td,.ba-scroll th{min-width:90px;max-width:400px;vertical-align:top;padding:8px}.ba-files{max-height:320px;overflow:auto}.ba-card details{margin-top:14px}.ba-card summary{cursor:pointer;font-weight:600}@media(max-width:540px){.ba-filter{grid-template-columns:1fr}.ba-summary>div{padding:9px}.ba-summary strong{font-size:20px}}
</style>
