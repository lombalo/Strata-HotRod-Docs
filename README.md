# Strata-HotRod-Docs
Community-maintained documentation for Strata-HotRod: guides, configuration, troubleshooting, and performance tuning.

## Refresh the benchmark archive

The archive is source-pinned, generated from the upstream repository rather than fetched at runtime.

```sh
git clone --depth 1 https://github.com/sangharshadhyeta/Strata-HotRod.git /tmp/strata-upstream
python scripts/generate-benchmarks.py /tmp/strata-upstream
npm ci
npm test
npm run docs:build
```

Review the resulting JSON diff before publishing. The archive indexes every tracked artifact in the main-branch `bench/results/` folders and extracts numeric Markdown tables from the top-level reports. Nested raw artifacts, logs, plots, and non-tabular results stay linked to their original source. Curated chart measurements and hardware reference profiles live separately in `docs/.vitepress/theme/hotrod-data.json`; update them only after verifying the original workload, units, engine version, hardware, and limits.
