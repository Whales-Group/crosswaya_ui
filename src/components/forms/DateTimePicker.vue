<script lang="ts">
import type { PopoverProps } from '../overlay/Popover.vue'

export interface DateTimePickerProps {
  id: string
  label: string
  modelValue?: string | null
  placeholder?: string
  min?: string | null
  max?: string | null
  minuteStep?: number
  locale?: string
  helper?: string
  error?: string
  required?: boolean
  disabled?: boolean
  placement?: PopoverProps['placement']
}
</script>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
import Calendar from './Calendar.vue'
import Label from './Label.vue'
import TimePicker from './TimePicker.vue'
import Popover from '../overlay/Popover.vue'

const props = withDefaults(defineProps<DateTimePickerProps>(), {
  modelValue: null,
  placeholder: 'Select date and time',
  min: null,
  max: null,
  minuteStep: 1,
  locale: 'en-GB',
  required: false,
  disabled: false,
  placement: 'bottom-start',
})

const emit = defineEmits<{ 'update:modelValue': [value: string | null] }>()
const open = ref(false)
const draftDate = ref('')
const draftTime = ref('')

function splitDateTime(value?: string | null) {
  const match = value?.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/)
  if (!match) return { date: '', time: '' }
  const [year, month, day] = match[1].split('-').map(Number)
  const parsed = new Date(year, month - 1, day)
  if (parsed.getFullYear() !== year || parsed.getMonth() !== month - 1 || parsed.getDate() !== day) return { date: '', time: '' }
  return { date: match[1], time: match[2] }
}

function resetDraft() {
  const value = splitDateTime(props.modelValue)
  draftDate.value = value.date
  draftTime.value = value.time
}

watch(open, value => { if (value) resetDraft() })
watch(() => props.modelValue, () => { if (open.value) resetDraft() })

const dateMin = computed(() => props.min?.slice(0, 10) ?? null)
const dateMax = computed(() => props.max?.slice(0, 10) ?? null)
const timeMin = computed(() => draftDate.value && draftDate.value === dateMin.value ? props.min?.slice(11, 16) ?? null : null)
const timeMax = computed(() => draftDate.value && draftDate.value === dateMax.value ? props.max?.slice(11, 16) ?? null : null)

const canApply = computed(() => {
  if (!draftDate.value || !draftTime.value) return false
  const value = `${draftDate.value}T${draftTime.value}`
  return (!props.min || value >= props.min.slice(0, 16))
    && (!props.max || value <= props.max.slice(0, 16))
})

const selectedLabel = computed(() => {
  const value = splitDateTime(props.modelValue)
  if (!value.date || !value.time) return ''
  const [year, month, day] = value.date.split('-').map(Number)
  const [hour, minute] = value.time.split(':').map(Number)
  return new Intl.DateTimeFormat(props.locale, { dateStyle: 'medium', timeStyle: 'short' })
    .format(new Date(year, month - 1, day, hour, minute))
})

const draftLabel = computed(() => {
  if (!draftDate.value) return 'Choose a date and time'
  const [year, month, day] = draftDate.value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  const formattedDate = date.toLocaleDateString(props.locale, { dateStyle: 'medium' })
  if (!draftTime.value) return `${formattedDate} · Choose a time`
  const [hour, minute] = draftTime.value.split(':').map(Number)
  return new Intl.DateTimeFormat(props.locale, { dateStyle: 'medium', timeStyle: 'short' })
    .format(new Date(year, month - 1, day, hour, minute))
})

function apply() {
  if (!canApply.value) return
  emit('update:modelValue', `${draftDate.value}T${draftTime.value}`)
  open.value = false
}

function clear() {
  draftDate.value = ''
  draftTime.value = ''
  emit('update:modelValue', null)
}
</script>

<template>
  <div class="cw-date-time-picker">
    <Label :html-for="id" :id="`${id}-label`">{{ label }}</Label>
    <Popover
      v-model:open="open"
      :label="label"
      :placement="placement"
      :disabled="disabled"
      :fit-content="false"
      width="min(368px, calc(100vw - 24px))"
    >
      <template #trigger>
        <button
          :id="id"
          type="button"
          class="cw-date-time-trigger"
          :class="{ 'cw-date-time-trigger--invalid': error }"
          :disabled="disabled"
          :aria-labelledby="`${id}-label ${id}-value`"
          :aria-expanded="open"
          :aria-invalid="error ? 'true' : undefined"
          :aria-required="required || undefined"
          :aria-describedby="error ? `${id}-error` : helper ? `${id}-helper` : undefined"
          aria-haspopup="dialog"
        >
          <CrosswayaIcon.CalendarClock :size="18" aria-hidden="true" />
          <span :id="`${id}-value`" :class="{ 'cw-date-time-placeholder': !selectedLabel }">{{ selectedLabel || placeholder }}</span>
          <CrosswayaIcon.ChevronDown :size="17" aria-hidden="true" />
        </button>
      </template>

      <div class="cw-date-time-panel">
        <Calendar
          :model-value="draftDate || null"
          :min="dateMin"
          :max="dateMax"
          :locale="locale"
          :disabled="disabled"
          @update:model-value="draftDate = typeof $event === 'string' ? $event : ''"
        />

        <div class="cw-date-time-controls">
          <TimePicker
            :id="`${id}-time`"
          :model-value="draftTime || null"
            label="Time"
            :min="timeMin"
            :max="timeMax"
            :step="minuteStep * 60"
            :disabled="disabled || !draftDate"
            helper="Uses your device’s local time."
            @update:model-value="draftTime = $event ?? ''"
          />
          <div class="cw-date-time-summary" aria-live="polite">
            <CrosswayaIcon.CalendarCheck :size="17" />
            <span>{{ draftLabel }}</span>
          </div>
        </div>

        <footer class="cw-date-time-footer">
          <button v-if="modelValue || draftDate || draftTime" type="button" class="cw-date-time-clear" @click="clear">Clear</button>
          <button type="button" class="cw-date-time-apply" :disabled="!canApply || disabled" @click="apply">Done</button>
        </footer>
      </div>
    </Popover>
    <p v-if="error" :id="`${id}-error`" class="cw-date-time-message cw-date-time-message--error">{{ error }}</p>
    <p v-else-if="helper" :id="`${id}-helper`" class="cw-date-time-message">{{ helper }}</p>
  </div>
</template>

<style scoped>
.cw-date-time-picker{display:grid;align-content:start;gap:7px;min-width:0}
.cw-date-time-picker>label{font-size:14px;font-weight:600}
.cw-date-time-picker :deep(.cw-popover-trigger){display:flex;width:100%}
.cw-date-time-trigger{display:flex;width:100%;min-width:0;min-height:44px;align-items:center;gap:10px;padding:0 12px;border:1px solid var(--color-input-border);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;text-align:left;cursor:pointer;transition:border-color .16s ease,box-shadow .16s ease}
.cw-date-time-trigger>span{min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cw-date-time-trigger>svg:first-child{flex:none;color:var(--accent)}
.cw-date-time-trigger>svg:last-child{flex:none;color:var(--muted)}
.cw-date-time-trigger:hover:not(:disabled),.cw-date-time-trigger[aria-expanded="true"]{border-color:var(--accent)}
.cw-date-time-trigger:focus-visible{outline:3px solid color-mix(in srgb,var(--accent) 24%,transparent);outline-offset:2px}
.cw-date-time-trigger--invalid{border-color:var(--danger)}
.cw-date-time-trigger:disabled{opacity:.55;cursor:not-allowed}
.cw-date-time-placeholder{color:var(--muted)}
.cw-date-time-panel{display:grid;gap:12px;padding:6px}
.cw-date-time-controls{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:end;gap:12px;padding-top:12px;border-top:1px solid var(--line)}
.cw-date-time-summary{display:flex;min-height:42px;align-items:center;gap:8px;color:var(--muted);font-size:11px;line-height:1.4}
.cw-date-time-summary svg{flex:none;color:var(--accent)}
.cw-date-time-footer{display:flex;justify-content:flex-end;gap:8px;padding-top:10px;border-top:1px solid var(--line)}
.cw-date-time-footer button{min-height:36px;padding:0 13px;border:1px solid var(--line);border-radius:10px;background:var(--surface);color:var(--ink);font:inherit;font-size:12px;font-weight:600;cursor:pointer}
.cw-date-time-footer .cw-date-time-clear{margin-right:auto;border-color:transparent;background:transparent;color:var(--muted)}
.cw-date-time-footer .cw-date-time-apply{border-color:var(--accent);background:var(--accent);color:var(--surface)}
.cw-date-time-footer button:disabled{opacity:.45;cursor:not-allowed}
.cw-date-time-message{margin:0;color:var(--muted);font-size:12px}
.cw-date-time-message--error{color:var(--danger)}
@media(max-width:380px){.cw-date-time-controls{grid-template-columns:1fr}.cw-date-time-summary{min-height:24px}}
</style>
