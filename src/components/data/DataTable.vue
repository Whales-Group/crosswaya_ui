<script lang="ts">
import type { DropdownMenuItem, DropdownMenuProps } from '../overlay/DropdownMenu.vue'
import type { SelectOption } from '../forms/Select.vue'
import type { CrosswayaIconName } from '../../icons/CrosswayaIcon'
import type { ButtonAppearance, ButtonVariant } from '../base/Button.vue'

export type TableRecord = Record<string, unknown>

export interface TableColumn {
  key: string
  label: string
  sortable?: boolean
  align?: 'start' | 'end'
}

export interface DataTableRowAction extends Omit<DropdownMenuItem, 'disabled'> {
  disabled?: boolean | ((row: TableRecord) => boolean)
  visible?: boolean | ((row: TableRecord) => boolean)
}

export type DataTableRowActions = DataTableRowAction[] | ((row: TableRecord) => DataTableRowAction[])

export interface DataTableEmptyAction {
  label: string
  icon?: CrosswayaIconName
  appearance?: ButtonAppearance
  variant?: ButtonVariant
  disabled?: boolean
}

export interface DataTableProps {
  columns: TableColumn[]
  rows: TableRecord[]
  rowKey: string
  sortKey?: string | null
  sortDirection?: 'asc' | 'desc'
  emptyMessage?: string
  emptyAction?: DataTableEmptyAction
  caption?: string
  subtitle?: string
  /** Shows vertical separators between columns. */
  columnDividers?: boolean
  pagination?: boolean
  /** Server mode leaves the supplied rows intact and emits page changes for the parent to fetch. */
  paginationMode?: 'client' | 'server'
  /** Current page; bind with v-model:page for controlled pagination. */
  page?: number
  /** Total server pages. If omitted in server mode, it is derived from totalItems and pageSize. */
  pageCount?: number
  pageSize?: number
  pageSizeOptions?: number[]
  totalItems?: number
  paginationLabel?: string
  siblingCount?: number
  rowActions?: DataTableRowActions
  rowActionsLabel?: string | ((row: TableRecord) => string)
  rowActionsPlacement?: DropdownMenuProps['placement']
  /** Accessible label for the expanded-row toggle. The expanded-row slot enables it. */
  expansionLabel?: (row: TableRecord) => string
}
</script>

<script setup lang="ts">
import { computed, ref, useId, useSlots, watch } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
import Button from '../base/Button.vue'
import DropdownMenu from '../overlay/DropdownMenu.vue'
import Pagination from '../navigation/Pagination.vue'
import Select from '../forms/Select.vue'

const props = withDefaults(defineProps<DataTableProps>(), {
  sortKey: null,
  sortDirection: 'asc',
  emptyMessage: 'No records available.',
  columnDividers: true,
  paginationMode: 'client',
  paginationLabel: 'Table pages',
  siblingCount: 1,
  rowActionsLabel: 'Row actions',
  rowActionsPlacement: 'bottom-end',
})

const emit = defineEmits<{
  sort: [key: string, direction: 'asc' | 'desc']
  'update:page': [page: number]
  'update:pageSize': [pageSize: number]
  'row-action': [payload: { id: string; row: TableRecord; action: DataTableRowAction }]
  'empty-action': []
}>()

const slots = useSlots()
const pageSizeSelectId = `cw-table-page-size-${useId()}`
const tableId = useId()
const expandedKeys = ref(new Set<string>())
const expandable = computed(() => Boolean(slots['expanded-row']))
const columnCount = computed(() => props.columns.length + Number(hasRowActions.value) + Number(expandable.value))
const localPage = ref(1)
const localPageSize = ref(props.pageSize ?? props.pageSizeOptions?.[0])

const effectivePageSize = computed(() => {
  const value = props.pageSize ?? localPageSize.value
  return value != null && Number.isFinite(value) && value > 0 ? Math.floor(value) : undefined
})

const pageCount = computed(() => {
  if (props.paginationMode === 'server') {
    if (props.pageCount != null) return Math.max(1, Math.floor(props.pageCount))
    const total = props.totalItems ?? props.rows.length
    return effectivePageSize.value ? Math.max(1, Math.ceil(total / effectivePageSize.value)) : 1
  }

  if (effectivePageSize.value) return Math.max(1, Math.ceil(props.rows.length / effectivePageSize.value))
  return Math.max(1, Math.floor(props.pageCount ?? 1))
})

const currentPage = computed(() => Math.min(pageCount.value, Math.max(1, Math.floor(props.page ?? localPage.value))))
const showPagination = computed(() => props.pagination ?? (
  props.pageCount != null || effectivePageSize.value != null || Boolean(props.pageSizeOptions?.length)
))
const hasRowActions = computed(() => props.rowActions != null || Boolean(slots['row-actions']))
const displayedRows = computed(() => {
  if (props.paginationMode === 'server' || !effectivePageSize.value) return props.rows
  const start = (currentPage.value - 1) * effectivePageSize.value
  return props.rows.slice(start, start + effectivePageSize.value)
})
const pageSizeOptions = computed(() => [...new Set(
  (props.pageSizeOptions ?? []).map(Math.floor).filter(value => Number.isFinite(value) && value > 0),
)])
const pageSizeSelectOptions = computed<SelectOption[]>(() => pageSizeOptions.value.map(size => ({
  value: String(size),
  label: String(size),
})))
const selectedPageSize = computed({
  get: () => String(effectivePageSize.value ?? pageSizeOptions.value[0] ?? ''),
  set: (value: string) => changePageSize(Number(value)),
})
const rowCount = computed(() => props.paginationMode === 'server' ? props.totalItems : props.rows.length)
const rowRange = computed(() => {
  if (rowCount.value == null) return null
  if (rowCount.value === 0) return '0 records'
  if (!effectivePageSize.value) return `${rowCount.value} records`
  const first = (currentPage.value - 1) * effectivePageSize.value + 1
  const last = Math.min(currentPage.value * effectivePageSize.value, rowCount.value)
  return `${first}–${last} of ${rowCount.value} records`
})

watch(pageCount, count => {
  if (props.page == null && localPage.value > count) localPage.value = count
})
watch(() => props.rows, rows => {
  const keys = new Set(rows.map(row => String(row[props.rowKey])))
  expandedKeys.value = new Set([...expandedKeys.value].filter(key => keys.has(key)))
})

function toggleExpanded(row: TableRecord) {
  const key = String(row[props.rowKey])
  const next = new Set(expandedKeys.value)
  if (next.has(key)) next.delete(key)
  else next.add(key)
  expandedKeys.value = next
}
function isExpanded(row: TableRecord) { return expandedKeys.value.has(String(row[props.rowKey])) }
function expansionId(row: TableRecord) { return `cw-table-${tableId}-row-${encodeURIComponent(String(row[props.rowKey]))}` }

function changePage(page: number) {
  const nextPage = Math.min(pageCount.value, Math.max(1, page))
  if (props.page == null) localPage.value = nextPage
  emit('update:page', nextPage)
}

function changePageSize(size: number) {
  if (!Number.isFinite(size) || size <= 0) return
  if (props.pageSize == null) localPageSize.value = size
  localPage.value = 1
  emit('update:pageSize', size)
  changePage(1)
}

function actionsFor(row: TableRecord): DataTableRowAction[] {
  const configured = props.rowActions
  const actions = typeof configured === 'function' ? configured(row) : configured ?? []
  return actions.filter(action => typeof action.visible === 'function' ? action.visible(row) : action.visible !== false)
}

function menuItemsFor(row: TableRecord): DropdownMenuItem[] {
  return actionsFor(row).map(({ visible: _visible, disabled, ...action }) => ({
    ...action,
    disabled: typeof disabled === 'function' ? disabled(row) : disabled,
  }))
}

function actionLabelFor(row: TableRecord) {
  return typeof props.rowActionsLabel === 'function' ? props.rowActionsLabel(row) : props.rowActionsLabel
}

function selectRowAction(row: TableRecord, id: string) {
  const action = actionsFor(row).find(item => item.id === id)
  const disabled = action && (typeof action.disabled === 'function' ? action.disabled(row) : action.disabled)
  if (action && !disabled) emit('row-action', { id, row, action })
}

function sortBy(column: TableColumn) {
  if (!column.sortable) return
  const direction = props.sortKey === column.key && props.sortDirection === 'asc' ? 'desc' : 'asc'
  emit('sort', column.key, direction)
}
</script>

<template>
  <div class="cw-table">
    <div class="cw-table-scroll">
      <table :class="{ 'cw-table--column-dividers': columnDividers }">
        <caption v-if="caption">
          <span>{{ caption }}</span>
          <span v-if="subtitle" class="cw-table-caption-subtitle">{{ subtitle }}</span>
        </caption>
        <thead>
          <tr>
            <th v-if="expandable" scope="col" class="cw-expand-cell"><span class="cw-visually-hidden">Expand row</span></th>
            <th
              v-for="column in columns"
              :key="column.key"
              scope="col"
              :aria-sort="sortKey === column.key ? (sortDirection === 'asc' ? 'ascending' : 'descending') : undefined"
              :class="{ 'cw-align-end': column.align === 'end' }"
            >
              <button
                v-if="column.sortable"
                type="button"
                :aria-label="`Sort by ${column.label}`"
                @click="sortBy(column)"
              >
                {{ column.label }}
                <CrosswayaIcon.ArrowDown
                  v-if="sortKey === column.key"
                  :size="14"
                  :style="{ transform: sortDirection === 'asc' ? 'rotate(180deg)' : undefined }"
                />
              </button>
              <template v-else>{{ column.label }}</template>
            </th>
            <th v-if="hasRowActions" scope="col" class="cw-actions-heading">Actions</th>
          </tr>
        </thead>
        <tbody>
          <template v-for="(row, index) in displayedRows" :key="String(row[rowKey] ?? index)">
          <tr class="cw-table-row">
            <td v-if="expandable" class="cw-expand-cell">
              <button type="button" class="cw-expand-trigger" :aria-expanded="isExpanded(row)"
                :aria-controls="expansionId(row)" :aria-label="expansionLabel?.(row) || 'Expand row'"
                @click="toggleExpanded(row)">
                <CrosswayaIcon.ChevronDown :size="18" :class="{ 'cw-expand-open': isExpanded(row) }" />
              </button>
            </td>
            <td
              v-for="column in columns"
              :key="column.key"
              :class="{ 'cw-align-end': column.align === 'end' }"
            >
              <slot :name="`cell-${column.key}`" :row="row" :value="row[column.key]">
                {{ row[column.key] ?? '—' }}
              </slot>
            </td>
            <td v-if="hasRowActions" class="cw-actions-cell">
              <slot
                name="row-actions"
                :row="row"
                :actions="actionsFor(row)"
                :select="(id: string) => selectRowAction(row, id)"
              >
                <DropdownMenu
                  v-if="menuItemsFor(row).length"
                  :label="actionLabelFor(row)"
                  :items="menuItemsFor(row)"
                  :placement="rowActionsPlacement"
                  :show-label="false"
                  @select="selectRowAction(row, $event)"
                >
                  <template #trigger="{ id, open }">
                    <button
                      :id="id"
                      type="button"
                      class="cw-row-actions-trigger"
                      :aria-label="actionLabelFor(row)"
                      :aria-expanded="open"
                      aria-haspopup="menu"
                    >
                      <CrosswayaIcon.EllipsisVertical :size="18" />
                    </button>
                  </template>
                </DropdownMenu>
              </slot>
            </td>
          </tr>
          <tr v-if="expandable" v-show="isExpanded(row)" :id="expansionId(row)" class="cw-expanded-row">
            <td :colspan="columnCount">
              <slot v-if="isExpanded(row)" name="expanded-row" :row="row" />
            </td>
          </tr>
          </template>
          <tr v-if="!displayedRows.length">
            <td :colspan="Math.max(1, columnCount)" class="cw-table-empty">
              <div class="cw-table-empty-content">
                <div class="cw-table-empty-message"><slot name="empty">{{ emptyMessage }}</slot></div>
                <Button
                  v-if="emptyAction"
                  size="small"
                  shape="rounded"
                  :appearance="emptyAction.appearance"
                  :variant="emptyAction.variant"
                  :icon="emptyAction.icon"
                  :disabled="emptyAction.disabled"
                  @click="emit('empty-action')"
                >{{ emptyAction.label }}</Button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div v-if="showPagination" class="cw-table-footer">
      <div class="cw-table-page-info">
        <slot name="pagination-info" :page="currentPage" :page-count="pageCount" :total-items="rowCount">
          <span aria-live="polite">Page {{ currentPage }} of {{ pageCount }}<template v-if="rowRange"> · {{ rowRange }}</template></span>
        </slot>
        <div v-if="pageSizeOptions.length" class="cw-page-size">
          <Select
            :id="pageSizeSelectId"
            v-model="selectedPageSize"
            label="Rows per page"
            :options="pageSizeSelectOptions"
          />
        </div>
      </div>
      <Pagination
        :page="currentPage"
        :page-count="pageCount"
        :label="paginationLabel"
        :sibling-count="siblingCount"
        @update:page="changePage"
      />
    </div>
  </div>
</template>

<style scoped>
.cw-table-scroll{max-width:100%;overflow-x:auto;border:1px solid var(--line);border-radius:14px;background:var(--surface)}
table{width:100%;border-collapse:collapse;text-align:left;font-size:14px}
.cw-table--column-dividers th+th,.cw-table--column-dividers td+td{border-left:1px solid var(--line)}
caption{padding:12px 16px;text-align:left;font-weight:700}
.cw-table-caption-subtitle{display:block;margin-top:4px;color:var(--muted);font-size:12px;font-weight:400;line-height:1.45}
th{padding:12px 16px;background:var(--color-table-header);color:var(--muted);font-size:12px;font-weight:600;white-space:nowrap}
th button{display:inline-flex;align-items:center;gap:6px;min-height:44px;margin:-12px -16px;padding:12px 16px;border:0;background:transparent;color:inherit;font:inherit;font-weight:inherit;cursor:pointer}
th button:hover{color:var(--accent)}
td{padding:14px 16px;border-top:1px solid var(--line);color:var(--ink);transition:background-color .15s ease}
.cw-table-row:hover>td{background:var(--subtle)}
.cw-align-end{text-align:right}
.cw-actions-heading,.cw-actions-cell{text-align:center;width:1%;white-space:nowrap}
.cw-row-actions-trigger{display:grid;place-items:center;width:38px;height:38px;padding:0;border:0;border-radius:10px;background:transparent;color:var(--muted);cursor:pointer}
.cw-row-actions-trigger:hover,.cw-row-actions-trigger[aria-expanded="true"]{background:var(--subtle);color:var(--ink)}
.cw-expand-cell{width:1%;padding:8px 8px 8px 12px;white-space:nowrap}
.cw-expand-trigger{display:grid;place-items:center;width:32px;height:32px;border:0;border-radius:8px;background:transparent;color:var(--muted);cursor:pointer}
.cw-expand-trigger:hover,.cw-expand-trigger:focus-visible{background:var(--subtle);color:var(--ink)}
.cw-expand-trigger svg{transform:rotate(-90deg);transition:transform .15s ease}
.cw-expand-trigger .cw-expand-open{transform:rotate(0)}
.cw-expanded-row>td{padding:12px 16px;background:var(--subtle)}
.cw-visually-hidden{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.cw-table-empty{padding:0;color:var(--muted);text-align:center}
.cw-table-empty-content{display:grid;min-height:256px;align-content:center;justify-items:center;gap:14px;padding:48px 16px}
.cw-table-empty-message{color:var(--muted)}
.cw-table-footer{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 4px 0;color:var(--muted);font-size:13px}
.cw-table-page-info{display:flex;align-items:center;gap:16px;min-width:0}
.cw-page-size{flex:none;white-space:nowrap}
.cw-page-size :deep(.cw-field){display:flex;align-items:center;gap:12px}
.cw-page-size :deep(.cw-field label){white-space:nowrap;font-weight:500}
.cw-page-size :deep(.cw-popover-trigger){width:auto}
.cw-page-size :deep(.cw-select-trigger){width:88px;min-height:44px;padding-inline:12px;border-radius:10px}
@media(max-width:640px){.cw-table-footer,.cw-table-page-info{align-items:flex-start;flex-direction:column}.cw-table-footer{gap:8px}.cw-table-page-info{gap:8px}}
</style>
