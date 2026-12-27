<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import DocIcon from './DocIcon.vue'

const { frontmatter } = useData()
const landing = computed(() => frontmatter.value.landing)
const href = (link: string) => link.startsWith('/') ? withBase(link) : link
const colors = ['purple', 'blue', 'mint', 'amber']
const fallbackIcons = ['book', 'layers', 'git', 'terminal']
</script>

<template>
  <div v-if="landing" class="hr-home">
    <section class="hr-hero" aria-labelledby="landing-title">
      <div class="hr-hero-mark"><DocIcon name="chip" /></div>
      <p class="hr-eyebrow">{{ landing.label }}</p>
      <h1 id="landing-title">{{ landing.title }} <span>{{ landing.accent }}</span></h1>
      <p class="hr-lead">{{ landing.description }}</p>
      <div class="hr-actions">
        <a v-for="(action, index) in landing.actions" :key="action.link" :href="href(action.link)" :class="['hr-button', index === 0 ? 'hr-primary' : 'hr-secondary']">
          <DocIcon :name="action.icon || (index === 0 ? 'book' : 'external')" />
          <span>{{ action.text }}</span>
          <DocIcon v-if="index === 0" name="arrow" />
        </a>
      </div>
    </section>
    <section aria-labelledby="explore-title">
      <h2 id="explore-title" class="hr-section-title"><DocIcon name="layers" /> {{ landing.exploreTitle }}</h2>
      <div class="hr-card-grid">
        <a v-for="(card, index) in landing.cards" :key="card.link" class="hr-card" :href="href(card.link)">
          <div :class="['hr-icon-tile', 'hr-' + colors[index % colors.length]]">
            <DocIcon :name="card.icon || fallbackIcons[index % fallbackIcons.length]" />
          </div>
          <div class="hr-card-copy">
            <h3>{{ card.title }}</h3>
            <p>{{ card.description }}</p>
          </div>
          <DocIcon :name="card.link.startsWith('http') ? 'external' : 'arrow'" class="hr-card-arrow" />
        </a>
      </div>
    </section>
    <div class="hr-note"><DocIcon name="info" /><p>{{ landing.note }}</p></div>
  </div>
</template>
