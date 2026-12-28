<script setup>
import { computed, ref, watch } from 'vue'
import meta from '../../generated/benchmarks/meta.json'
import DocIcon from './DocIcon.vue'
const parts=import.meta.glob('../../generated/benchmarks/part-*.json',{eager:true,import:'default'})
const records=Object.values(parts).flat().sort((a,b)=>b.date.localeCompare(a.date)||a.title.localeCompare(b.title))
const query=ref(''),kind=ref('All'),page=ref(1),selected=ref('')
const pageSize=15
const filters=computed(()=>query.value.toLowerCase().trim().split(/\s+/).filter(Boolean))
const index=records.map(r=>({record:r,search:[r.id,r.title,...r.documents.flatMap(d=>[d.title,...d.tables.flatMap(t=>[t.heading,...t.columns,...t.rows.flat()])])].join(' ').toLowerCase()}))
const filtered=computed(()=>index.filter(({record:r,search})=>(kind.value==='All'||r.kind===kind.value)&&filters.value.every(s=>search.includes(s))).map(x=>x.record))
const pages=computed(()=>Math.max(1,Math.ceil(filtered.value.length/pageSize)))
const visible=computed(()=>filtered.value.slice((page.value-1)*pageSize,page.value*pageSize))
watch([query,kind],()=>{page.value=1;selected.value=''})
watch(page,()=>{selected.value=''})
const source=p=>meta.sourceBase+p.split('/').map(encodeURIComponent).join('/')
const folder=r=>r.id.startsWith('reference-')?source(r.files[0]):'https://github.com/sangharshadhyeta/Strata-HotRod/tree/'+meta.revision+'/bench/results/'+encodeURIComponent(r.id)
const tableCount=r=>r.documents.reduce((n,d)=>n+d.tables.length,0)
const pretty=r=>r.title.replace(/^Community (benchmark|report)(?: on)?:?\s*/i,'')
</script>
<template>
<section class="tool-panel report-archive">
  <div class="archive-filters"><label class="tool-label">Search all report contents<input class="tool-input" v-model="query" type="search" placeholder="RTX 4060 Ti, IQ3_S, 500K…" /></label><label class="tool-label">Report type<select class="tool-select" v-model="kind"><option>All</option><option>Community</option><option>Upstream / technical</option></select></label><button class="tool-btn" @click="query='';kind='All'">Reset</button></div>
  <div class="archive-caption"><strong>{{filtered.length}} reports</strong><a class="tool-link" :href="'https://github.com/sangharshadhyeta/Strata-HotRod/tree/'+meta.revision">Source {{meta.revision.slice(0,8)}} <span aria-hidden="true">↗</span></a></div>
  <div class="tool-table-scroll" tabindex="0" aria-label="Report archive">
    <table class="tool-table archive-table"><thead><tr><th>Report</th><th>Type</th><th>Tables</th><th>Files</th><th>Date</th><th></th></tr></thead><tbody>
      <template v-for="r in visible" :key="r.id">
      <tr><td><button class="report-name" :aria-expanded="selected===r.id" @click="selected=selected===r.id?'':r.id">{{pretty(r)}}</button></td><td><span class="tool-chip">{{r.kind}}</span></td><td class="number">{{tableCount(r)}}</td><td class="number">{{r.files.length}}</td><td class="date-cell">{{r.date||'—'}}</td><td><a class="source-icon" :href="folder(r)" aria-label="Original report"><DocIcon name="external"/></a></td></tr>
      <tr v-if="selected===r.id" class="detail-row"><td colspan="6">
        <section v-for="d in r.documents" :key="d.path" class="report-doc">
          <div class="report-doc-head"><h3>{{d.path.split('/').pop()}}</h3><a class="tool-link" :href="source(d.path)">Source ↗</a></div>
          <div v-for="(t,i) in d.tables" :key="i" class="report-data"><h3>{{t.heading||'Reported values'}}</h3><div class="tool-table-scroll" tabindex="0"><table class="tool-table nested"><thead><tr><th v-for="(c,j) in t.columns" :key="j">{{c}}</th></tr></thead><tbody><tr v-for="(row,k) in t.rows" :key="k"><td v-for="(cell,j) in row" :key="j">{{cell}}</td></tr></tbody></table></div></div>
        </section>
        <details class="report-files"><summary>Source files ({{r.files.length}})</summary><ul><li v-for="f in r.files" :key="f"><a class="tool-link" :href="source(f)">{{r.id.startsWith('reference-')?f:f.split('/').slice(3).join('/')}}</a></li></ul></details>
      </td></tr>
      </template>
    </tbody></table>
    <div v-if="!filtered.length" class="tool-empty">No reports match your search.</div>
  </div>
  <div class="tool-footer-row"><span class="tool-muted">{{filtered.length?(page-1)*pageSize+1:0}}–{{Math.min(page*pageSize,filtered.length)}} of {{filtered.length}}</span><div class="pager"><button class="tool-btn" :disabled="page===1" @click="page--">←</button><span>{{page}} / {{pages}}</span><button class="tool-btn" :disabled="page===pages" @click="page++">→</button></div></div>
</section>
</template>
<style scoped>
.archive-filters{display:grid;grid-template-columns:2fr 1fr auto;gap:12px;padding:16px 18px;border-bottom:1px solid var(--vp-c-divider);align-items:end}.archive-filters .tool-btn{height:39px}.archive-caption{display:flex;justify-content:space-between;align-items:center;padding:12px 18px;color:var(--vp-c-text-2);font-size:12px}.archive-table{min-width:690px}.archive-table td:first-child{width:56%}.report-name{color:var(--vp-c-text-1);font-weight:620;cursor:pointer;text-align:left;font-size:13px;line-height:1.5}.report-name:hover{color:var(--vp-c-brand-1)}.date-cell{white-space:nowrap;color:var(--vp-c-text-3);font-size:12px}.source-icon{display:grid;place-items:center;color:var(--vp-c-text-3);width:26px;height:26px}.source-icon:hover{color:var(--vp-c-brand-1)}.source-icon svg{width:16px;height:16px}.report-doc{margin:10px 0 14px}.report-doc-head{display:flex;justify-content:space-between;gap:8px}.report-data{margin:12px 0;border:1px solid var(--vp-c-divider);border-radius:8px;padding:12px;background:var(--vp-c-bg-elv);max-width:100%}.report-data h3{margin-bottom:8px;font-size:13px}.nested td,.nested th{padding:8px;font-size:11px;max-width:330px;min-width:70px;white-space:normal}.report-files summary{cursor:pointer}.report-files ul{max-height:190px;overflow:auto;margin-top:8px}.pager{display:flex;align-items:center;gap:10px;font-size:12px;color:var(--vp-c-text-2)}@media(max-width:650px){.archive-filters{grid-template-columns:1fr auto}.archive-filters label:first-child{grid-column:1/-1}}
</style>
