<script lang="ts">export interface LabelProps { htmlFor: string; required?: boolean; optional?: boolean; hint?: string }</script>
<script setup lang="ts">defineProps<LabelProps>()</script>
<template>
  <label :for="htmlFor" class="cw-label" @click.prevent>
    <span><slot /></span>
    <span v-if="required" class="cw-label-required" aria-hidden="true">*</span>
    <span v-else-if="optional" class="cw-label-optional">Optional</span>
    <span v-if="hint" class="cw-label-hint">{{ hint }}</span>
  </label>
</template>
<style scoped>.cw-label{display:inline-flex;align-items:center;gap:4px;flex-wrap:wrap;color:var(--ink);font-size:14px;font-weight:600}.cw-label-required{color:var(--danger)}.cw-label-optional,.cw-label-hint{margin-left:4px;color:var(--muted);font-size:12px;font-weight:400}</style>
