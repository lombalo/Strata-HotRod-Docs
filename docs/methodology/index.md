---
title: Methodology & Sources
---
# Methodology and sources

## Benchmark measurements

The archive is pinned to [upstream revision 857ac585](https://github.com/sangharshadhyeta/Strata-HotRod/tree/857ac585cea6174c5766bf9dba378f6c145927e1). It indexes tracked result folders and their artifacts, and extracts numeric Markdown tables from the top-level reports. Logs, scripts, plots, and nested/raw results link to their original files.

The Performance tab displays selected, manually normalized measurements. The archive includes historical results, simulations, quality tests, technical notes, and other workloads; those are not equivalent to throughput tests. Configured context is not necessarily the number of tokens tested. Prompt processing and decode throughput, ranges, medians, and monitoring observations retain their original measurement method. Differences in workload, hardware, engine version, sampling, and cache state prevent direct apples-to-apples comparison.

## Hardware Finder

- **Reference ranking:** weighted capacity deficits, context and storage gaps, GPU name, operating system and historical-engine penalty. The ranking is not a compatibility probability or speed prediction.
- **Starting context:** capped by the selected reference and reduced if calculated resource budgets require it. A reference-capped suggestion is not confirmation that a full context window fits.
- **Resident KV:** context × KV KiB/token × concurrent requests ÷ 1,048,576 gives GiB. Remaining tokens use the host-memory budget. Independent KV caches are assumed for the conservative multi-client memory scenario.
- **Memory:** fixed allocations, safety reserves, expert cache and conversation cache are subtracted before assigning KV. Fixed memory and per-token cost must come from the actual startup logs for the selected model. Calibration is optional; without it memory fit is unverified.
- **Disk:** GGUF plus pack/auxiliary files plus 15% headroom; temporary build files may require more.
- **Timing:** tokens divided by reference rates. This is illustrative arithmetic, not measured speed on the user's computer, and does not account for queueing or time to first token. Prefill and decode may represent different workloads.

### Calibration

Use the same selected model and KV format. Fixed GPU excludes expert cache, KV and the safety line. Fixed host includes model/expert allocations and runtime overhead, excluding KV, conversation cache and system reserve. Use peak measurements where possible.

The Flash-Next INT8 reference value of 14.13 KiB/token is derived from 3.09 GiB of pinned RAM / (262,144 − 32,768) KV cells in the [RTX 2080 Ti report](https://github.com/sangharshadhyeta/Strata-HotRod/blob/857ac585cea6174c5766bf9dba378f6c145927e1/bench/results/2026-10-02-community-rtx2080ti-11gb/README.md). Do not reuse this estimate for another architecture without checking its logs.

### Configuration fragments

Merge the generated fields into an existing model configuration, preserving required pack, GGUF, tokenizer, model-specific flags, MTP and expert profile. Replace placeholders. Fragments start with one parallel request regardless of the multi-client memory scenario. Increase concurrency only after measuring memory and correctness. No fragment is generated for references outside supported backend/capacity conditions.

Quality priority favors exact settings and avoids unverified approximations. Speed priority favors MTP where supported and automatic expert caching; the priority label supplies guidance, not an isolated speed or quality prediction. Follow the [Qwen4 run guide](https://github.com/sangharshadhyeta/Strata-HotRod/blob/857ac585cea6174c5766bf9dba378f6c145927e1/README.md#run-it) for model-specific setup and verify the current engine's supported settings.

## About these docs

This independently maintained community resource complements the [upstream repository](https://github.com/sangharshadhyeta/Strata-HotRod). Features and build steps may change across commits; the engine's own documentation and measured behavior are authoritative. Contributions with source commits or reproducible benchmarks are welcome. Use the repository to propose corrections or expand installation, configuration, API, LoRA, vision, memory, and troubleshooting guides.
