<script lang="ts">import type { SelectOption } from './Select.vue'; export interface MultiSelectProps { id: string; label: string; options: SelectOption[]; modelValue?: string[]; placeholder?: string; helper?: string; disabled?: boolean; maxSelected?: number; searchable?: boolean; searchPlaceholder?: string }</script>
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
import Label from './Label.vue'
import Popover from '../overlay/Popover.vue'
const props = withDefaults(defineProps<MultiSelectProps>(), { modelValue: () => [], placeholder: 'Select options' })
const emit = defineEmits<{ 'update:modelValue': [value: string[]] }>()
const open = ref(false)
const query = ref('')
const visibleOptions = computed(() => {
  const search = query.value.trim().toLowerCase()
  return !props.searchable || !search ? props.options : props.options.filter(option =>
    option.label.toLowerCase().includes(search) || option.value.toLowerCase().includes(search))
})
watch(open, value => { if (!value) query.value = '' })
const selectedLabels = computed(() => props.options.filter(item => props.modelValue.includes(item.value)).map(item => item.label))
function toggle(value: string) {
  const current = props.modelValue
  if (current.includes(value)) emit('update:modelValue', current.filter(item => item !== value))
  else if (props.maxSelected == null || current.length < props.maxSelected) emit('update:modelValue', [...current, value])
}
</script>
<template>
  <div class="cw-multi-select"><Label :html-for="id">{{ label }}</Label><Popover v-model:open="open" :disabled="disabled" :label="label"><template #trigger><button :id="id" type="button" class="cw-multi-trigger" :disabled="disabled" :aria-expanded="open" aria-haspopup="listbox"><span :class="{ 'cw-placeholder': !selectedLabels.length }">{{ selectedLabels.length ? selectedLabels.join(', ') : placeholder }}</span><CrosswayaIcon.ChevronDown :size="18" /></button></template><div class="cw-multi-menu"><input v-if="searchable" v-model="query" type="search" class="cw-multi-search" :aria-label="`Search ${label}`" :placeholder="searchPlaceholder || 'Search options'" /><div role="listbox" aria-multiselectable="true" :aria-label="label" class="cw-multi-options"><p v-if="!visibleOptions.length" class="cw-multi-empty">No options found</p><button v-for="option in visibleOptions" :key="option.value" type="button" role="option" :aria-selected="modelValue.includes(option.value)" :disabled="option.disabled || (!modelValue.includes(option.value) && maxSelected != null && modelValue.length >= maxSelected)" @click="toggle(option.value)"><CrosswayaIcon.SquareCheckBig v-if="modelValue.includes(option.value)" :size="18" /><CrosswayaIcon.Square v-else :size="18" /><span>{{ option.label }}</span></button></div></div></Popover><p v-if="helper" class="cw-helper">{{ helper }}</p></div>
</template>
<style scoped>.cw-multi-select{display:grid;align-content:start;gap:8px}.cw-multi-select :deep(.cw-popover-trigger){display:flex;width:100%}.cw-multi-trigger{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:44px;padding:0 14px;border:1px solid var(--color-input-border);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;text-align:left;cursor:pointer}.cw-multi-trigger:hover,.cw-multi-trigger[aria-expanded="true"]{border-color:var(--accent)}.cw-multi-trigger>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cw-placeholder,.cw-helper{color:var(--muted)}.cw-helper{margin:0;font-size:12px}.cw-multi-menu{display:grid;gap:6px}.cw-multi-search{box-sizing:border-box;width:100%;min-height:40px;padding:0 12px;border:1px solid var(--color-input-border);border-radius:10px;background:var(--surface);color:var(--ink);font:inherit}.cw-multi-search:focus{outline:2px solid var(--accent);outline-offset:1px}.cw-multi-empty{margin:10px;color:var(--muted);font-size:13px}.cw-multi-options{max-height:280px;overflow:auto}.cw-multi-options button{display:flex;align-items:center;gap:10px;width:100%;min-height:44px;padding:8px;border:0;border-radius:10px;background:transparent;color:var(--ink);font:inherit;text-align:left;cursor:pointer}.cw-multi-options button:hover,.cw-multi-options button:focus-visible{background:var(--accent-soft)}.cw-multi-options button[aria-selected="true"]{color:var(--accent)}.cw-multi-options button:disabled{opacity:.45;cursor:not-allowed}</style>
