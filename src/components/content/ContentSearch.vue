<script lang="ts">
export interface ContentSearchProps {
  id?: string
  label?: string
  modelValue?: string
  placeholder?: string
  disabled?: boolean
  clearable?: boolean
}
</script>

<script setup lang="ts">
import { computed, useId } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'

const props = withDefaults(defineProps<ContentSearchProps>(), {
  label: 'Search',
  modelValue: '',
  placeholder: 'Search…',
  disabled: false,
  clearable: true,
})
const emit = defineEmits<{
  'update:modelValue': [value: string]
  submit: [value: string]
  clear: []
}>()
const generatedId = `cw-content-search-${useId()}`
const inputId = computed(() => props.id || generatedId)

function onInput(event: Event) {
  emit('update:modelValue', (event.target as HTMLInputElement).value)
}

function clear() {
  emit('update:modelValue', '')
  emit('clear')
}
</script>

<template>
  <form class="cw-content-search" role="search" @submit.prevent="emit('submit', modelValue)">
    <label class="cw-content-search__label" :for="inputId">{{ label }}</label>
    <CrosswayaIcon.Search :size="18" aria-hidden="true" />
    <input
      :id="inputId"
      :value="modelValue"
      :placeholder="placeholder"
      :aria-label="label"
      :disabled="disabled"
      type="search"
      @input="onInput"
    />
    <button
      v-if="clearable && modelValue"
      class="cw-content-search__clear"
      type="button"
      :aria-label="`Clear ${label.toLowerCase()}`"
      @click="clear"
    >
      <CrosswayaIcon.X :size="16" />
    </button>
  </form>
</template>

<style scoped>
.cw-content-search{display:flex;width:100%;min-width:0;min-height:44px;align-items:center;gap:10px;padding:0 13px;border:1px solid var(--line);border-radius:12px;background:var(--canvas);color:var(--muted);transition:border-color .16s,box-shadow .16s}
.cw-content-search:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 14%,transparent)}
.cw-content-search__label{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;clip-path:inset(50%)}
.cw-content-search input{width:100%;min-width:0;border:0;outline:0;background:transparent;color:var(--ink);font:inherit;font-size:14px}
.cw-content-search input::placeholder{color:var(--muted);opacity:.85}
.cw-content-search input:disabled{cursor:not-allowed;opacity:.6}
.cw-content-search__clear{display:grid;width:28px;height:28px;flex:none;place-items:center;border:0;border-radius:8px;background:transparent;color:var(--muted);cursor:pointer}
.cw-content-search__clear:hover{background:var(--subtle);color:var(--ink)}
</style>
