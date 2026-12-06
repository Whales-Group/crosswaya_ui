<script lang="ts">
export interface OtpFieldProps { id: string; label: string; modelValue?: string; length?: number; disabled?: boolean; error?: string }
</script>
<script setup lang="ts">
import { computed, ref } from 'vue'
import Label from './Label.vue'
const props = withDefaults(defineProps<OtpFieldProps>(), { modelValue: '', length: 6 })
const emit = defineEmits<{ 'update:modelValue': [value: string]; complete: [value: string] }>()
const boxes = ref<HTMLInputElement[]>([])
const value = computed(() => props.modelValue.replace(/\D/g, '').slice(0, props.length))
const digits = computed(() => Array.from({ length: props.length }, (_, index) => value.value[index] ?? ''))
function focus(index: number) { boxes.value[Math.max(0, Math.min(index, props.length - 1))]?.focus({ preventScroll: true }) }
function update(next: string, focusIndex?: number) {
  const normalized = next.replace(/\D/g, '').slice(0, props.length)
  emit('update:modelValue', normalized)
  if (normalized.length === props.length) emit('complete', normalized)
  if (focusIndex != null) requestAnimationFrame(() => focus(focusIndex))
}
function onInput(event: Event, index: number) {
  const input = event.target as HTMLInputElement
  const entered = input.value.replace(/\D/g, '')
  if (!entered) {
    const next = value.value.slice(0, index) + value.value.slice(index + 1)
    update(next)
    return
  }
  const prefix = value.value.slice(0, index)
  const suffix = value.value.slice(index + entered.length)
  const next = (prefix + entered + suffix).slice(0, props.length)
  update(next, Math.min(index + entered.length, props.length - 1))
}
function onFocus(index: number) {
  const firstEmpty = value.value.length
  if (index > firstEmpty && firstEmpty < props.length) focus(firstEmpty)
}
function onPaste(event: ClipboardEvent, index: number) {
  const pasted = event.clipboardData?.getData('text').replace(/\D/g, '')
  if (!pasted) return
  event.preventDefault()
  const next = (value.value.slice(0, index) + pasted + value.value.slice(index + pasted.length)).slice(0, props.length)
  update(next, Math.min(index + pasted.length, props.length - 1))
}
function onKeydown(event: KeyboardEvent, index: number) {
  if (event.key === 'ArrowLeft') { event.preventDefault(); focus(index - 1) }
  else if (event.key === 'ArrowRight') { event.preventDefault(); focus(index + 1) }
  else if (event.key === 'Backspace' && !digits.value[index] && index > 0) {
    event.preventDefault()
    update(value.value.slice(0, index - 1) + value.value.slice(index), index - 1)
  }
}
</script>
<template>
  <div class="cw-otp">
    <Label :html-for="`${id}-0`">{{ label }}</Label>
    <div role="group" :aria-label="label" class="cw-otp-boxes">
      <input v-for="(_, index) in length" :id="`${id}-${index}`" :key="index" :ref="el => { if (el) boxes[index] = el as HTMLInputElement }" :value="digits[index]" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="one-time-code" :disabled="disabled" :aria-label="`Digit ${index + 1} of ${length}`" :aria-invalid="error ? 'true' : undefined" @focus="onFocus(index)" @input="onInput($event,index)" @paste="onPaste($event,index)" @keydown="onKeydown($event,index)" />
    </div>
    <p v-if="error" role="alert">{{ error }}</p>
  </div>
</template>
<style scoped>
.cw-otp{display:grid;align-content:start;gap:8px}.cw-otp-boxes{display:flex;gap:8px}.cw-otp input{width:44px;height:52px;min-width:0;border:1px solid var(--color-input-border);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;font-size:22px;text-align:center;transition:border-color .16s,box-shadow .16s}.cw-otp input:hover,.cw-otp input:focus{border-color:var(--accent)}.cw-otp input:focus{box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 14%,transparent);outline:none}.cw-otp input[aria-invalid="true"]{border-color:var(--danger)}.cw-otp input[aria-invalid="true"]:focus{box-shadow:0 0 0 3px color-mix(in srgb,var(--danger) 14%,transparent)}.cw-otp p{margin:0;color:var(--danger);font-size:12px}@media(max-width:400px){.cw-otp-boxes{gap:clamp(4px,2vw,8px)}.cw-otp input{flex:1;width:auto;height:48px;max-width:52px}}
</style>
