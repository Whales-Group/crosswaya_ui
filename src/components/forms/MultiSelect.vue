<script lang="ts">import type { SelectOption } from './Select.vue'; export interface MultiSelectProps { id: string; label: string; options: SelectOption[]; modelValue?: string[]; placeholder?: string; helper?: string; disabled?: boolean; maxSelected?: number }</script>
<script setup lang="ts">
import { computed, ref } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
import Label from './Label.vue'
import Popover from '../overlay/Popover.vue'
const props = withDefaults(defineProps<MultiSelectProps>(), { modelValue: () => [], placeholder: 'Select options' })
const emit = defineEmits<{ 'update:modelValue': [value: string[]] }>()
const open = ref(false)
const selectedLabels = computed(() => props.options.filter(item => props.modelValue.includes(item.value)).map(item => item.label))
function toggle(value: string) {
  const current = props.modelValue
  if (current.includes(value)) emit('update:modelValue', current.filter(item => item !== value))
  else if (props.maxSelected == null || current.length < props.maxSelected) emit('update:modelValue', [...current, value])
}
</script>
<template>
  <div class="cw-multi-select"><Label :html-for="id">{{ label }}</Label><Popover v-model:open="open" :disabled="disabled" :label="label" width="min(360px,calc(100vw - 16px))"><template #trigger><button :id="id" type="button" class="cw-multi-trigger" :disabled="disabled" :aria-expanded="open" aria-haspopup="listbox"><span :class="{ 'cw-placeholder': !selectedLabels.length }">{{ selectedLabels.length ? selectedLabels.join(', ') : placeholder }}</span><CrosswayaIcon.ChevronDown :size="18" /></button></template><div role="listbox" aria-multiselectable="true" :aria-label="label" class="cw-multi-options"><button v-for="option in options" :key="option.value" type="button" role="option" :aria-selected="modelValue.includes(option.value)" :disabled="option.disabled || (!modelValue.includes(option.value) && maxSelected != null && modelValue.length >= maxSelected)" @click="toggle(option.value)"><CrosswayaIcon.SquareCheckBig v-if="modelValue.includes(option.value)" :size="18" /><CrosswayaIcon.Square v-else :size="18" /><span>{{ option.label }}</span></button></div></Popover><p v-if="helper" class="cw-helper">{{ helper }}</p></div>
</template>
<style scoped>.cw-multi-select{display:grid;align-content:start;gap:8px}.cw-multi-select :deep(.cw-popover-trigger){display:flex;width:100%}.cw-multi-trigger{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:44px;padding:0 14px;border:1px solid var(--color-input-border);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;text-align:left;cursor:pointer}.cw-multi-trigger:hover,.cw-multi-trigger[aria-expanded="true"]{border-color:var(--accent)}.cw-multi-trigger>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cw-placeholder,.cw-helper{color:var(--muted)}.cw-helper{margin:0;font-size:12px}.cw-multi-options{max-height:280px;overflow:auto}.cw-multi-options button{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:8px;border:0;border-radius:10px;background:transparent;color:var(--ink);font:inherit;text-align:left;cursor:pointer}.cw-multi-options button:hover,.cw-multi-options button:focus-visible{background:var(--accent-soft)}.cw-multi-options button[aria-selected="true"]{color:var(--accent)}.cw-multi-options button:disabled{opacity:.45;cursor:not-allowed}</style>
