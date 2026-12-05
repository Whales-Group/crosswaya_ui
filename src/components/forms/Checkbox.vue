<script lang="ts">export interface CheckboxProps { id: string; label: string; modelValue?: boolean; description?: string; disabled?: boolean; error?: string }</script>
<script setup lang="ts">
withDefaults(defineProps<CheckboxProps>(), { modelValue: false })
defineEmits<{ 'update:modelValue': [value: boolean] }>()
</script>
<template>
  <div class="cw-choice"><label :for="id"><input :id="id" type="checkbox" :checked="modelValue" :disabled="disabled" :aria-invalid="error ? 'true' : undefined" :aria-describedby="error ? `${id}-error` : description ? `${id}-description` : undefined" @change="$emit('update:modelValue', ($event.target as HTMLInputElement).checked)" /><span class="cw-choice-content"><strong>{{ label }}</strong><small v-if="description" :id="`${id}-description`">{{ description }}</small></span></label><p v-if="error" :id="`${id}-error`" class="cw-error">{{ error }}</p></div>
</template>
<style scoped>.cw-choice label{display:flex;align-items:flex-start;gap:12px;cursor:pointer}.cw-choice input{width:20px;height:20px;flex:none;margin:2px 0 0;accent-color:var(--accent);cursor:pointer}.cw-choice input:disabled{opacity:.5;cursor:not-allowed}.cw-choice-content{display:grid;gap:2px}.cw-choice-content strong{font-size:14px;font-weight:600}.cw-choice-content small{color:var(--muted);font-size:12px}.cw-error{margin:6px 0 0;color:var(--danger);font-size:12px}</style>
