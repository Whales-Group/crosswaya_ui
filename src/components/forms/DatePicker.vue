<script lang="ts">
import type { PopoverProps } from '../overlay/Popover.vue'
import type { CalendarRangeValue, CalendarSelectionMode, CalendarValue } from './Calendar.vue'

export interface DatePickerProps {
  id: string
  label: string
  modelValue?: CalendarValue
  selectionMode?: CalendarSelectionMode
  placeholder?: string
  min?: string | null
  max?: string | null
  disabledDates?: readonly string[]
  locale?: string
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  showOutsideDays?: boolean
  showWeekNumbers?: boolean
  helper?: string
  error?: string
  required?: boolean
  disabled?: boolean
  placement?: PopoverProps['placement']
}

export type { CalendarRangeValue, CalendarSelectionMode, CalendarValue }
</script>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
import Calendar from './Calendar.vue'
import Label from './Label.vue'
import Popover from '../overlay/Popover.vue'

const props = withDefaults(defineProps<DatePickerProps>(), {
  modelValue: null,
  selectionMode: 'single',
  placeholder: 'Select a date',
  min: null,
  max: null,
  disabledDates: () => [],
  locale: 'en-GB',
  weekStartsOn: 1,
  showOutsideDays: true,
  showWeekNumbers: false,
  required: false,
  disabled: false,
  placement: 'bottom-start',
})

const emit = defineEmits<{ 'update:modelValue': [value: CalendarValue] }>()
const open = ref(false)
const draftValue = ref<CalendarValue>(props.modelValue ?? null)

function formatDate(value: string | null | undefined) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return ''
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return ''
  return date.toLocaleDateString(props.locale, { dateStyle: 'medium' })
}

function rangeValue(value: CalendarValue): CalendarRangeValue {
  return Array.isArray(value) ? [value[0] ?? null, value[1] ?? null] : [null, null]
}

const selectedLabel = computed(() => {
  if (props.selectionMode === 'range') {
    const [start, end] = rangeValue(props.modelValue ?? null)
    if (!start) return ''
    return end ? `${formatDate(start)} – ${formatDate(end)}` : `${formatDate(start)} – Select end date`
  }
  if (props.selectionMode === 'multiple') {
    const values = Array.isArray(props.modelValue) ? props.modelValue : []
    if (!values.length) return ''
    if (values.length === 1) return formatDate(values[0])
    return `${values.length} dates selected`
  }
  return typeof props.modelValue === 'string' ? formatDate(props.modelValue) : ''
})

const draftCanApply = computed(() => {
  if (props.selectionMode === 'range') {
    const [start, end] = rangeValue(draftValue.value)
    return Boolean(start && end)
  }
  if (props.selectionMode === 'multiple') return Array.isArray(draftValue.value) && draftValue.value.length > 0
  return typeof draftValue.value === 'string' && Boolean(draftValue.value)
})

const calendarLabel = computed(() => {
  if (props.selectionMode === 'range') return 'Choose a date range'
  if (props.selectionMode === 'multiple') return 'Choose dates'
  return 'Choose a date'
})

watch(open, value => { if (value) draftValue.value = props.modelValue ?? null })
watch(() => props.modelValue, value => { if (open.value) draftValue.value = value ?? null }, { deep: true })

function apply() {
  if (!draftCanApply.value) return
  emit('update:modelValue', draftValue.value)
  open.value = false
}

function clear() {
  draftValue.value = null
  emit('update:modelValue', null)
}
</script>

<template>
  <div class="cw-date-picker">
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
          class="cw-date-picker-trigger"
          :class="{ 'cw-date-picker-trigger--invalid': error }"
          :disabled="disabled"
          :aria-labelledby="`${id}-label ${id}-value`"
          :aria-expanded="open"
          :aria-invalid="error ? 'true' : undefined"
          :aria-required="required || undefined"
          :aria-describedby="error ? `${id}-error` : helper ? `${id}-helper` : undefined"
          aria-haspopup="dialog"
        >
          <CrosswayaIcon.CalendarDays :size="18" aria-hidden="true" />
          <span :id="`${id}-value`" :class="{ 'cw-date-picker-placeholder': !selectedLabel }">{{ selectedLabel || placeholder }}</span>
          <CrosswayaIcon.ChevronDown :size="17" aria-hidden="true" />
        </button>
      </template>

      <div class="cw-date-picker-panel">
        <Calendar
          :model-value="draftValue"
          :selection-mode="selectionMode"
          :min="min"
          :max="max"
          :disabled-dates="disabledDates"
          :locale="locale"
          :week-starts-on="weekStartsOn"
          :show-outside-days="showOutsideDays"
          :show-week-numbers="showWeekNumbers"
          :disabled="disabled"
          :label="calendarLabel"
          @update:model-value="draftValue = $event"
        />
        <footer class="cw-date-picker-footer">
          <button v-if="modelValue || draftValue" type="button" class="cw-date-picker-clear" @click="clear">Clear</button>
          <button type="button" class="cw-date-picker-apply" :disabled="!draftCanApply || disabled" @click="apply">Done</button>
        </footer>
      </div>
    </Popover>
    <p v-if="error" :id="`${id}-error`" class="cw-date-picker-message cw-date-picker-message--error">{{ error }}</p>
    <p v-else-if="helper" :id="`${id}-helper`" class="cw-date-picker-message">{{ helper }}</p>
  </div>
</template>

<style scoped>
.cw-date-picker{display:grid;align-content:start;gap:7px;min-width:0}
.cw-date-picker>label{font-size:14px;font-weight:600}
.cw-date-picker :deep(.cw-popover-trigger){display:flex;width:100%}
.cw-date-picker-trigger{display:flex;width:100%;min-width:0;min-height:44px;align-items:center;gap:10px;padding:0 12px;border:1px solid var(--color-input-border);border-radius:12px;background:var(--surface);color:var(--ink);font:inherit;text-align:left;cursor:pointer;transition:border-color .16s ease,box-shadow .16s ease}
.cw-date-picker-trigger>span{min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.cw-date-picker-trigger>svg:first-child{flex:none;color:var(--accent)}
.cw-date-picker-trigger>svg:last-child{flex:none;color:var(--muted)}
.cw-date-picker-trigger:hover:not(:disabled),.cw-date-picker-trigger[aria-expanded="true"]{border-color:var(--accent)}
.cw-date-picker-trigger:focus-visible{outline:3px solid color-mix(in srgb,var(--accent) 24%,transparent);outline-offset:2px}
.cw-date-picker-trigger--invalid{border-color:var(--danger)}
.cw-date-picker-trigger:disabled{opacity:.55;cursor:not-allowed}
.cw-date-picker-placeholder{color:var(--muted)}
.cw-date-picker-panel{display:grid;gap:11px;padding:5px}
.cw-date-picker-footer{display:flex;justify-content:flex-end;gap:8px;padding-top:9px;border-top:1px solid var(--line)}
.cw-date-picker-footer button{min-height:34px;padding:0 12px;border:1px solid var(--line);border-radius:9px;background:var(--surface);color:var(--ink);font:inherit;font-size:12px;font-weight:600;cursor:pointer}
.cw-date-picker-footer .cw-date-picker-clear{margin-right:auto;border-color:transparent;background:transparent;color:var(--muted)}
.cw-date-picker-footer .cw-date-picker-apply{border-color:var(--accent);background:var(--accent);color:var(--surface)}
.cw-date-picker-footer button:disabled{opacity:.45;cursor:not-allowed}
.cw-date-picker-message{margin:0;color:var(--muted);font-size:12px}
.cw-date-picker-message--error{color:var(--danger)}
</style>
