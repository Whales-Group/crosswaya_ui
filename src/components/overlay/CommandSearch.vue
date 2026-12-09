<script lang="ts">
import type { CrosswayaIconName } from '../../icons/CrosswayaIcon'

export type CommandSearchCategory = 'module' | 'function' | 'view'
export type CommandSearchFilter = 'all' | CommandSearchCategory

export interface CommandSearchItem {
  id: string
  label: string
  category: CommandSearchCategory
  description?: string
  icon?: CrosswayaIconName
  keywords?: string[]
  context?: string
  quickAccess?: boolean
  disabled?: boolean
}

export interface CommandSearchProps {
  open?: boolean
  items: CommandSearchItem[]
  placeholder?: string
}
</script>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
import Modal from './Modal.vue'

const props = withDefaults(defineProps<CommandSearchProps>(), {
  open: false,
  placeholder: 'Search modules, functions',
})
const emit = defineEmits<{
  'update:open': [value: boolean]
  select: [item: CommandSearchItem]
}>()

const query = ref('')
const activeFilter = ref<CommandSearchFilter>('all')
const searchInput = ref<HTMLInputElement | null>(null)
const resultButtons = ref<HTMLButtonElement[]>([])
const resultIndex = ref(0)
const filters: Array<{ id: CommandSearchFilter; label: string; icon: CrosswayaIconName }> = [
  { id: 'all', label: 'All', icon: 'Search' },
  { id: 'module', label: 'Modules', icon: 'Grid2x2' },
  { id: 'function', label: 'Functions', icon: 'Wrench' },
  { id: 'view', label: 'Views', icon: 'PanelsTopLeft' },
]
const categoryLabels: Record<CommandSearchCategory, string> = {
  module: 'Modules',
  function: 'Functions',
  view: 'Views',
}
const shortcutLabel = computed(() => {
  if (typeof navigator === 'undefined') return 'Ctrl F'
  return /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ F' : 'Ctrl F'
})

const groupedResults = computed(() => {
  const normalizedQuery = query.value.trim().toLocaleLowerCase()
  let matches = props.items.filter(item => activeFilter.value === 'all' || item.category === activeFilter.value)

  if (normalizedQuery) {
    matches = matches.filter(item => [item.label, item.description, item.context, ...(item.keywords ?? [])]
      .filter(Boolean)
      .join(' ')
      .toLocaleLowerCase()
      .includes(normalizedQuery))
  } else {
    const quickAccess = matches.filter(item => item.quickAccess)
    if (quickAccess.length) matches = quickAccess
  }

  return (['module', 'function', 'view'] as const)
    .filter(category => activeFilter.value === 'all' || category === activeFilter.value)
    .map(category => ({
      category,
      label: categoryLabels[category],
      items: matches.filter(item => item.category === category),
    }))
    .filter(group => group.items.length > 0)
})

const results = computed(() => groupedResults.value.flatMap(group => group.items))

watch(() => props.open, async open => {
  if (!open) {
    query.value = ''
    activeFilter.value = 'all'
    resultIndex.value = 0
    resultButtons.value = []
    return
  }
  await nextTick()
  searchInput.value?.focus({ preventScroll: true })
})

watch([query, activeFilter], () => {
  resultIndex.value = 0
  resultButtons.value = []
})

watch(results, items => {
  if (resultIndex.value >= items.length) resultIndex.value = Math.max(0, items.length - 1)
})

function onGlobalKeydown(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'f') {
    event.preventDefault()
    event.stopPropagation()
    emit('update:open', true)
  }
}

function focusResult(index: number) {
  if (!results.value.length) return
  const next = (index + results.value.length) % results.value.length
  resultIndex.value = next
  nextTick(() => resultButtons.value[next]?.focus({ preventScroll: true }))
}

function onSearchKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowDown' && results.value.length) {
    event.preventDefault()
    focusResult(0)
  } else if (event.key === 'Enter' && results.value[resultIndex.value]) {
    event.preventDefault()
    selectResult(results.value[resultIndex.value]!)
  }
}

function onResultKeydown(event: KeyboardEvent, index: number) {
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    focusResult(index + 1)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    if (index === 0) searchInput.value?.focus({ preventScroll: true })
    else focusResult(index - 1)
  } else if (event.key === 'Home') {
    event.preventDefault()
    focusResult(0)
  } else if (event.key === 'End') {
    event.preventDefault()
    focusResult(results.value.length - 1)
  }
}

function selectResult(item: CommandSearchItem) {
  if (item.disabled) return
  emit('select', item)
  emit('update:open', false)
}

onMounted(() => window.addEventListener('keydown', onGlobalKeydown, true))
onBeforeUnmount(() => window.removeEventListener('keydown', onGlobalKeydown, true))
</script>

<template>
  <Modal
    :open="open"
    title="Search modules and functions"
    size="large"
    close-label="Close search"
    panel-class="cw-command-search-modal-panel"
    header-class="cw-command-search-modal-header"
    body-class="cw-command-search-modal-body"
    footer-class="cw-command-search-modal-footer"
    @update:open="$emit('update:open', $event)"
  >
    <template #header="{ titleId }">
      <h2 :id="titleId" class="cw-command-search__accessible-title">Search modules and functions</h2>
      <form class="cw-command-search__form" role="search" @submit.prevent="results[0] && selectResult(results[0])">
        <CrosswayaIcon.Search :size="20" aria-hidden="true" />
        <input
          ref="searchInput"
          v-model="query"
          type="search"
          :placeholder="placeholder"
          aria-label="Search modules, functions, and views"
          autocomplete="off"
          @keydown="onSearchKeydown"
        />
        <kbd>{{ shortcutLabel }}</kbd>
      </form>
    </template>

    <div class="cw-command-search">
      <div class="cw-command-search__filters">
        <div class="cw-command-search__tabs" role="tablist" aria-label="Search categories">
          <button
            v-for="filter in filters"
            :key="filter.id"
            type="button"
            role="tab"
            :aria-selected="activeFilter === filter.id"
            :tabindex="activeFilter === filter.id ? 0 : -1"
            @click="activeFilter = filter.id"
          >
            <component :is="CrosswayaIcon[filter.icon]" :size="17" aria-hidden="true" />
            {{ filter.label }}
          </button>
        </div>
        <span class="cw-command-search__quick">Quick access</span>
      </div>

      <div class="cw-command-search__results" aria-live="polite">
        <section v-for="group in groupedResults" :key="group.category" class="cw-command-search__group" :aria-label="group.label">
          <h3>{{ group.label }}</h3>
          <button
            v-for="item in group.items"
            :key="item.id"
            :ref="element => { if (element) resultButtons[results.indexOf(item)] = element as HTMLButtonElement }"
            type="button"
            class="cw-command-search__result"
            :class="{ 'cw-command-search__result--active': results[resultIndex]?.id === item.id }"
            :disabled="item.disabled"
            :aria-current="results[resultIndex]?.id === item.id ? 'true' : undefined"
            @focus="resultIndex = results.indexOf(item)"
            @keydown="onResultKeydown($event, results.indexOf(item))"
            @click="selectResult(item)"
          >
            <span class="cw-command-search__icon">
              <component :is="CrosswayaIcon[item.icon]" v-if="item.icon" :size="22" aria-hidden="true" />
              <CrosswayaIcon.SquareMenu v-else :size="22" aria-hidden="true" />
            </span>
            <span class="cw-command-search__copy">
              <strong>{{ item.label }}</strong>
              <small v-if="item.description">{{ item.description }}</small>
            </span>
            <span v-if="item.context" class="cw-command-search__context">{{ item.context }}</span>
            <CrosswayaIcon.ArrowRight class="cw-command-search__arrow" :size="18" aria-hidden="true" />
          </button>
        </section>
        <p v-if="!results.length" class="cw-command-search__empty">
          {{ query ? 'No matching results.' : 'No quick access items in this category yet.' }}
        </p>
      </div>
    </div>

    <template #footer>
      <div class="cw-command-search__footer">
        <span>Searches available modules</span>
        <div class="cw-command-search__hints" aria-label="Keyboard shortcuts">
          <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
          <span><kbd>↵</kbd> open</span>
          <span><kbd>esc</kbd> close</span>
        </div>
      </div>
    </template>
  </Modal>
</template>

<style scoped>
.cw-command-search__accessible-title{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.cw-command-search__form{display:flex;width:100%;min-width:0;flex:1;align-items:center;gap:12px;color:var(--muted)}
.cw-command-search__form input{width:100%;min-width:0;border:0;outline:0;background:transparent;color:var(--ink);font:inherit;font-size:15px}
.cw-command-search__form input::placeholder{color:var(--muted)}
.cw-command-search__form kbd,.cw-command-search__hints kbd{display:inline-flex;min-width:max-content;flex:none;align-items:center;justify-content:center;padding:3px 6px;border:1px solid var(--line);border-radius:4px;background:var(--subtle);color:var(--muted);font:inherit;font-size:11px;line-height:1.3;white-space:nowrap}
.cw-command-search__filters{display:flex;min-height:52px;align-items:center;justify-content:space-between;gap:16px;padding:0 16px;border-bottom:1px solid var(--line);background:var(--subtle)}
.cw-command-search__tabs{display:flex;max-width:100%;align-items:center;gap:2px;overflow-x:auto}
.cw-command-search__tabs button{display:inline-flex;min-height:38px;flex:none;align-items:center;gap:7px;padding:0 11px;border:1px solid transparent;border-radius:6px;background:transparent;color:var(--muted);font:inherit;font-size:13px;cursor:pointer}
.cw-command-search__tabs button[aria-selected="true"]{border-color:var(--line);background:var(--surface);color:var(--ink)}
.cw-command-search__quick{padding:0 2px;color:var(--muted);font-size:12px;white-space:nowrap}
.cw-command-search__results{max-height:min(42dvh,380px);overflow-y:auto;padding:12px 10px 16px}
.cw-command-search__group+ .cw-command-search__group{margin-top:20px}
.cw-command-search__group h3{margin:4px 8px 7px;color:var(--muted);font-size:11px;font-weight:650;letter-spacing:.06em;text-transform:uppercase}
.cw-command-search__result{display:flex;width:100%;min-height:58px;align-items:center;gap:12px;padding:7px 10px;border:0;border-radius:5px;background:transparent;color:var(--ink);font:inherit;text-align:left;cursor:pointer}
.cw-command-search__result:hover,.cw-command-search__result--active,.cw-command-search__result:focus-visible{background:var(--accent-soft);outline:none}
.cw-command-search__result:disabled{opacity:.48;cursor:not-allowed}
.cw-command-search__icon{display:grid;width:34px;height:34px;flex:none;place-items:center;color:var(--accent)}
.cw-command-search__copy{display:grid;min-width:0;flex:1;gap:3px}
.cw-command-search__copy strong{font-size:14px;font-weight:600}
.cw-command-search__copy small{overflow:hidden;color:var(--muted);font-size:12px;text-overflow:ellipsis;white-space:nowrap}
.cw-command-search__context{color:var(--muted);font-size:12px;white-space:nowrap}
.cw-command-search__arrow{flex:none;color:var(--muted);opacity:.35}
.cw-command-search__result:hover .cw-command-search__arrow,.cw-command-search__result--active .cw-command-search__arrow,.cw-command-search__result:focus-visible .cw-command-search__arrow{opacity:1}
.cw-command-search__empty{margin:0;padding:44px 16px;color:var(--muted);font-size:13px;text-align:center}
.cw-command-search__footer{display:flex;width:100%;align-items:center;justify-content:space-between;gap:16px;color:var(--muted);font-size:11px}
.cw-command-search__hints{display:flex;align-items:center;gap:12px}
.cw-command-search__hints span{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
:global(.cw-command-search-modal-panel){width:min(100%,720px);max-height:min(78dvh,680px);border-radius:8px}
:global(.cw-command-search-modal-header){min-height:56px;align-items:center;padding:9px 12px;gap:12px}
:global(.cw-command-search-modal-body){padding:0}
:global(.cw-command-search-modal-footer){padding:8px 12px}
@media(max-width:600px){.cw-command-search__filters{align-items:flex-start;flex-direction:column;justify-content:center;gap:4px;padding:8px 10px}.cw-command-search__quick{display:none}.cw-command-search__tabs button{padding-inline:8px;font-size:12px}.cw-command-search__result{gap:8px;padding-inline:7px}.cw-command-search__context{display:none}.cw-command-search__footer{align-items:flex-start;flex-direction:column;gap:6px}.cw-command-search__hints{gap:8px}:global(.cw-command-search-modal-header){padding:10px}.cw-command-search__results{max-height:50dvh}}
</style>
