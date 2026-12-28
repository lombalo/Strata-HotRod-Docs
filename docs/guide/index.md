---
title: Getting started
pageClass: guide-page
---
<script setup>
import GuideNavigation from '../.vitepress/theme/GuideNavigation.vue'
</script>

# Getting started

Run local models with Strata-HotRod. Find the right model for your hardware, install the engine, tune your configuration, and measure real-world performance.

<GuideNavigation />

## Choose your hardware

Start by matching the model, quantization, and backend to your GPU memory and available system RAM.

<GuideNavigation variant="resources" />

Check supported devices and releases in the [engine repository](https://github.com/sangharshadhyeta/Strata-HotRod).

## Installation

Clone the engine repository:

```bash
git clone https://github.com/sangharshadhyeta/Strata-HotRod.git
cd Strata-HotRod
```

Follow the upstream installation instructions for your operating system, GPU backend and model format.

[Installation and setup →](https://github.com/sangharshadhyeta/Strata-HotRod#install)

## Configuration

Review these settings for your model in the [engine documentation](https://github.com/sangharshadhyeta/Strata-HotRod/tree/main/docs):

- **Model and pack paths** — select the correct model artifacts.
- **Context and KV cache** — budget memory for your intended context length.
- **Expert cache and backend** — configure GPU and host memory usage.
- **MTP** — verify support for the selected model and engine version.

Use the [Hardware Finder](/model-finder/) to generate a starting configuration fragment.

## Run a benchmark

Measure prompt processing and generation throughput using the engine's benchmark tools. Record the engine commit, model, quantization, context, GPU, RAM, operating system and relevant configuration.

Compare your results with the [benchmark reports](/benchmarks/).

## Contributing

Share reproducible measurements or documentation improvements on [GitHub](https://github.com/lombalo/Strata-HotRod-Docs). See [methodology and sources](/methodology/) for details.
