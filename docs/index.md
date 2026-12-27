---
layout: home
title: Strata-HotRod Community Docs
landing:
  label: "Strata-HotRod · Community documentation"
  title: "Your guide to"
  accent: "local inference."
  description: "Get started with Strata-HotRod, discover models that fit your hardware, compare community benchmarks and explore the engine."
  actions:
    - text: Read the guide
      icon: book
      link: /guide/
    - text: Find your model
      icon: chip
      link: /model-finder/
  exploreTitle: Explore the documentation
  cards:
    - title: Hardware Model Finder
      icon: chip
      description: Find documented models and quantizations that match your GPU, RAM, storage and context.
      link: /model-finder/
    - title: Benchmark Explorer
      icon: gauge
      description: Compare published decode and prefill speeds across hardware, models and measurement methods.
      link: /benchmarks/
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
