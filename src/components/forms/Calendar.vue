<script lang="ts">
export type CalendarSelectionMode = 'single' | 'range' | 'multiple'
export type CalendarRangeValue = [string | null, string | null]
export type CalendarValue = string | readonly string[] | CalendarRangeValue | null

export interface CalendarProps {
  modelValue?: CalendarValue
  selectionMode?: CalendarSelectionMode
  min?: string | null
  max?: string | null
  disabledDates?: readonly string[]
  locale?: string
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  label?: string
  disabled?: boolean
  showOutsideDays?: boolean
  showWeekNumbers?: boolean
}
</script>

<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'

const props = withDefaults(defineProps<CalendarProps>(), {
  modelValue: null,
  selectionMode: 'single',
  min: null,
  max: null,
  disabledDates: () => [],
  locale: 'en-GB',
  weekStartsOn: 1,
  label: 'Choose a date',
  disabled: false,
  showOutsideDays: true,
  showWeekNumbers: false,
})

const emit = defineEmits<{ 'update:modelValue': [value: CalendarValue] }>()
type CalendarView = 'days' | 'months' | 'years'

function dateKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function parseDate(value?: string | null) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null
}

function monthStart(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

function weekNumber(date: Date) {
  const weekStart = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const offset = (weekStart.getDay() - props.weekStartsOn + 7) % 7
  weekStart.setDate(weekStart.getDate() - offset)
  const weekYearDate = new Date(weekStart)
  weekYearDate.setDate(weekStart.getDate() + 3)
  const weekYear = weekYearDate.getFullYear()
  const januaryFirst = new Date(weekYear, 0, 1)
  const firstWeekStart = new Date(weekYear, 0, 1 - ((januaryFirst.getDay() - props.weekStartsOn + 7) % 7))
  return Math.floor((weekStart.getTime() - firstWeekStart.getTime()) / 604_800_000) + 1
}

function valuesFromModel() {
  const value = props.modelValue
  if (props.selectionMode === 'single') return typeof value === 'string' ? [value] : []
  if (props.selectionMode === 'range') {
    if (Array.isArray(value)) return [value[0] ?? '', value[1] ?? ''].filter(Boolean) as string[]
    return typeof value === 'string' ? [value] : []
  }
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : []
}

const today = new Date()
const initialDate = computed(() => valuesFromModel().map(parseDate).find(Boolean) ?? today)
const selectedDates = computed(() => new Set(valuesFromModel()))
const rangeValues = computed(() => {
  if (props.selectionMode !== 'range') return [null, null] as const
  if (Array.isArray(props.modelValue)) return [props.modelValue[0] ?? null, props.modelValue[1] ?? null] as const
  return [typeof props.modelValue === 'string' ? props.modelValue : null, null] as const
})
const draftRangeStart = ref<string | null>(null)
const hoveredDate = ref<string | null>(null)
const focusedDate = ref(dateKey(initialDate.value))
const visibleMonth = ref(monthStart(initialDate.value))
const view = ref<CalendarView>('days')
const dayButtons = new Map<string, HTMLButtonElement>()

watch(() => props.modelValue, () => {
  const date = valuesFromModel().map(parseDate).find(Boolean)
  if (date && props.selectionMode !== 'multiple') {
    focusedDate.value = dateKey(date)
    visibleMonth.value = monthStart(date)
  }
  if (props.selectionMode !== 'range' || rangeValues.value[1]) draftRangeStart.value = null
}, { deep: true })

watch(() => props.selectionMode, () => { draftRangeStart.value = null })

const monthLabel = computed(() => visibleMonth.value.toLocaleDateString(props.locale, {
  month: 'long',
  year: 'numeric',
}))
const monthName = computed(() => visibleMonth.value.toLocaleDateString(props.locale, { month: 'long' }))
const yearNumber = computed(() => visibleMonth.value.getFullYear())
const decadeStart = computed(() => Math.floor(yearNumber.value / 10) * 10)
const decadeYears = computed(() => Array.from({ length: 12 }, (_, index) => decadeStart.value - 1 + index))

const weekdays = computed(() => Array.from({ length: 7 }, (_, index) => {
  const weekday = (props.weekStartsOn + index) % 7
  return new Date(2024, 0, 7 + weekday).toLocaleDateString(props.locale, { weekday: 'short' })
}))

function isDisabledDate(date: Date) {
  const key = dateKey(date)
  return Boolean(props.disabled)
    || Boolean(props.min && key < props.min)
    || Boolean(props.max && key > props.max)
    || props.disabledDates.includes(key)
}

function isDisabledMonth(year: number, month: number) {
  const first = dateKey(new Date(year, month, 1))
  const last = dateKey(new Date(year, month + 1, 0))
  return Boolean(props.min && last < props.min) || Boolean(props.max && first > props.max)
}

function isDisabledYear(year: number) {
  return Boolean(props.min && `${year}-12-31` < props.min)
    || Boolean(props.max && `${year}-01-01` > props.max)
}

const months = computed(() => Array.from({ length: 12 }, (_, month) => ({
  month,
  label: new Date(yearNumber.value, month, 1).toLocaleDateString(props.locale, { month: 'short' }),
  disabled: isDisabledMonth(yearNumber.value, month),
  selected: visibleMonth.value.getMonth() === month,
})))

const weeks = computed(() => {
  const year = visibleMonth.value.getFullYear()
  const month = visibleMonth.value.getMonth()
  const firstDay = new Date(year, month, 1)
  const offset = (firstDay.getDay() - props.weekStartsOn + 7) % 7
  const dayCount = new Date(year, month + 1, 0).getDate()
  const count = Math.ceil((offset + dayCount) / 7) * 7
  const days = Array.from({ length: count }, (_, index) => {
    const date = new Date(year, month, index - offset + 1)
    const key = dateKey(date)
    return {
      date,
      key,
      inMonth: date.getMonth() === month,
      today: key === dateKey(today),
      disabled: isDisabledDate(date),
    }
  })
  return Array.from({ length: count / 7 }, (_, index) => days.slice(index * 7, (index + 1) * 7))
})

function periodForOffset(offset: number) {
  if (view.value === 'days') return new Date(yearNumber.value, visibleMonth.value.getMonth() + offset, 1)
  if (view.value === 'months') return new Date(yearNumber.value + offset, 0, 1)
  return new Date(decadeStart.value + offset * 10, 0, 1)
}

const canGoPrevious = computed(() => {
  if (!props.min) return true
  const start = periodForOffset(-1)
  const end = view.value === 'days'
    ? new Date(start.getFullYear(), start.getMonth() + 1, 0)
    : view.value === 'months'
      ? new Date(start.getFullYear(), 11, 31)
        : new Date(start.getFullYear() + 10, 11, 31)
  return dateKey(end) >= props.min
})

const canGoNext = computed(() => {
  if (!props.max) return true
  if (view.value === 'years') {
    const nextGridStart = new Date(periodForOffset(1).getFullYear() - 1, 0, 1)
    return dateKey(nextGridStart) <= props.max
  }
  return dateKey(periodForOffset(1)) <= props.max
})

function firstEnabledDate(year: number, month: number, preferredDay = 1, direction = 1) {
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const start = Math.min(preferredDay, daysInMonth)
  for (let offset = 0; offset < daysInMonth; offset++) {
    const day = direction > 0
      ? ((start - 1 + offset) % daysInMonth) + 1
      : ((start - 1 - offset + daysInMonth * 2) % daysInMonth) + 1
    const date = new Date(year, month, day)
    if (!isDisabledDate(date)) return date
  }
  return new Date(year, month, start)
}

function focusDate(date: Date, direction = 1) {
  let target = date
  for (let attempts = 0; attempts < 366 && isDisabledDate(target); attempts++) {
    target = new Date(target.getFullYear(), target.getMonth(), target.getDate() + direction)
  }
  if (isDisabledDate(target)) return
  focusedDate.value = dateKey(target)
  if (target.getMonth() !== visibleMonth.value.getMonth() || target.getFullYear() !== visibleMonth.value.getFullYear()) {
    visibleMonth.value = monthStart(target)
  }
  nextTick(() => dayButtons.get(focusedDate.value)?.focus({ preventScroll: true }))
}

function setDayButton(key: string, element: unknown) {
  if (element instanceof HTMLButtonElement) dayButtons.set(key, element)
  else dayButtons.delete(key)
}

function selectDate(date: Date) {
  if (isDisabledDate(date)) return
  const key = dateKey(date)
  focusedDate.value = key
  visibleMonth.value = monthStart(date)

  if (props.selectionMode === 'range') {
    const [start, end] = rangeValues.value
    const activeStart = draftRangeStart.value ?? start
    if (!activeStart || end) {
      draftRangeStart.value = key
      emit('update:modelValue', [key, null])
    } else {
      const [rangeStart, rangeEnd] = key < activeStart ? [key, activeStart] : [activeStart, key]
      draftRangeStart.value = null
      emit('update:modelValue', [rangeStart, rangeEnd])
    }
  } else if (props.selectionMode === 'multiple') {
    const next = new Set(selectedDates.value)
    if (next.has(key)) next.delete(key)
    else next.add(key)
    emit('update:modelValue', [...next].sort())
  } else {
    emit('update:modelValue', key)
  }
}

function setViewMonth(month: number) {
  if (isDisabledMonth(yearNumber.value, month)) return
  visibleMonth.value = new Date(yearNumber.value, month, 1)
  view.value = 'days'
}

function setViewYear(year: number) {
  if (isDisabledYear(year)) return
  visibleMonth.value = new Date(year, visibleMonth.value.getMonth(), 1)
  view.value = 'months'
}

function movePeriod(offset: number) {
  if (view.value === 'days') {
    const nextMonth = new Date(yearNumber.value, visibleMonth.value.getMonth() + offset, 1)
    const nextDate = firstEnabledDate(nextMonth.getFullYear(), nextMonth.getMonth(), 1, offset)
    visibleMonth.value = nextMonth
    focusedDate.value = dateKey(nextDate)
  } else if (view.value === 'months') {
    visibleMonth.value = new Date(yearNumber.value + offset, visibleMonth.value.getMonth(), 1)
  } else {
    visibleMonth.value = new Date(decadeStart.value + offset * 10, visibleMonth.value.getMonth(), 1)
  }
}

function goToToday() {
  if (isDisabledDate(today)) return
  view.value = 'days'
  visibleMonth.value = monthStart(today)
  focusedDate.value = dateKey(today)
  selectDate(today)
}

function rangeBounds() {
  if (draftRangeStart.value) {
    const hovered = hoveredDate.value
    if (hovered && hovered !== draftRangeStart.value) {
      return hovered < draftRangeStart.value
        ? [hovered, draftRangeStart.value] as const
        : [draftRangeStart.value, hovered] as const
    }
    return [draftRangeStart.value, null] as const
  }
  const [start, end] = rangeValues.value
  return [start, start && end ? end : null] as const
}

function isInRange(key: string) {
  const [start, end] = rangeBounds()
  return Boolean(start && end && key > start && key < end)
}

function isRangeStart(key: string) { return key === rangeBounds()[0] }
function isRangeEnd(key: string) { return Boolean(rangeBounds()[1] && key === rangeBounds()[1]) }
function isSelected(key: string) {
  if (props.selectionMode === 'range') return isRangeStart(key) || isRangeEnd(key)
  return selectedDates.value.has(key)
}

function onDayKeydown(event: KeyboardEvent, date: Date) {
  const weekOffset = (date.getDay() - props.weekStartsOn + 7) % 7
  if (event.key === 'ArrowRight') focusDate(new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1), 1)
  else if (event.key === 'ArrowLeft') focusDate(new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1), -1)
  else if (event.key === 'ArrowDown') focusDate(new Date(date.getFullYear(), date.getMonth(), date.getDate() + 7), 1)
  else if (event.key === 'ArrowUp') focusDate(new Date(date.getFullYear(), date.getMonth(), date.getDate() - 7), -1)
  else if (event.key === 'Home') focusDate(new Date(date.getFullYear(), date.getMonth(), date.getDate() - weekOffset), 1)
  else if (event.key === 'End') focusDate(new Date(date.getFullYear(), date.getMonth(), date.getDate() + 6 - weekOffset), -1)
  else if (event.key === 'PageUp') movePeriod(event.shiftKey ? -12 : -1)
  else if (event.key === 'PageDown') movePeriod(event.shiftKey ? 12 : 1)
  else return
  event.preventDefault()
}
</script>

<template>
  <section class="cw-calendar" :class="{ 'cw-calendar--range': selectionMode === 'range', 'cw-calendar--weeks': showWeekNumbers }" :aria-label="label">
    <header class="cw-calendar-header">
      <div class="cw-calendar-title">
        <template v-if="view === 'days'">
          <button type="button" class="cw-calendar-title-button" :disabled="disabled" aria-label="Choose month" @click="view = 'months'">{{ monthName }}</button>
          <button type="button" class="cw-calendar-title-button" :disabled="disabled" aria-label="Choose year" @click="view = 'years'">{{ yearNumber }}</button>
        </template>
        <template v-else-if="view === 'months'">
          <button type="button" class="cw-calendar-title-button" :disabled="disabled" aria-label="Choose year" @click="view = 'years'">{{ yearNumber }}</button>
          <p>Choose a month</p>
        </template>
        <template v-else>
          <h3>{{ decadeStart }}–{{ decadeStart + 9 }}</h3>
          <p>Choose a year</p>
        </template>
      </div>
      <div class="cw-calendar-actions">
        <button type="button" class="cw-calendar-today" :disabled="disabled || isDisabledDate(today)" @click="goToToday">Today</button>
        <button type="button" class="cw-calendar-nav" :disabled="disabled || !canGoPrevious" aria-label="Previous period" @click="movePeriod(-1)">
          <CrosswayaIcon.ChevronLeft :size="17" />
        </button>
        <button type="button" class="cw-calendar-nav" :disabled="disabled || !canGoNext" aria-label="Next period" @click="movePeriod(1)">
          <CrosswayaIcon.ChevronRight :size="17" />
        </button>
      </div>
    </header>

    <table v-if="view === 'days'" class="cw-calendar-table" :aria-label="monthLabel">
      <thead>
        <tr>
          <th v-if="showWeekNumbers" class="cw-calendar-week-heading" scope="col" aria-label="Week number">Wk</th>
          <th v-for="weekday in weekdays" :key="weekday" scope="col">{{ weekday }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(week, weekIndex) in weeks" :key="weekIndex">
          <td v-if="showWeekNumbers" class="cw-calendar-week-number">{{ weekNumber(week[0].date) }}</td>
          <td v-for="day in week" :key="day.key" :class="{ 'cw-calendar-range-cell': isInRange(day.key) }">
            <button
              :ref="element => setDayButton(day.key, element)"
              type="button"
              class="cw-calendar-day"
              :class="{
                'cw-calendar-day--outside': !day.inMonth,
                'cw-calendar-day--today': day.today,
                'cw-calendar-day--range-start': isRangeStart(day.key),
                'cw-calendar-day--range-end': isRangeEnd(day.key),
              }"
              :disabled="disabled || day.disabled || (!showOutsideDays && !day.inMonth)"
              :tabindex="focusedDate === day.key ? 0 : -1"
              :aria-label="day.date.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })"
              :aria-current="day.today ? 'date' : undefined"
              :aria-pressed="isSelected(day.key)"
              @click="selectDate(day.date)"
              @mouseenter="hoveredDate = day.key"
              @mouseleave="hoveredDate = null"
              @keydown="onDayKeydown($event, day.date)"
            >{{ day.date.getDate() }}</button>
          </td>
        </tr>
      </tbody>
    </table>

    <div v-else-if="view === 'months'" class="cw-calendar-grid cw-calendar-months" aria-label="Choose month">
      <button v-for="month in months" :key="month.month" type="button" :disabled="disabled || month.disabled" :aria-pressed="month.selected" @click="setViewMonth(month.month)">{{ month.label }}</button>
    </div>

    <div v-else class="cw-calendar-grid cw-calendar-years" aria-label="Choose year">
      <button v-for="year in decadeYears" :key="year" type="button" :disabled="disabled || isDisabledYear(year)" :class="{ 'cw-calendar-year-outside': year < decadeStart || year > decadeStart + 9 }" :aria-pressed="year === yearNumber" @click="setViewYear(year)">{{ year }}</button>
    </div>
  </section>
</template>

<style scoped>
.cw-calendar{display:grid;min-width:280px;gap:10px;color:var(--ink)}
.cw-calendar-header{display:flex;align-items:center;justify-content:space-between;gap:12px}
.cw-calendar-title{display:flex;align-items:baseline;gap:5px;flex-wrap:wrap}
.cw-calendar-title h3,.cw-calendar-title p{margin:0}
.cw-calendar-title h3,.cw-calendar-title-button{font-size:16px;font-weight:650;letter-spacing:-.025em}
.cw-calendar-title p{flex-basis:100%;margin-top:2px;color:var(--muted);font-size:12px}
.cw-calendar-title-button{padding:0;border:0;background:transparent;color:var(--ink);font-family:inherit;cursor:pointer}
.cw-calendar-title-button:hover:not(:disabled){color:var(--accent)}
.cw-calendar-title-button:disabled{cursor:default}
.cw-calendar-actions{display:flex;align-items:center;gap:5px}
.cw-calendar-actions button{display:grid;flex:none;place-items:center;cursor:pointer}
.cw-calendar-today{min-height:32px;padding:0 10px;border:0;border-radius:9px;background:var(--accent-soft);color:var(--accent);font:inherit;font-size:12px;font-weight:650}
.cw-calendar-nav{width:32px;height:32px;border:1px solid var(--line);border-radius:9px;background:var(--surface);color:var(--ink)}
.cw-calendar-nav:hover:not(:disabled){border-color:var(--accent);color:var(--accent)}
.cw-calendar-actions button:disabled{opacity:.42;cursor:not-allowed}
.cw-calendar-table{width:100%;border-collapse:separate;border-spacing:2px;text-align:center}
.cw-calendar-table th{height:28px;color:var(--muted);font-size:11px;font-weight:600}
.cw-calendar-table td{width:14.285%;padding:0}
.cw-calendar-table .cw-calendar-week-heading,.cw-calendar-week-number{width:24px;color:var(--muted);font-size:10px;font-weight:600}
.cw-calendar-week-number{font-variant-numeric:tabular-nums}
.cw-calendar-day{position:relative;z-index:1;display:grid;width:34px;height:34px;place-items:center;margin:auto;border:1px solid transparent;border-radius:10px;background:transparent;color:var(--ink);font:inherit;font-size:12px;font-variant-numeric:tabular-nums;cursor:pointer}
.cw-calendar-day:hover:not(:disabled){background:var(--accent-soft);color:var(--accent)}
.cw-calendar-day[aria-pressed="true"]{background:var(--accent);color:var(--surface);font-weight:700}
.cw-calendar-day--today:not([aria-pressed="true"]){border-color:var(--accent);color:var(--accent);font-weight:700}
.cw-calendar-day--outside{color:var(--muted)}
.cw-calendar-day:disabled{opacity:.38;cursor:not-allowed}
.cw-calendar-range-cell{background:var(--accent-soft)}
.cw-calendar--range .cw-calendar-day--range-start{border-top-right-radius:4px;border-bottom-right-radius:4px}
.cw-calendar--range .cw-calendar-day--range-end{border-top-left-radius:4px;border-bottom-left-radius:4px}
.cw-calendar-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}
.cw-calendar-grid button{min-height:40px;border:1px solid transparent;border-radius:10px;background:transparent;color:var(--ink);font:inherit;font-size:12px;cursor:pointer}
.cw-calendar-grid button:hover:not(:disabled){background:var(--accent-soft);color:var(--accent)}
.cw-calendar-grid button[aria-pressed="true"]{background:var(--accent);color:var(--surface);font-weight:700}
.cw-calendar-grid button:disabled{opacity:.4;cursor:not-allowed}
.cw-calendar-year-outside{color:var(--muted)!important}
</style>
