<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'

const { frontmatter } = useData()
const landing = computed(() => frontmatter.value.landing)
const href = (link: string) => link.startsWith('/') ? withBase(link) : link
</script>

<template>
  <main v-if="landing" class="hotrod-landing">
    <section class="hotrod-hero" aria-labelledby="landing-title">
      <div>
        <p class="hotrod-eyebrow">{{ landing.label }}</p>
        <h1 id="landing-title">{{ landing.title }} <span>{{ landing.accent }}</span></h1>
        <p class="hotrod-lead">{{ landing.description }}</p>
        <div class="hotrod-actions">
          <a v-for="(action, index) in landing.actions" :key="action.link" :href="href(action.link)" :class="['hotrod-button', index === 0 ? 'hotrod-primary' : 'hotrod-secondary']">
            {{ action.text }} <span aria-hidden="true">{{ index === 0 ? '→' : '↗' }}</span>
          </a>
        </div>
      </div>
      <aside class="hotrod-flow" :aria-label="landing.workflowTitle">
        <p class="hotrod-flow-label">{{ landing.workflowTitle }}</p>
        <ol class="hotrod-flow-list">
          <li v-for="step in landing.workflow" :key="step.title" class="hotrod-flow-row">
            <span class="hotrod-flow-node" aria-hidden="true">{{ step.symbol }}</span>
            <div><strong>{{ step.title }}</strong><small>{{ step.detail }}</small></div>
          </li>
        </ol>
      </aside>
    </section>
    <section aria-labelledby="explore-title">
      <h2 id="explore-title" class="hotrod-section-title">{{ landing.exploreTitle }}</h2>
      <div class="hotrod-card-grid">
        <a v-for="card in landing.cards" :key="card.link" class="hotrod-card" :href="href(card.link)">
          <div class="hotrod-card-top">
            <span class="hotrod-card-icon" aria-hidden="true">{{ card.symbol }}</span>
            <span class="hotrod-card-arrow" aria-hidden="true">→</span>
          </div>
          <h3>{{ card.title }}</h3>
          <p>{{ card.description }}</p>
        </a>
      </div>
    </section>
    <p class="hotrod-note">{{ landing.note }}</p>
  </main>
</template>
