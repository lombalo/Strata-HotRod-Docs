---
title: Hardware Model Finder
aside: false
---
# Hardware Model Finder

Find documented model and quantization combinations based on your available hardware and target context.

<script setup>
import HotRodTools from '../.vitepress/theme/HotRodTools.vue'
</script>

<HotRodTools mode="models" />

## How recommendations work

The finder compares your input with documented reference configurations. A capacity match is not a guarantee of compatibility or speed: GPU architecture, software versions, memory settings, actual context use and storage performance all matter. Unknown requirements are flagged rather than estimated.

All calculations run locally in your browser. The catalog is community-maintained and intentionally excludes unverified model support.
