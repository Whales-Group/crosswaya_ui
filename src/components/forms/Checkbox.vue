<script lang="ts">export interface CheckboxProps { id: string; label: string; modelValue?: boolean; description?: string; disabled?: boolean; error?: string }</script>
<script setup lang="ts">
withDefaults(defineProps<CheckboxProps>(), { modelValue: false })
defineEmits<{ 'update:modelValue': [value: boolean] }>()
</script>
<template>
  <div class="cw-choice"><label :for="id"><input :id="id" type="checkbox" :checked="modelValue" :disabled="disabled" :aria-invalid="error ? 'true' : undefined" :aria-describedby="error ? `${id}-error` : description ? `${id}-description` : undefined" @change="$emit('update:modelValue', ($event.target as HTMLInputElement).checked)" /><span class="cw-choice-box" aria-hidden="true" /><span class="cw-choice-content"><strong>{{ label }}</strong><small v-if="description" :id="`${id}-description`">{{ description }}</small></span></label><p v-if="error" :id="`${id}-error`" class="cw-error">{{ error }}</p></div>
</template>
<style scoped>
.cw-choice label{display:flex;align-items:flex-start;gap:12px;position:relative;cursor:pointer}.cw-choice input{position:absolute;left:0;top:0;width:20px;height:20px;margin:0;opacity:0;cursor:pointer}.cw-choice-box{position:relative;display:block;box-sizing:border-box;flex:none;width:20px;height:20px;margin-top:2px;border:1.5px solid var(--color-input-border);border-radius:6px;background:var(--surface);transition:background .16s,border-color .16s,box-shadow .16s}.cw-choice input:checked+.cw-choice-box{border-color:var(--accent);background:var(--accent)}.cw-choice input:checked+.cw-choice-box::after{content:'';position:absolute;left:6px;top:6px;width:6px;height:6px;border-radius:2px;background:white}.cw-choice input:focus-visible+.cw-choice-box{outline:3px solid var(--accent);outline-offset:3px}.cw-choice input:disabled+.cw-choice-box{opacity:.5;cursor:not-allowed}.cw-choice input[aria-invalid="true"]+.cw-choice-box{border-color:var(--danger)}.cw-choice-content{display:grid;gap:2px}.cw-choice-content strong{font-size:14px;font-weight:600}.cw-choice-content small{color:var(--muted);font-size:12px}.cw-error{margin:6px 0 0;color:var(--danger);font-size:12px}
</style>
