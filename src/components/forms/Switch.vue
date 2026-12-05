<script lang="ts">export interface SwitchProps { id: string; label: string; modelValue?: boolean; description?: string; disabled?: boolean }</script>
<script setup lang="ts">
withDefaults(defineProps<SwitchProps>(), { modelValue: false })
defineEmits<{ 'update:modelValue': [value: boolean] }>()
</script>
<template>
  <label class="cw-switch" :for="id"><span class="cw-switch-copy"><strong>{{ label }}</strong><small v-if="description">{{ description }}</small></span><input :id="id" type="checkbox" role="switch" :checked="modelValue" :disabled="disabled" @change="$emit('update:modelValue', ($event.target as HTMLInputElement).checked)" /><span class="cw-switch-track" aria-hidden="true"><span /></span></label>
</template>
<style scoped>.cw-switch{display:flex;align-items:center;justify-content:space-between;gap:16px;cursor:pointer}.cw-switch-copy{display:grid;gap:2px}.cw-switch-copy strong{font-size:14px;font-weight:600}.cw-switch-copy small{color:var(--muted);font-size:12px}.cw-switch input{position:absolute;opacity:0;width:1px;height:1px}.cw-switch-track{display:flex;align-items:center;flex:none;width:44px;height:26px;padding:3px;border-radius:999px;background:var(--color-input-border);transition:background .16s}.cw-switch-track span{width:20px;height:20px;border-radius:50%;background:white;box-shadow:0 1px 3px #0003;transition:transform .16s}.cw-switch input:checked+.cw-switch-track{background:var(--accent)}.cw-switch input:checked+.cw-switch-track span{transform:translateX(18px)}.cw-switch input:focus-visible+.cw-switch-track{outline:3px solid var(--accent);outline-offset:3px}.cw-switch input:disabled+.cw-switch-track{opacity:.5;cursor:not-allowed}</style>
