---
layout: home
title: Strata-HotRod Community Docs
landing:
  label: Community-maintained documentation
  title: "Run local inference with"
  accent: "Strata-HotRod."
  description: "Understand the engine, prepare your models, configure your runtime, and troubleshoot your setup with practical community guides."
  actions:
    - text: Getting started
      link: /guide/
    - text: Upstream GitHub
      link: https://github.com/sangharshadhyeta/Strata-HotRod
  workflowTitle: Local inference workflow
  workflow:
    - symbol: MODEL
      title: Prepare the model
      detail: Model format, packing and quantization
    - symbol: CFG
      title: Configure the runtime
      detail: Hardware, memory and inference settings
    - symbol: API
      title: Run and validate
      detail: Integration, benchmarks and troubleshooting
  exploreTitle: Find your next step
  cards:
    - symbol: SETUP
      title: Before you begin
      description: Check what you need to prepare and record before setting up the engine.
      link: /guide/#before-you-begin
    - symbol: DOCS
      title: Documentation roadmap
      description: Explore the planned model, configuration, API and performance references.
      link: /guide/#documentation-roadmap
    - symbol: PR
      title: Improve the docs
      description: Learn how to submit tested corrections and share your findings.
      link: /guide/#contributing
  note: "This independent community resource is in development. For current engine instructions and supported features, refer to the upstream repository."
---

<script setup>
import HomeLanding from './.vitepress/theme/HomeLanding.vue'
</script>

<HomeLanding />
