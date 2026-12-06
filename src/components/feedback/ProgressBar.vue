<script lang="ts">export interface ProgressBarProps { value?: number | null; max?: number; label: string; showValue?: boolean }</script>
<script setup lang="ts">
import { computed } from 'vue'
const props = withDefaults(defineProps<ProgressBarProps>(), { value: null, max: 100 })
const percent = computed(() => props.value == null ? null : Math.max(0, Math.min(100, props.value / (props.max || 1) * 100)))
</script>
<template><div class="cw-progress"><div class="cw-progress-head"><span>{{ label }}</span><span v-if="showValue && percent != null">{{ Math.round(percent) }}%</span></div><div class="cw-progress-track" role="progressbar" :aria-label="label" :aria-valuenow="value ?? undefined" :aria-valuemin="value == null ? undefined : 0" :aria-valuemax="value == null ? undefined : max"><div class="cw-progress-fill" :class="{ 'cw-progress-indeterminate': percent == null }" :style="percent == null ? undefined : { width: `${percent}%` }" /></div></div></template>
<style scoped>.cw-progress{display:grid;gap:8px}.cw-progress-head{display:flex;justify-content:space-between;gap:8px;font-size:13px;font-weight:600}.cw-progress-track{height:8px;overflow:hidden;border-radius:999px;background:var(--subtle)}.cw-progress-fill{height:100%;border-radius:inherit;background:var(--accent);transition:width .2s}.cw-progress-indeterminate{width:35%;animation:cw-progress-move 1.2s ease-in-out infinite}@keyframes cw-progress-move{to{transform:translateX(290%)}}@media(prefers-reduced-motion:reduce){.cw-progress-indeterminate{animation:none;width:50%}}</style>
