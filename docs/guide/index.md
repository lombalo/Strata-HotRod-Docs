---
title: Getting started
---
# Getting started

Run local models with Strata-HotRod. Select a model and backend for your hardware, prepare the engine and model files, and establish a baseline benchmark.

## Choose your hardware

| Task | Resource |
| --- | --- |
| Select a model and quantization | [Hardware Finder](/model-finder/) |
| Compare published measurements | [Benchmarks](/benchmarks/) |
| Check supported devices and releases | [Engine repository](https://github.com/sangharshadhyeta/Strata-HotRod) |

## Installation

Clone the engine repository:

```bash
git clone https://github.com/sangharshadhyeta/Strata-HotRod.git
cd Strata-HotRod
```

Follow the upstream installation instructions for your operating system, GPU backend and model format. [Installation and setup →](https://github.com/sangharshadhyeta/Strata-HotRod#install)

## Configuration

Review model paths, context length, KV cache, expert cache, MTP and backend settings in the [engine documentation](https://github.com/sangharshadhyeta/Strata-HotRod/tree/main/docs). Use the [Hardware Finder](/model-finder/) to generate a starting configuration fragment.

## Run a benchmark

Measure prompt processing and generation throughput with the engine's benchmark tools. Record the engine commit, model, quantization, context, GPU, RAM, operating system and relevant configuration. Compare the result with the [benchmark reports](/benchmarks/).

## Contributing

Share reproducible measurements or documentation improvements on [GitHub](https://github.com/lombalo/Strata-HotRod-Docs). See [methodology and sources](/methodology/) for details.
