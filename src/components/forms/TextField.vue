<script lang="ts">
import type { CrosswayaIconName } from '../../icons/CrosswayaIcon'
export interface TextFieldProps { id: string; label: string; modelValue?: string; type?: 'text' | 'email' | 'tel' | 'url'; placeholder?: string; helper?: string; error?: string; disabled?: boolean; required?: boolean; autocomplete?: string; leadingIcon?: CrosswayaIconName; clearable?: boolean; maxLength?: number; showCharacterCount?: boolean }
</script>
<script setup lang="ts">
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
import Label from './Label.vue'
withDefaults(defineProps<TextFieldProps>(), { modelValue: '', type: 'text', showCharacterCount: false })
defineEmits<{ 'update:modelValue': [value: string] }>()
</script>
<template>
  <div class="cw-field">
    <Label :html-for="id" :required="required">{{ label }}</Label>
    <div class="cw-input-wrap" :class="{ 'cw-input-wrap--error': error, 'cw-input-wrap--disabled': disabled }">
      <component :is="CrosswayaIcon[leadingIcon]" v-if="leadingIcon" :size="18" aria-hidden="true" />
      <input :id="id" :value="modelValue" :type="type" :placeholder="placeholder" :disabled="disabled" :required="required" :autocomplete="autocomplete" :maxlength="maxLength" :aria-invalid="error ? 'true' : undefined" :aria-describedby="error ? `${id}-error` : helper ? `${id}-helper` : undefined" @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)" />
      <button v-if="clearable && modelValue && !disabled" type="button" class="cw-clear" :aria-label="`Clear ${label}`" @click="$emit('update:modelValue', '')"><CrosswayaIcon.X :size="16" /></button>
      <slot name="trailing" />
    </div>
    <div v-if="(showCharacterCount && maxLength !== undefined) || helper || error" class="cw-field-bottom">
      <p v-if="error" :id="`${id}-error`" class="cw-error">{{ error }}</p>
      <p v-else-if="helper" :id="`${id}-helper`">{{ helper }}</p>
      <span v-if="showCharacterCount && maxLength !== undefined" class="cw-count">{{ modelValue.length }}/{{ maxLength }}</span>
    </div>
  </div>
</template>
<style scoped>
.cw-field{display:grid;align-content:start;gap:8px}.cw-field label{font-size:14px;font-weight:600}.cw-input-wrap{display:flex;align-items:center;gap:8px;min-height:44px;padding:0 12px;border:1px solid var(--color-input-border);border-radius:12px;background:var(--surface);color:var(--muted);transition:border-color .16s ease,box-shadow .16s ease}.cw-input-wrap:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 14%,transparent)}.cw-input-wrap:hover:not(.cw-input-wrap--disabled){border-color:var(--accent)}.cw-input-wrap--error{border-color:var(--danger)}.cw-input-wrap--error:focus-within{box-shadow:0 0 0 3px color-mix(in srgb,var(--danger) 14%,transparent)}.cw-input-wrap--disabled{background:var(--subtle);opacity:.65}.cw-input-wrap input{flex:1;min-width:0;min-height:42px;border:0;outline:0;background:transparent;color:var(--ink);font:inherit;font-size:16px}.cw-input-wrap input::placeholder{color:var(--muted)}.cw-clear{display:grid;place-items:center;width:28px;height:28px;border:0;border-radius:50%;background:transparent;color:var(--muted);cursor:pointer}.cw-clear:hover{background:var(--subtle)}.cw-field-bottom{display:flex;justify-content:space-between;gap:8px;color:var(--muted);font-size:12px}.cw-field-bottom p{margin:0}.cw-field-bottom .cw-error{color:var(--danger)}.cw-count{margin-left:auto}
</style>
