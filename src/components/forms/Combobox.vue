<script lang="ts">import type { SelectOption } from './Select.vue'; export interface ComboboxProps { id: string; label: string; options: SelectOption[]; modelValue?: string | null; placeholder?: string; disabled?: boolean; helper?: string; error?: string }</script>
<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
import { useOverlayEngine, useFloatingPosition } from '../../composables/overlayEngine'
import Label from './Label.vue'
const props = withDefaults(defineProps<ComboboxProps>(), { modelValue: null, placeholder: 'Search options' })
const emit = defineEmits<{ 'update:modelValue': [value: string | null] }>()
const open = ref(false)
const query = ref('')
const active = ref(0)
const input = ref<HTMLInputElement | null>(null)
const { trigger, panel } = useOverlayEngine(open, { onClose: () => { open.value = false }, initialFocus: 'none' })
const { style } = useFloatingPosition(open, trigger, panel, computed(() => 'bottom-start'))
const visible = computed(() => props.options.filter(option => option.label.toLowerCase().includes(query.value.trim().toLowerCase())))
watch(() => props.modelValue, value => { if (!open.value) query.value = props.options.find(option => option.value === value)?.label ?? '' }, { immediate: true })
function choose(option: SelectOption) { if (option.disabled) return; emit('update:modelValue', option.value); query.value = option.label; open.value = false }
function onInput(event: Event) { query.value = (event.target as HTMLInputElement).value; active.value = 0; open.value = true; if (!query.value) emit('update:modelValue', null) }
function onKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); open.value = true; active.value = Math.max(0, Math.min(visible.value.length - 1, active.value + (event.key === 'ArrowDown' ? 1 : -1))); nextTick(() => input.value?.focus()) }
  else if (event.key === 'Enter' && open.value && visible.value[active.value]) { event.preventDefault(); choose(visible.value[active.value]!) }
}
function onBlur() { if (!props.options.some(option => option.label === query.value)) query.value = props.options.find(option => option.value === props.modelValue)?.label ?? '' }
</script>
<template>
  <div class="cw-combobox"><Label :html-for="id">{{ label }}</Label><div ref="trigger" class="cw-combobox-trigger" :class="{ 'cw-combobox-error': error }"><CrosswayaIcon.Search :size="18" /><input :id="id" ref="input" role="combobox" :value="query" :disabled="disabled" :placeholder="placeholder" aria-autocomplete="list" :aria-expanded="open" :aria-controls="`${id}-listbox`" :aria-invalid="error ? 'true' : undefined" @focus="open = true" @input="onInput" @keydown="onKeydown" @blur="onBlur" /><button v-if="modelValue && !disabled" type="button" :aria-label="`Clear ${label}`" @click="emit('update:modelValue', null); query = ''; open = false"><CrosswayaIcon.X :size="16" /></button></div><p v-if="error" class="cw-error">{{ error }}</p><p v-else-if="helper" class="cw-helper">{{ helper }}</p></div>
  <Teleport to="body"><div v-if="open && !disabled" :id="`${id}-listbox`" ref="panel" class="cw-combobox-panel" :style="style" role="listbox" :aria-label="label"><button v-for="(option, index) in visible" :key="option.value" type="button" role="option" :aria-selected="modelValue === option.value" :disabled="option.disabled" :class="{ 'cw-combobox-active': active === index }" @mouseenter="active = index" @click="choose(option)">{{ option.label }}</button><p v-if="!visible.length" role="status">No matching options.</p></div></Teleport>
</template>
<style scoped>.cw-combobox{display:grid;align-content:start;gap:8px}.cw-combobox-trigger{display:flex;align-items:center;gap:8px;box-sizing:border-box;height:44px;padding:0 12px;border:1px solid var(--color-input-border);border-radius:12px;background:var(--surface);color:var(--muted);transition:border-color .16s ease,box-shadow .16s ease}.cw-combobox-trigger:hover,.cw-combobox-trigger:focus-within{border-color:var(--accent)}.cw-combobox-trigger:focus-within{box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 14%,transparent)}.cw-combobox-error{border-color:var(--danger)}.cw-combobox-error:focus-within{box-shadow:0 0 0 3px color-mix(in srgb,var(--danger) 14%,transparent)}.cw-combobox-trigger input{flex:1;min-width:0;height:100%;padding:0;border:0;outline:0;background:transparent;color:var(--ink);font:inherit}.cw-combobox-trigger button{border:0;background:transparent;cursor:pointer}.cw-combobox-panel{width:min(360px,calc(100vw - 16px));max-height:280px;overflow:auto;padding:8px;border:1px solid var(--line);border-radius:14px;background:var(--surface);box-shadow:0 16px 48px #24242626}.cw-combobox-panel button{display:block;width:100%;min-height:44px;padding:8px 12px;border:0;border-radius:10px;background:transparent;color:var(--ink);font:inherit;text-align:left;cursor:pointer}.cw-combobox-panel button:hover,.cw-combobox-panel button.cw-combobox-active{background:var(--accent-soft)}.cw-combobox-panel button:disabled{opacity:.45;cursor:not-allowed}.cw-combobox-panel p{margin:10px;color:var(--muted);font-size:13px}.cw-error,.cw-helper{margin:0;font-size:12px}.cw-error{color:var(--danger)}.cw-helper{color:var(--muted)}</style>
