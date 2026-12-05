<script lang="ts">
export interface SegmentedOption { id: string; label: string; disabled?: boolean }
export interface SegmentedControlProps { options: SegmentedOption[]; modelValue: string; label: string }
</script>
<script setup lang="ts">
import { ref } from 'vue'
const props = defineProps<SegmentedControlProps>()
const emit = defineEmits<{ 'update:modelValue': [id: string] }>()
const buttons = ref<HTMLButtonElement[]>([])
function select(index: number, focus = false) {
  const option = props.options[index]
  if (!option || option.disabled) return
  emit('update:modelValue', option.id)
  if (focus) requestAnimationFrame(() => buttons.value[index]?.focus({ preventScroll: true }))
}
function onKeydown(event: KeyboardEvent, index: number) {
  let next = index
  if (event.key === 'ArrowRight') next = (index + 1) % props.options.length
  else if (event.key === 'ArrowLeft') next = (index - 1 + props.options.length) % props.options.length
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = props.options.length - 1
  else return
  event.preventDefault()
  select(next, true)
}
</script>
<template>
  <div class="cw-segmented" role="radiogroup" :aria-label="label" :style="{ '--cw-segment-count': options.length, '--cw-segment-index': Math.max(0, options.findIndex(option => option.id === modelValue)) }">
    <span class="cw-segmented-indicator" aria-hidden="true" />
    <button v-for="(option, index) in options" :key="option.id" :ref="el => { if (el) buttons[index] = el as HTMLButtonElement }" type="button" role="radio" :aria-checked="modelValue === option.id" :tabindex="modelValue === option.id ? 0 : -1" :disabled="option.disabled" @click="select(index)" @keydown="onKeydown($event,index)">{{ option.label }}</button>
  </div>
</template>
<style scoped>
.cw-segmented{position:relative;isolation:isolate;display:flex;align-items:center;gap:4px;width:100%;min-height:48px;padding:4px;border-radius:999px;background:var(--subtle)}
.cw-segmented-indicator{position:absolute;z-index:-1;top:4px;bottom:4px;left:4px;width:calc((100% - 8px - (4px * (var(--cw-segment-count) - 1))) / var(--cw-segment-count));border-radius:999px;background:var(--surface);box-shadow:0 1px 4px #24242614;transform:translateX(calc(var(--cw-segment-index) * (100% + 4px)));transition:transform .24s cubic-bezier(.2,.8,.2,1)}
.cw-segmented button{position:relative;z-index:1;flex:1;min-width:0;min-height:40px;padding:0 16px;border:0;border-radius:999px;background:transparent;color:var(--muted);font:inherit;font-size:14px;font-weight:500;white-space:nowrap;cursor:pointer;transition:color .18s ease,font-weight .18s ease}
.cw-segmented button[aria-checked="true"]{color:var(--ink);font-weight:600}
.cw-segmented button:hover:not(:disabled){color:var(--ink)}.cw-segmented button[aria-checked="true"]{background:var(--surface);color:var(--ink);font-weight:600;box-shadow:0 1px 4px #24242614}.cw-segmented button:focus-visible{outline:2px solid var(--accent);outline-offset:1px}.cw-segmented button:disabled{opacity:.45;cursor:not-allowed}
@media(max-width:600px){.cw-segmented{min-height:44px}.cw-segmented button{min-height:36px;padding-inline:12px;font-size:13px}}@media(prefers-reduced-motion:reduce){.cw-segmented-indicator,.cw-segmented button{transition:none}}
</style>
