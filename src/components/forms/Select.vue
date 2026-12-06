<script lang="ts">
export interface SelectOption { value: string; label: string; disabled?: boolean; description?: string }
export interface SelectProps {
  id: string
  label: string
  options: SelectOption[]
  modelValue?: string | null
  placeholder?: string
  helper?: string
  error?: string
  disabled?: boolean
  searchable?: boolean
}
</script>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
import Popover from '../overlay/Popover.vue'
import Label from './Label.vue'

const props = withDefaults(defineProps<SelectProps>(), { modelValue: null, placeholder: 'Select an option' })
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
const open = ref(false)
const query = ref('')
const activeIndex = ref(0)
const optionButtons = ref<HTMLButtonElement[]>([])
const selected = computed(() => props.options.find(item => item.value === props.modelValue))
const visible = computed(() => props.options.filter(item => !props.searchable || item.label.toLowerCase().includes(query.value.trim().toLowerCase())))

watch(open, value => { if (value) { query.value = ''; activeIndex.value = Math.max(0, visible.value.findIndex(item => item.value === props.modelValue)) } })

function focusOption(index: number) {
  const count = visible.value.length
  if (!count) return
  let next = (index + count) % count
  for (let attempts = 0; attempts < count && visible.value[next]?.disabled; attempts++) next = (next + 1) % count
  activeIndex.value = next
  nextTick(() => optionButtons.value[next]?.focus({ preventScroll: true }))
}
function onTriggerKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    open.value = true
    nextTick(() => focusOption(event.key === 'ArrowDown' ? activeIndex.value : activeIndex.value - 1))
  }
}
function onOptionsKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault()
    focusOption(activeIndex.value + (event.key === 'ArrowDown' ? 1 : -1))
  } else if (event.key === 'Home' || event.key === 'End') {
    event.preventDefault()
    focusOption(event.key === 'Home' ? 0 : visible.value.length - 1)
  }
}
function choose(option: SelectOption) {
  if (option.disabled) return
  emit('update:modelValue', option.value)
  open.value = false
}
</script>

<template>
  <div class="cw-field">
    <Label :html-for="id" :id="`${id}-label`">{{ label }}</Label>
    <Popover v-model:open="open" :disabled="disabled" :label="label" width="min(360px, calc(100vw - 16px))">
      <template #trigger>
        <button :id="id" type="button" class="cw-select-trigger" :disabled="disabled" :aria-invalid="error ? 'true' : undefined" :aria-labelledby="`${id}-label ${id}`" :aria-expanded="open" aria-haspopup="listbox" :aria-describedby="error ? `${id}-error` : helper ? `${id}-helper` : undefined" @keydown="onTriggerKeydown">
          <span :class="{ 'cw-placeholder': !selected }">{{ selected?.label ?? placeholder }}</span>
          <CrosswayaIcon.ChevronDown :size="18" />
        </button>
      </template>
      <input v-if="searchable" v-model="query" class="cw-select-search" type="search" :aria-label="`Search ${label}`" placeholder="Search options" />
      <div role="listbox" :aria-labelledby="`${id}-label`" class="cw-select-options" @keydown="onOptionsKeydown">
        <button v-for="(option, index) in visible" :key="option.value" :ref="el => { if (el) optionButtons[index] = el as HTMLButtonElement }" type="button" role="option" :aria-selected="modelValue === option.value" :disabled="option.disabled" class="cw-select-option" @click="choose(option)" @focus="activeIndex = index">
          <span><span>{{ option.label }}</span><small v-if="option.description">{{ option.description }}</small></span>
          <CrosswayaIcon.Check v-if="modelValue === option.value" :size="18" />
        </button>
        <p v-if="!visible.length" class="cw-select-empty" role="status">No matching options.</p>
      </div>
    </Popover>
    <p v-if="error" :id="`${id}-error`" class="cw-field-error">{{ error }}</p>
    <p v-else-if="helper" :id="`${id}-helper`" class="cw-field-helper">{{ helper }}</p>
  </div>
</template>

<style scoped>
.cw-field{display:grid;align-content:start;gap:8px}.cw-field label{font-size:14px;font-weight:600}.cw-field :deep(.cw-popover-trigger){display:flex;width:100%}.cw-field-error,.cw-field-helper{margin:0;font-size:12px}.cw-field-error{color:var(--danger)}.cw-field-helper{color:var(--muted)}
.cw-select-trigger{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:44px;padding:0 14px;border:1px solid var(--color-input-border);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;text-align:left;cursor:pointer;transition:border-color .16s ease,box-shadow .16s ease}.cw-select-trigger:hover:not(:disabled),.cw-select-trigger[aria-expanded="true"],.cw-select-trigger:focus-visible{border-color:var(--accent)}.cw-select-trigger:focus-visible{outline:none;box-shadow:0 0 0 2px color-mix(in srgb,var(--accent) 22%,transparent)}.cw-select-trigger[aria-invalid="true"]{border-color:var(--danger)}.cw-select-trigger[aria-invalid="true"]:focus-visible{box-shadow:0 0 0 2px color-mix(in srgb,var(--danger) 18%,transparent)}.cw-select-trigger:disabled{opacity:.5;cursor:not-allowed}.cw-placeholder{color:var(--muted)}
.cw-select-search{width:100%;min-height:40px;padding:0 12px;border:1px solid var(--color-input-border);border-radius:10px;outline:none}.cw-select-search:focus{border-color:var(--accent)}.cw-select-options{max-height:280px;overflow:auto;padding-top:4px}.cw-select-option{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:44px;padding:8px 10px;border:0;border-radius:10px;background:transparent;color:var(--ink);font:inherit;text-align:left;cursor:pointer}.cw-select-option:hover,.cw-select-option:focus-visible{background:var(--accent-soft);outline:none}.cw-select-option[aria-selected="true"]{color:var(--accent);font-weight:600}.cw-select-option:disabled{opacity:.45;cursor:not-allowed}.cw-select-option small{display:block;margin-top:2px;color:var(--muted);font-size:12px;font-weight:400}.cw-select-empty{margin:12px;color:var(--muted);font-size:13px}
</style>
