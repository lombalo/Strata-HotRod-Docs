---
title: Hardware Model Finder
aside: false
---
# Hardware Model Finder

Find documented model and quantization combinations based on your available hardware and target context.

<script setup>
import HardwarePlanner from '../.vitepress/theme/HardwarePlanner.vue'
</script>

<HardwarePlanner />

## How recommendations work

The finder compares your input with documented reference configurations. A capacity match is not a guarantee of compatibility or speed: GPU architecture, software versions, memory settings, actual context use and storage performance all matter. The planner ranks observed reference configurations, caps initial context against their evidence, and calculates KV memory from user-supplied startup measurements. It does not extrapolate throughput across GPUs or treat an allocated context as a tested window.

All calculations run locally in your browser. The catalog is community-maintained and intentionally excludes unverified model support.

### Calculation model

- **Reference ranking:** weighted capacity deficits, context and storage gaps, GPU name, operating system and historical-engine penalty. This score is not a predicted speed or compatibility probability.
- **Resident KV:** context × KV KiB/token × concurrent requests ÷ 1,048,576 = GiB. The planner caps the resident token window by available VRAM; remaining tokens use the host-memory budget.
- **Memory:** subtract fixed allocations, system safety reserves, target expert cache and conversation cache before assigning KV. Fixed memory and per-token cost must come from the selected model's actual startup logs. The Flash-Next INT8 example does not automatically apply to Qwen4.
- **Disk:** model files + pack/auxiliary files + 15% planning headroom; temporary files can need more.
- **Timing:** fresh prompt tokens ÷ reference prompt rate, output tokens ÷ reference decode rate. The result is an illustrative duration at the measured rates, not a benchmark of the user's device.

A reference-capped, uncalibrated suggestion deliberately does not claim a memory fit. The planner uses one request for generated config fragments; concurrent workload scenarios are for memory budgeting only.
