---
title: Benchmark Explorer
aside: false
---
# Benchmark Explorer

Explore published Strata-HotRod performance results across models, quantizations and hardware.

<script setup>
import BenchmarkArchive from '../.vitepress/theme/BenchmarkArchive.vue'
import HotRodTools from '../.vitepress/theme/HotRodTools.vue'
</script>

## Complete report archive

<BenchmarkArchive />

## Selected throughput measurements

<HotRodTools mode="benchmarks" />

## Methodology

Results come from the upstream project and community reports. Decode throughput, prefill throughput, configured context and measurement method are kept separate. Results from different prompts, builds, MTP settings or hardware are not directly comparable. Configured context is not necessarily the number of tokens tested.

To contribute, include the engine commit, model and quantization, GPU, RAM, storage, prompt length, MTP settings, and measured prefill and decode throughput with a reproducible source.
