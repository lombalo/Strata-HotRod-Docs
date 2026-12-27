---
layout: home
title: Strata-HotRod Community Docs
landing:
  label: "Strata-HotRod · Community documentation"
  title: "Your guide to"
  accent: "local inference."
  description: "Get started with Strata-HotRod, understand its configuration, find engine resources and share practical knowledge with the community."
  actions:
    - text: Read the guide
      icon: book
      link: /guide/
    - text: View source on GitHub
      icon: git
      link: https://github.com/sangharshadhyeta/Strata-HotRod
  exploreTitle: Explore the documentation
  cards:
    - title: Getting ready
      icon: terminal
      description: Check your hardware, operating system and model details before setup.
      link: /guide/#before-you-begin
    - title: Models, configuration & features
      icon: layers
      description: See the planned references for quantization, LoRA, MTP, vision and API usage.
      link: /guide/#documentation-roadmap
    - title: Engine documentation
      icon: book
      description: Read current technical notes and instructions in the upstream repository.
      link: https://github.com/sangharshadhyeta/Strata-HotRod/tree/main/docs
    - title: Contribute to the docs
      icon: git
      description: Propose tested corrections, benchmarks and new tutorials.
      link: /guide/#contributing
  note: "This independent community resource is in development. Confirm version-sensitive instructions against the upstream engine."
---

<script setup>
import HomeLanding from './.vitepress/theme/HomeLanding.vue'
</script>

<HomeLanding />
