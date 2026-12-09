<script lang="ts">
export interface TimePickerProps {
  id: string
  label: string
  modelValue?: string | null
  min?: string | null
  max?: string | null
  step?: number
  hourCycle?: 12 | 24
  locale?: string
  helper?: string
  error?: string
  required?: boolean
  disabled?: boolean
}
</script>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
import Label from './Label.vue'
import Popover from '../overlay/Popover.vue'

const props = withDefaults(defineProps<TimePickerProps>(), {
  modelValue: null,
  min: null,
  max: null,
  step: 60,
  hourCycle: 24,
  locale: 'en-GB',
  required: false,
  disabled: false,
})

const emit = defineEmits<{ 'update:modelValue': [value: string | null] }>()
const open = ref(false)
const textValue = ref(props.modelValue ?? '')
const activeHour = ref(9)
const activeMinute = ref(0)
const hourList = ref<HTMLElement | null>(null)
const minuteList = ref<HTMLElement | null>(null)

function timeParts(value?: string | null) {
  const match = value?.match(/^(\d{2}):(\d{2})$/)
  if (!match) return null
  const hour = Number(match[1])
  const minute = Number(match[2])
  return hour < 24 && minute < 60 ? { hour, minute } : null
}

function formatTime(hour: number, minute: number) {
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`
}

function boundTime(value?: string | null) {
  const match = value?.match(/^(\d{2}:\d{2})/)
  return match && timeParts(match[1]) ? match[1] : null
}

const minuteStep = computed(() => Math.min(60, Math.max(1, Math.floor(props.step / 60) || 1)))
const minuteValues = computed(() => Array.from({ length: Math.ceil(60 / minuteStep.value) }, (_, index) => index * minuteStep.value).filter(value => value < 60))
const minimum = computed(() => boundTime(props.min))
const maximum = computed(() => boundTime(props.max))

function isAllowedTime(value: string) {
  return (!minimum.value || value >= minimum.value) && (!maximum.value || value <= maximum.value)
}

function allowedMinutes(hour: number) {
  return minuteValues.value.filter(minute => isAllowedTime(formatTime(hour, minute)))
}

const displayedHours = computed(() => {
  const hours = props.hourCycle === 12
    ? Array.from({ length: 12 }, (_, index) => (index + 1) % 12 + (activeHour.value >= 12 ? 12 : 0))
    : Array.from({ length: 24 }, (_, hour) => hour)
  return hours.filter(hour => allowedMinutes(hour).length > 0).map(hour => ({
    value: hour,
    label: props.hourCycle === 12 ? String(hour % 12 || 12) : String(hour).padStart(2, '0'),
  }))
})

const displayedMinutes = computed(() => allowedMinutes(activeHour.value))
const selectedTimeLabel = computed(() => {
  if (props.hourCycle === 24) return formatTime(activeHour.value, activeMinute.value)
  const date = new Date(2024, 0, 1, activeHour.value, activeMinute.value)
  return new Intl.DateTimeFormat(props.locale, { hour: 'numeric', minute: '2-digit', hourCycle: 'h12' }).format(date)
})
const meridiem = computed(() => activeHour.value >= 12 ? 'PM' : 'AM')

function emitTime(hour: number, minute: number) {
  const value = formatTime(hour, minute)
  if (!isAllowedTime(value)) return
  activeHour.value = hour
  activeMinute.value = minute
  textValue.value = value
  emit('update:modelValue', value)
}

function pickHour(hour: number) {
  const minutes = allowedMinutes(hour)
  if (!minutes.length) return
  const minute = minutes.includes(activeMinute.value) ? activeMinute.value : minutes[0]
  emitTime(hour, minute)
}

function pickMinute(minute: number) {
  emitTime(activeHour.value, minute)
}

function changeMeridiem(value: 'AM' | 'PM') {
  const hour12 = activeHour.value % 12
  const hour = hour12 + (value === 'PM' ? 12 : 0)
  const minutes = allowedMinutes(hour)
  if (minutes.length) pickHour(hour)
}

function commitText() {
  const match = textValue.value.trim().match(/^(\d{1,2}):(\d{2})$/)
  if (!match) {
    textValue.value = props.modelValue ?? ''
    return
  }
  const hour = Number(match[1])
  const minute = Number(match[2])
  if (hour < 24 && minute < 60 && minute % minuteStep.value === 0 && isAllowedTime(formatTime(hour, minute))) {
    emitTime(hour, minute)
  } else {
    textValue.value = props.modelValue ?? ''
  }
}

function onInput(event: Event) {
  textValue.value = (event.target as HTMLInputElement).value
}

function onInputKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    open.value = true
  } else if (event.key === 'Enter') {
    commitText()
    open.value = true
  }
}

function scrollToSelection() {
  nextTick(() => {
    hourList.value?.querySelector<HTMLElement>('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' })
    minuteList.value?.querySelector<HTMLElement>('[aria-pressed="true"]')?.scrollIntoView({ block: 'nearest' })
  })
}

watch(() => props.modelValue, value => {
  textValue.value = value ?? ''
  const parsed = timeParts(value)
  if (parsed) {
    activeHour.value = parsed.hour
    activeMinute.value = parsed.minute
  }
})

watch(open, value => {
  if (value) {
    const parsed = timeParts(textValue.value) ?? timeParts(props.modelValue)
    if (parsed) {
      activeHour.value = parsed.hour
      const choices = allowedMinutes(parsed.hour)
      activeMinute.value = choices.includes(parsed.minute) ? parsed.minute : choices[0] ?? 0
    } else {
      const defaultMinutes = allowedMinutes(activeHour.value)
      activeMinute.value = defaultMinutes[0] ?? 0
    }
    scrollToSelection()
  }
})

watch([activeHour, activeMinute], scrollToSelection)
</script>

<template>
  <div class="cw-time-picker">
    <Label :html-for="id" :id="`${id}-label`">{{ label }}</Label>
    <Popover
      v-model:open="open"
      :label="`${label} options`"
      :disabled="disabled"
      :fit-content="false"
      width="min(236px, calc(100vw - 24px))"
    >
      <template #trigger>
        <div class="cw-time-picker-control" :class="{ 'cw-time-picker-control--invalid': error }">
          <CrosswayaIcon.Clock3 :size="17" aria-hidden="true" />
          <input
            :id="id"
            type="text"
            inputmode="numeric"
            autocomplete="off"
            :value="textValue"
            placeholder="HH:MM"
            :required="required"
            :disabled="disabled"
            :aria-invalid="error ? 'true' : undefined"
            :aria-describedby="error ? `${id}-error` : helper ? `${id}-helper` : undefined"
            aria-haspopup="dialog"
            :aria-expanded="open"
            @click.stop
            @input="onInput"
            @blur="commitText"
            @keydown="onInputKeydown"
          />
          <button type="button" class="cw-time-picker-open" :disabled="disabled" :aria-label="`Open ${label} options`" :aria-expanded="open">
            <CrosswayaIcon.ChevronDown :size="17" aria-hidden="true" />
          </button>
        </div>
      </template>

      <div class="cw-time-picker-panel">
        <div class="cw-time-picker-panel-heading">
          <div><span>{{ selectedTimeLabel }}</span><small>Select a time</small></div>
          <CrosswayaIcon.Clock3 :size="18" aria-hidden="true" />
        </div>
        <div class="cw-time-picker-columns">
          <div class="cw-time-picker-column-wrap">
            <span class="cw-time-picker-column-label">Hour</span>
            <div ref="hourList" class="cw-time-picker-column" role="group" aria-label="Hour">
              <button
                v-for="hour in displayedHours"
                :key="hour.value"
                type="button"
                :aria-pressed="activeHour === hour.value"
                @click="pickHour(hour.value)"
              >{{ hour.label }}</button>
            </div>
          </div>
          <div class="cw-time-picker-column-wrap">
            <span class="cw-time-picker-column-label">Minute</span>
            <div ref="minuteList" class="cw-time-picker-column" role="group" aria-label="Minute">
              <button
                v-for="minute in displayedMinutes"
                :key="minute"
                type="button"
                :aria-pressed="activeMinute === minute"
                @click="pickMinute(minute)"
              >{{ String(minute).padStart(2, '0') }}</button>
            </div>
          </div>
          <div v-if="hourCycle === 12" class="cw-time-picker-meridiem" role="group" aria-label="AM or PM">
            <button type="button" :aria-pressed="meridiem === 'AM'" @click="changeMeridiem('AM')">AM</button>
            <button type="button" :aria-pressed="meridiem === 'PM'" @click="changeMeridiem('PM')">PM</button>
          </div>
        </div>
        <footer class="cw-time-picker-footer">
          <span>{{ minimum || maximum ? `Available ${minimum || '00:00'}–${maximum || '23:59'}` : minuteStep === 1 ? 'Every minute' : `Every ${minuteStep} min` }}</span>
          <button type="button" @click="open = false">Done</button>
        </footer>
      </div>
    </Popover>
    <p v-if="error" :id="`${id}-error`" class="cw-time-picker-message cw-time-picker-message--error">{{ error }}</p>
    <p v-else-if="helper" :id="`${id}-helper`" class="cw-time-picker-message">{{ helper }}</p>
  </div>
</template>

<style scoped>
.cw-time-picker{display:grid;align-content:start;gap:7px;min-width:0}
.cw-time-picker>label{font-size:13px;font-weight:600}
.cw-time-picker :deep(.cw-popover-trigger){display:flex;width:100%}
.cw-time-picker-control{display:flex;width:100%;min-height:42px;align-items:center;gap:9px;padding:0 9px 0 11px;border:1px solid var(--color-input-border);border-radius:10px;background:var(--surface);color:var(--muted);transition:border-color .16s ease,box-shadow .16s ease}
.cw-time-picker-control:focus-within,.cw-time-picker-control:has(.cw-time-picker-open[aria-expanded="true"]){border-color:var(--accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 14%,transparent)}
.cw-time-picker-control--invalid{border-color:var(--danger)}
.cw-time-picker-control--invalid:focus-within{box-shadow:0 0 0 3px color-mix(in srgb,var(--danger) 14%,transparent)}
.cw-time-picker-control>svg{flex:none;color:var(--accent)}
.cw-time-picker-control input{width:100%;min-width:0;min-height:40px;border:0;outline:0;background:transparent;color:var(--ink);font:inherit;font-variant-numeric:tabular-nums}
.cw-time-picker-control input::placeholder{color:var(--muted);opacity:.8}
.cw-time-picker-control input:disabled{opacity:.5;cursor:not-allowed}
.cw-time-picker-open{display:grid;width:30px;height:30px;flex:none;place-items:center;border:0;border-radius:8px;background:transparent;color:var(--muted);cursor:pointer}
.cw-time-picker-open:hover:not(:disabled){background:var(--accent-soft);color:var(--accent)}
.cw-time-picker-open:disabled{opacity:.45;cursor:not-allowed}
.cw-time-picker-panel{display:grid;gap:11px;padding:5px}
.cw-time-picker-panel-heading{display:flex;align-items:center;justify-content:space-between;padding:2px 3px 10px;border-bottom:1px solid var(--line)}
.cw-time-picker-panel-heading div{display:grid;gap:2px}
.cw-time-picker-panel-heading span{color:var(--ink);font-size:18px;font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:-.035em}
.cw-time-picker-panel-heading small{color:var(--muted);font-size:11px}
.cw-time-picker-panel-heading>svg{color:var(--accent)}
.cw-time-picker-columns{display:grid;grid-template-columns:minmax(64px,1fr) minmax(64px,1fr) auto;gap:5px}
.cw-time-picker-column-wrap{display:grid;gap:5px;min-width:0}
.cw-time-picker-column-label{padding:0 4px;color:var(--muted);font-size:10px;font-weight:650;letter-spacing:.04em;text-transform:uppercase}
.cw-time-picker-column{display:grid;max-height:180px;gap:3px;overflow:auto;padding:2px 3px;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--line) transparent}
.cw-time-picker-column button,.cw-time-picker-meridiem button{min-height:31px;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--ink);font:inherit;font-size:13px;font-variant-numeric:tabular-nums;cursor:pointer}
.cw-time-picker-column button:hover,.cw-time-picker-meridiem button:hover{background:var(--accent-soft);color:var(--accent)}
.cw-time-picker-column button[aria-pressed="true"],.cw-time-picker-meridiem button[aria-pressed="true"]{border-color:color-mix(in srgb,var(--accent) 28%,var(--line));background:var(--accent);color:var(--surface);font-weight:700}
.cw-time-picker-meridiem{display:grid;align-content:center;gap:5px;padding-top:16px}
.cw-time-picker-meridiem button{min-width:38px;padding:0 5px;font-size:11px;font-weight:650}
.cw-time-picker-footer{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:9px;border-top:1px solid var(--line)}
.cw-time-picker-footer span{color:var(--muted);font-size:10px}
.cw-time-picker-footer button{min-height:32px;padding:0 11px;border:1px solid var(--accent);border-radius:9px;background:var(--accent);color:var(--surface);font:inherit;font-size:12px;font-weight:650;cursor:pointer}
.cw-time-picker-message{margin:0;color:var(--muted);font-size:11px;line-height:1.45}
.cw-time-picker-message--error{color:var(--danger)}
</style>
