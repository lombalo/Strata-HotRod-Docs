<script setup lang="ts">
defineProps<{ name: string }>()
</script>

<template>
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
    <g v-if="name === 'chip'">
      <rect x="5" y="5" width="14" height="14" rx="3"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/>
    </g>
    <g v-else-if="name === 'book'">
      <path d="M4 5h6a3 3 0 0 1 3 3v12a4 4 0 0 0-3-1H4z"/><path d="M13 8a3 3 0 0 1 3-3h4v14h-4a4 4 0 0 0-3 1"/><path d="M7 9h3m-3 4h3m6-4h1"/>
    </g>
    <g v-else-if="name === 'layers'">
      <path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>
    </g>
    <g v-else-if="name === 'sliders'">
      <path d="M4 7h6m4 0h6M4 17h10m4 0h2"/><circle cx="12" cy="7" r="2"/><circle cx="16" cy="17" r="2"/>
    </g>
    <g v-else-if="name === 'gauge'">
      <path d="M5 19a10 10 0 1 1 14 0M12 12l5-5M5 12h1m6-7v1m6 6h1"/><circle cx="12" cy="12" r="1.8"/>
    </g>
    <g v-else-if="name === 'git'">
      <circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M6 7v10M18 7c0 7-12 3-12 10"/>
    </g>
    <g v-else-if="name === 'terminal'">
      <rect x="3" y="4" width="18" height="16" rx="3"/><path d="m7 9 4 3-4 3m6 0h4"/>
    </g>
    <g v-else-if="name === 'external'">
      <path d="M13 5h6v6m0-6-9 9"/><path d="M10 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4"/>
    </g>
    <g v-else-if="name === 'arrow'"><path d="M4 12h15m-6-6 6 6-6 6"/></g>
    <g v-else><circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/></g>
  </svg>
</template>
