<script setup lang="ts">
import { withBase } from 'vitepress'
import DocIcon from './DocIcon.vue'

defineProps<{ variant?: 'journey' | 'resources' }>()

const steps = [
  { title: 'Choose hardware', description: 'Model & backend', icon: 'chip', anchor: '#choose-your-hardware' },
  { title: 'Install engine', description: 'Get up and running', icon: 'terminal', anchor: '#installation' },
  { title: 'Configure', description: 'Tune memory & context', icon: 'sliders', anchor: '#configuration' },
  { title: 'Benchmark', description: 'Measure performance', icon: 'gauge', anchor: '#run-a-benchmark' }
]
const resources = [
  { title: 'Hardware Finder', description: 'Find a model and starting settings for your system.', icon: 'chip', href: '/model-finder/' },
  { title: 'Benchmark Explorer', description: 'Explore measured performance across GPUs and models.', icon: 'gauge', href: '/benchmarks/' }
]
</script>

<template>
  <div v-if="variant === 'resources'" class="guide-resource-grid">
    <a v-for="resource in resources" :key="resource.href" class="guide-resource" :href="withBase(resource.href)">
      <span class="guide-resource-icon"><DocIcon :name="resource.icon"/></span>
      <span class="guide-resource-copy"><strong>{{ resource.title }}</strong><span>{{ resource.description }}</span></span>
      <DocIcon class="guide-resource-arrow" name="arrow"/>
    </a>
  </div>
  <nav v-else class="guide-journey" aria-label="Quick start steps">
    <div class="guide-journey-track" aria-hidden="true"></div>
    <a v-for="(step, index) in steps" :key="step.anchor" class="guide-journey-step" :href="step.anchor" :style="{ '--step-delay': index * 65 + 'ms' }">
      <span class="guide-journey-icon"><DocIcon :name="step.icon"/></span>
      <strong>{{ step.title }}</strong>
      <span class="guide-journey-description">{{ step.description }}</span>
    </a>
  </nav>
</template>

<style scoped>
.guide-journey,.guide-resource-grid{isolation:isolate}
.guide-journey{position:relative;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;padding:20px 14px;margin:26px 0 34px;border:1px solid var(--vp-c-divider);border-radius:14px;background:radial-gradient(ellipse at 15% 0,var(--vp-c-brand-soft),transparent 66%),var(--hr-surface);box-shadow:var(--hr-shadow)}
.guide-journey-track{position:absolute;left:13%;right:13%;height:1px;top:45px;z-index:-1;background:var(--vp-c-divider);overflow:hidden}
.guide-journey-track::after{content:'';display:block;width:34%;height:100%;background:linear-gradient(90deg,transparent,var(--hr-accent),transparent);transform:translateX(-110%);animation:guide-signal 1.4s .25s ease-out 1 forwards}
.guide-journey-step{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;border-radius:9px;min-width:0;text-decoration:none!important;color:var(--vp-c-text-1)!important;animation:guide-enter .42s both;animation-delay:var(--step-delay);transition:color .18s}
.guide-journey-icon{display:grid;place-items:center;width:50px;height:50px;margin-bottom:3px;color:var(--hr-accent);background:var(--hr-surface);border:1px solid var(--vp-c-border);border-radius:13px;box-shadow:0 3px 10px #00000008;transition:transform .22s,border-color .2s,box-shadow .2s}
.guide-journey-icon svg{width:23px;height:23px}
.guide-journey-step strong{font-size:13px;font-weight:690;line-height:1.4}
.guide-journey-description{font-size:11px;font-weight:450;line-height:1.4;color:var(--vp-c-text-2)}
.guide-journey-step:hover,.guide-journey-step:focus-visible{color:var(--hr-accent)!important}
.guide-journey-step:hover .guide-journey-icon,.guide-journey-step:focus-visible .guide-journey-icon{transform:translateY(-4px);border-color:var(--hr-accent);box-shadow:0 3px 18px var(--vp-c-brand-soft)}
.guide-resource-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:18px 0 16px}
.guide-resource{display:flex;position:relative;align-items:flex-start;gap:12px;min-width:0;padding:17px 15px;background:var(--hr-surface);border:1px solid var(--vp-c-divider);border-radius:11px;color:var(--vp-c-text-1)!important;text-decoration:none!important;transition:transform .2s,background .2s,border-color .2s,box-shadow .2s}
.guide-resource:hover,.guide-resource:focus-visible{transform:translateY(-3px);border-color:var(--hr-accent);box-shadow:var(--hr-shadow);background:var(--vp-c-bg-elv)}
.guide-resource-icon{flex:0 0 36px;display:grid;place-items:center;width:36px;height:36px;color:var(--hr-accent);border-radius:9px;background:var(--vp-c-brand-soft)}
.guide-resource-icon svg{width:20px;height:20px}
.guide-resource-copy{display:grid;gap:5px;min-width:0;flex:1}
.guide-resource-copy strong{font-size:14px;line-height:1.35;font-weight:650}
.guide-resource-copy>span{font-size:12px;line-height:1.5;color:var(--vp-c-text-2);font-weight:450}
.guide-resource-arrow{flex:0 0 16px;width:16px;height:16px;margin-top:3px;color:var(--vp-c-text-3);transition:transform .2s,color .2s}
.guide-resource:hover .guide-resource-arrow{transform:translateX(3px);color:var(--hr-accent)}
.guide-journey-step:focus-visible,.guide-resource:focus-visible{outline:2px solid var(--hr-accent);outline-offset:3px}
@keyframes guide-enter{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:translateY(0)}}
@keyframes guide-signal{to{transform:translateX(400%)}}
@media(max-width:600px){.guide-journey{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px 8px;padding:17px 12px}.guide-journey-track{display:none}.guide-resource-grid{grid-template-columns:1fr}.guide-resource{padding:15px}.guide-journey-icon{width:44px;height:44px}}
@media(prefers-reduced-motion:reduce){.guide-journey-step,.guide-journey-track::after{animation:none!important}.guide-journey-track::after{display:none}.guide-journey-step,.guide-journey-icon,.guide-resource,.guide-resource-arrow{transition:none!important;transform:none!important}}
</style>
