<script lang="ts">export interface SliderProps { id: string; label: string; modelValue?: number; min?: number; max?: number; step?: number; disabled?: boolean; showValue?: boolean }</script>
<script setup lang="ts">
withDefaults(defineProps<SliderProps>(), { modelValue: 0, min: 0, max: 100, step: 1, showValue: true })
defineEmits<{ 'update:modelValue': [value: number] }>()
</script>
<template>
  <div class="cw-slider"><div class="cw-slider-head"><label :for="id">{{ label }}</label><output v-if="showValue" :for="id">{{ modelValue }}</output></div><input :id="id" type="range" :value="modelValue" :min="min" :max="max" :step="step" :disabled="disabled" @input="$emit('update:modelValue', Number(($event.target as HTMLInputElement).value))" /></div>
</template>
<style scoped>.cw-slider{display:grid;align-content:start;gap:12px}.cw-slider-head{display:flex;justify-content:space-between;gap:12px;font-size:14px}.cw-slider-head label{font-weight:600}.cw-slider-head output{color:var(--muted);font-variant-numeric:tabular-nums}.cw-slider input{width:100%;height:24px;accent-color:var(--accent);cursor:pointer}.cw-slider input:disabled{opacity:.5;cursor:not-allowed}</style>
