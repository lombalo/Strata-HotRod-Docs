<script setup>
import { withBase } from 'vitepress'
import DocIcon from './DocIcon.vue'
import data from './hotrod-data.json'
import meta from '../../generated/benchmarks/meta.json'
const href=withBase
const links=[
  {title:'Documentation',description:'Setup, model preparation and configuration.',link:'/guide/',icon:'book'},
  {title:'Benchmarks',description:'Compare performance across models and hardware.',link:'/benchmarks/',icon:'gauge'},
  {title:'Hardware Finder',description:'Find models and calculate a starting configuration.',link:'/model-finder/',icon:'chip'}
]
const example=data.benchmarks.find(x=>x.id==='4060-500k')
</script>
<template>
<div class="hr-home">
  <section class="home-hero">
    <div class="hero-copy">
      <div class="hero-tag"><span></span> Strata-HotRod documentation</div>
      <h1>Local inference.<br><span>Built for your hardware.</span></h1>
      <p>Run open models locally, explore real-world benchmarks and tune your inference setup.</p>
      <div class="hero-actions"><a class="hero-main" :href="href('/guide/')">Get started <DocIcon name="arrow"/></a><a class="hero-secondary" :href="href('/model-finder/')">Find your model <DocIcon name="chip"/></a></div>
    </div>
    <div class="hero-data">
      <div class="hero-data-top"><span><DocIcon name="gauge"/> Community benchmark</span><a :href="example.source" aria-label="Original benchmark report"><DocIcon name="external"/></a></div>
      <div class="hero-data-body">
        <div class="hero-data-model">{{example.family}} <span>{{example.quant}}</span></div>
        <div class="hero-data-rate"><strong>{{example.decode[0]}}</strong><span>tok/s<br>median decode</span></div>
        <div class="hero-data-spec"><span>RTX 4060 Ti</span><span>8 GB VRAM</span><span>64 GB RAM</span></div>
        <div class="hero-context"><div><span>Configured context</span><strong>500,000 tokens</strong></div><div class="hero-bar"><i></i></div><small>365,180 largest recorded input · cached prefix</small></div>
      </div>
      <div class="hero-data-footer"><span>42 successful generations</span><a :href="href('/benchmarks/')">Explore results ↗</a></div>
    </div>
  </section>
  <section class="home-navigation" aria-label="Explore">
    <a v-for="l in links" :key="l.link" class="home-tile" :href="href(l.link)"><div class="home-icon"><DocIcon :name="l.icon"/></div><div><h2>{{l.title}}</h2><p>{{l.description}}</p></div><DocIcon class="tile-arrow" name="arrow"/></a>
  </section>
  <section class="home-source"><div><strong>{{meta.groups}}</strong><span>Published reports</span></div><div><strong>{{meta.tables}}</strong><span>Result tables</span></div><div><strong>{{meta.files.toLocaleString('en-US')}}</strong><span>Source artifacts</span></div><a :href="href('/methodology/')">Methodology & sources <DocIcon name="arrow"/></a></section>
</div>
</template>
<style scoped>
.hr-home{width:100%;max-width:1180px;margin:0 auto;padding:42px 0 40px}.hr-home *{box-sizing:border-box;min-width:0}.hr-home a{text-decoration:none}.home-hero{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,.9fr);align-items:center;gap:42px;padding:44px 0 48px;border-bottom:1px solid var(--vp-c-divider)}.hero-copy h1{font-size:clamp(37px,5vw,66px);line-height:1.07;letter-spacing:-.06em;font-weight:750;margin:19px 0 18px;padding:0;color:var(--vp-c-text-1);border:0}.hero-copy h1 span{color:var(--vp-c-brand-1)}.hero-copy p{font-size:17px;line-height:1.65;color:var(--vp-c-text-2);margin:0;max-width:480px}.hero-tag{display:flex;align-items:center;gap:7px;color:var(--vp-c-text-2);font-size:12px;font-weight:560}.hero-tag span{width:7px;height:7px;background:var(--vp-c-brand-1);border-radius:50%;box-shadow:0 0 10px var(--vp-c-brand-1)}.hero-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:25px}.hero-actions a{display:inline-flex;align-items:center;justify-content:center;gap:9px;border-radius:8px;padding:11px 17px;font-size:13px;font-weight:650;line-height:1.3}.hero-actions svg{width:17px;height:17px}.hero-main{background:var(--vp-button-brand-bg);color:var(--vp-button-brand-text)}.hero-main:hover{background:var(--vp-button-brand-hover-bg)}.hero-secondary{border:1px solid var(--vp-c-border);color:var(--vp-c-text-1)}.hero-secondary:hover{border-color:var(--vp-c-brand-1);color:var(--vp-c-brand-1)}.hero-data{border:1px solid var(--vp-c-divider);border-radius:14px;background:var(--vp-c-bg-elv);box-shadow:var(--hr-shadow);overflow:hidden}.hero-data-top,.hero-data-footer{display:flex;align-items:center;justify-content:space-between;padding:13px 17px;border-bottom:1px solid var(--vp-c-divider);font-size:12px;color:var(--vp-c-text-2)}.hero-data-top span,.hero-data-footer span{display:inline-flex;align-items:center;gap:6px}.hero-data-top svg,.hero-data-footer svg{width:15px;height:15px}.hero-data-top a,.hero-data-footer a{color:var(--vp-c-brand-1)}.hero-data-body{padding:22px 22px 24px;background:radial-gradient(ellipse at 100% 0,var(--vp-c-brand-soft),transparent 70%)}.hero-data-model{font-weight:650;font-size:16px}.hero-data-model span{display:block;font-size:12px;color:var(--vp-c-text-2);margin-top:3px;font-weight:400}.hero-data-rate{display:flex;gap:13px;align-items:flex-end;margin-top:20px}.hero-data-rate strong{color:var(--vp-c-brand-1);font-size:62px;line-height:1;font-variant-numeric:tabular-nums;letter-spacing:-.055em}.hero-data-rate span{font-size:12px;color:var(--vp-c-text-3);line-height:1.4;padding-bottom:4px}.hero-data-spec{display:flex;flex-wrap:wrap;gap:7px;margin-top:13px}.hero-data-spec span{padding:3px 7px;font-size:11px;border:1px solid var(--vp-c-divider);border-radius:5px;color:var(--vp-c-text-2)}.hero-context{margin-top:22px}.hero-context div:first-child{display:flex;justify-content:space-between;font-size:12px;color:var(--vp-c-text-2)}.hero-context strong{color:var(--vp-c-text-1);font-weight:600}.hero-bar{height:7px;background:var(--vp-c-bg-soft);border-radius:5px;overflow:hidden;margin:8px 0}.hero-bar i{display:block;width:73.036%;height:100%;background:var(--hr-accent);border-radius:5px}.hero-context small{font-size:11px;color:var(--vp-c-text-3)}.hero-data-footer{border-top:1px solid var(--vp-c-divider);border-bottom:0;gap:8px;flex-wrap:wrap}.home-navigation{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:26px}.home-tile{display:grid;grid-template-columns:35px minmax(0,1fr) 18px;align-items:start;gap:11px;padding:19px 16px;border:1px solid var(--vp-c-divider);background:var(--vp-c-bg-elv);border-radius:10px;color:var(--vp-c-text-1);transition:border-color .15s,transform .15s}.home-tile:hover{border-color:var(--vp-c-brand-1);transform:translateY(-2px)}.home-icon{width:35px;height:35px;border-radius:8px;background:var(--vp-c-brand-soft);display:grid;place-items:center;color:var(--vp-c-brand-1)}.home-icon svg{width:20px;height:20px}.home-tile h2{font-size:15px;line-height:1.35;letter-spacing:-.015em;margin:0;padding:0;border:0}.home-tile p{font-size:13px;line-height:1.5;margin:5px 0 0;color:var(--vp-c-text-2)}.tile-arrow{width:16px;height:16px;color:var(--vp-c-text-3);margin-top:3px}.home-source{margin-top:28px;display:flex;align-items:center;gap:30px;flex-wrap:wrap;color:var(--vp-c-text-2)}.home-source>div{display:grid;gap:3px}.home-source strong{font-size:22px;letter-spacing:-.03em;color:var(--vp-c-text-1);font-variant-numeric:tabular-nums}.home-source span{font-size:12px}.home-source a{margin-left:auto;font-size:12px;color:var(--vp-c-brand-1);display:flex;align-items:center;gap:7px}.home-source a svg{width:15px;height:15px}
@media(max-width:900px){.home-hero{gap:24px;padding:25px 0 32px}.hr-home{padding:25px 0 20px}.home-navigation{grid-template-columns:1fr}.home-tile{padding:17px}}@media(max-width:650px){.home-hero{grid-template-columns:1fr;gap:24px;padding:9px 0 25px}.hero-copy h1{font-size:42px}.hero-copy p{font-size:15px}.hero-data-rate strong{font-size:50px}.home-source{gap:18px}.home-source a{margin-left:0;width:100%}}
</style>
