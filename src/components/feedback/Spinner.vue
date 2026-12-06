<script lang="ts">export interface SpinnerProps { size?: number; label?: string }</script>
<script setup lang="ts">withDefaults(defineProps<SpinnerProps>(), { size: 20, label: 'Loading' })</script>
<template><span class="cw-spinner" role="status" :aria-label="label" :style="{ width: `${size}px`, height: `${size}px` }" /></template>
<style scoped>.cw-spinner{display:inline-block;flex:none;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;color:var(--accent);animation:cw-spin .7s linear infinite}@keyframes cw-spin{to{transform:rotate(360deg)}}@media(prefers-reduced-motion:reduce){.cw-spinner{animation-duration:1.8s}}</style>
