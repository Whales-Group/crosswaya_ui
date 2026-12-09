<script lang="ts">
import type { DashboardDestination, DashboardSidebarItemSlotProps } from '../../composables/dashboard'
export interface DashboardSidebarSection { id: string; label?: string; items: readonly DashboardDestination[]; collapsible?: boolean; dividerBefore?: boolean }
export interface DashboardSidebarProps {
  title?: string
  /** Text mark retained for consumers that provide a short brand label. */
  logo?: string
  logoUrl?: string
  accountName?: string
  accountEmail?: string
  accountInitials?: string
  destinations?: readonly DashboardDestination[]
  sections?: DashboardSidebarSection[]
  activeDestination?: string
  compact?: boolean
  showHeader?: boolean
  showCollapsedHeader?: boolean
  showFooter?: boolean
  showCollapsedFooter?: boolean
}
export interface DashboardSidebarChromeSlotProps {
  compact: boolean
  title: string
  logo?: string
  logoUrl: string
  accountName?: string
  accountEmail?: string
  accountInitials?: string
  expand: () => void
  collapse: () => void
  openAccountMenu: () => void
}
export type { DashboardSidebarItemSlotProps }
</script>
<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
import Popover from '../overlay/Popover.vue'
import { CROSSWAYA_LOGO } from '../../brand'

const props = withDefaults(defineProps<DashboardSidebarProps>(), {
  title: 'Crosswaya',
  destinations: () => [],
  compact: false,
  showHeader: true,
  showCollapsedHeader: true,
  showFooter: true,
  showCollapsedFooter: true,
})
const emit = defineEmits<{ navigate: [id: string]; 'update:compact': [value: boolean] }>()
const query = ref('')
const searchInput = ref<HTMLInputElement | null>(null)
const accountOpen = ref(false)
const expanded = ref<Record<string, boolean>>({})
const resolvedLogoUrl = computed(() => props.logoUrl || CROSSWAYA_LOGO)

const chromeSlotProps = computed<DashboardSidebarChromeSlotProps>(() => ({
  compact: props.compact,
  title: props.title,
  logo: props.logo,
  logoUrl: resolvedLogoUrl.value,
  accountName: props.accountName,
  accountEmail: props.accountEmail,
  accountInitials: props.accountInitials,
  expand: () => emit('update:compact', false),
  collapse: () => emit('update:compact', true),
  openAccountMenu: expandAndOpenAccount,
}))

const groups = computed<DashboardSidebarSection[]>(() => {
  if (props.sections?.length) return props.sections

  const grouped = new Map<string, { id: string; label?: string; items: DashboardDestination[]; collapsible: boolean; dividerBefore: boolean }>()
  for (const destination of props.destinations) {
    const label = destination.section?.trim()
    const id = label || 'main'
    const group = grouped.get(id) ?? {
      id,
      ...(label ? { label } : {}),
      items: [],
      collapsible: destination.sectionCollapsible !== false,
      dividerBefore: destination.sectionDividerBefore === true,
    }
    group.items.push(destination)
    grouped.set(id, group)
  }
  return [...grouped.values()]
})
const filteredGroups = computed(() => groups.value
  .map(group => ({
    ...group,
    items: group.items.filter(item => item.label.toLowerCase().includes(query.value.toLowerCase())),
  }))
  .filter(group => group.items.length))

function selectItem(item: DashboardDestination) {
  emit('navigate', item.id)
}

function toggleGroup(id: string) {
  expanded.value[id] = expanded.value[id] === false
}

async function expandAndFocusSearch() {
  emit('update:compact', false)
  await nextTick()
  searchInput.value?.focus()
}

async function expandAndOpenAccount() {
  emit('update:compact', false)
  await nextTick()
  accountOpen.value = true
}

function navigateFirstResult() {
  const firstResult = filteredGroups.value.flatMap(group => group.items)[0]
  if (!firstResult) return
  emit('navigate', firstResult.id)
  query.value = ''
}
</script>

<template>
  <aside class="cw-sidebar" :class="{ 'cw-sidebar--compact': compact }" :aria-label="`${title} navigation`">
    <TransitionGroup name="cw-sidebar-mode" tag="div" class="cw-sidebar-stage">
      <div v-if="compact" key="rail" class="cw-sidebar-rail" :aria-hidden="!compact || undefined" :inert="!compact">
        <div v-if="showCollapsedHeader" class="cw-sidebar-rail-header">
          <slot name="collapsed-header" v-bind="chromeSlotProps">
            <button class="cw-sidebar-logo" type="button" :aria-label="`Expand ${title} navigation`" @click="chromeSlotProps.expand">
              <img :src="resolvedLogoUrl" alt="" />
            </button>
          </slot>
        </div>
        <button class="cw-sidebar-rail-action" type="button" aria-label="Search navigation" title="Search navigation" @click="expandAndFocusSearch">
          <CrosswayaIcon.Search :size="19" />
        </button>
        <nav aria-label="Quick navigation">
          <button v-for="item in destinations" :key="item.id" type="button" :title="item.badge != null ? `${item.label} · ${item.badge}` : item.label" :aria-label="item.badge != null ? `${item.label}, ${item.badge}` : item.label" :aria-current="activeDestination === item.id ? 'page' : undefined" @click="selectItem(item)">
            <component :is="CrosswayaIcon[item.icon]" :size="18" />
          </button>
        </nav>
        <div v-if="showCollapsedFooter" class="cw-sidebar-rail-footer">
          <slot name="collapsed-footer" v-bind="chromeSlotProps">
            <button class="cw-sidebar-rail-user" type="button" :aria-label="accountName || 'Account menu'" @click="expandAndOpenAccount">
              <slot name="collapsed-footer-content" v-bind="chromeSlotProps">
                {{ accountInitials || (accountName || title).slice(0, 2).toUpperCase() }}
              </slot>
            </button>
          </slot>
        </div>
      </div>

      <div v-else key="panel" class="cw-sidebar-panel" :aria-hidden="compact || undefined" :inert="compact">
        <header v-if="showHeader" class="cw-sidebar-header">
          <slot name="header" v-bind="chromeSlotProps">
            <slot name="header-leading" v-bind="chromeSlotProps">
              <span class="cw-sidebar-workspace-mark">
                <img v-if="!logo" :src="resolvedLogoUrl" alt="" />
                <template v-else>{{ logo }}</template>
              </span>
            </slot>
            <slot name="header-content" v-bind="chromeSlotProps">
              <div class="cw-sidebar-header-content"><strong>{{ title }}</strong><small v-if="accountName">{{ accountName }}</small></div>
            </slot>
            <slot name="header-trailing" v-bind="chromeSlotProps">
              <button type="button" aria-label="Collapse navigation" @click="chromeSlotProps.collapse">
                <CrosswayaIcon.ChevronDown :size="17" />
              </button>
            </slot>
          </slot>
        </header>

        <div class="cw-sidebar-search">
          <CrosswayaIcon.Search :size="17" />
          <input ref="searchInput" v-model="query" type="search" aria-label="Search navigation" placeholder="Search pages" @keydown.enter.prevent="navigateFirstResult" />
        </div>

        <nav class="cw-sidebar-nav" :aria-label="`${title} sections`">
          <template v-for="group in filteredGroups" :key="group.id">
            <hr v-if="group.dividerBefore" class="cw-sidebar-divider" aria-hidden="true" />
            <section :class="{ 'cw-sidebar-group--collapsed': group.collapsible !== false && expanded[group.id] === false && !query }">
            <button v-if="group.label && group.collapsible !== false" class="cw-sidebar-section-title" type="button" :aria-expanded="Boolean(query) || expanded[group.id] !== false" @click="toggleGroup(group.id)">
              <CrosswayaIcon.ChevronDown :size="14" :class="{ collapsed: expanded[group.id] === false && !query }" />{{ group.label }}
            </button>
            <div v-else-if="group.label" class="cw-sidebar-section-title cw-sidebar-section-title--static" role="heading" aria-level="2">
              {{ group.label }}
            </div>
            <div v-show="!group.collapsible || Boolean(query) || expanded[group.id] !== false" class="cw-sidebar-links">
              <template v-for="item in group.items" :key="item.id">
                <slot name="item" :item="item" :active="activeDestination === item.id" :navigate="() => selectItem(item)">
                  <button type="button" :aria-current="activeDestination === item.id ? 'page' : undefined" @click="selectItem(item)">
                    <component :is="CrosswayaIcon[item.icon]" :size="17" /><span>{{ item.label }}</span>
                    <span v-if="item.badge != null && item.badge !== ''" class="cw-sidebar-badge">{{ item.badge }}</span>
                  </button>
                </slot>
              </template>
            </div>
            </section>
          </template>
          <p v-if="!filteredGroups.length" class="cw-sidebar-empty">No matching pages</p>
        </nav>

        <slot name="bottom" />
        <footer v-if="showFooter" class="cw-sidebar-footer">
          <slot name="footer" v-bind="chromeSlotProps">
            <Popover v-model:open="accountOpen" label="Account menu" placement="top-start" max-width="min(280px, calc(100vw - 24px))">
              <template #trigger>
                <button type="button" class="cw-sidebar-account" :aria-expanded="accountOpen" aria-haspopup="dialog">
                  <slot name="footer-leading" v-bind="chromeSlotProps">
                    <span class="cw-sidebar-avatar">{{ accountInitials || (accountName || title).slice(0, 2).toUpperCase() }}</span>
                  </slot>
                  <slot name="footer-content" v-bind="chromeSlotProps">
                    <span class="cw-sidebar-account-content"><strong>{{ accountName || title }}</strong><small v-if="accountEmail">{{ accountEmail }}</small></span>
                  </slot>
                  <slot name="footer-trailing" v-bind="chromeSlotProps"><CrosswayaIcon.ChevronDown :size="16" /></slot>
                </button>
              </template>
              <template #default="{ close }">
                <div class="cw-sidebar-account-menu">
                  <slot name="account-menu" :close="close"><span>Account options</span></slot>
                </div>
              </template>
            </Popover>
          </slot>
        </footer>
      </div>
    </TransitionGroup>
  </aside>
</template>

<style scoped>
.cw-sidebar{display:flex;width:300px;height:100%;min-height:0;flex:none;background:var(--surface);border-right:1px solid var(--line);color:var(--ink);transition:width 240ms cubic-bezier(.22,1,.36,1)}
.cw-sidebar--compact{width:64px}
.cw-sidebar-stage{position:relative;width:100%;height:100%;min-width:0;min-height:0;flex:1;overflow:hidden}
.cw-sidebar-stage>.cw-sidebar-rail,.cw-sidebar-stage>.cw-sidebar-panel{position:absolute;inset:0 auto 0 0}
.cw-sidebar-mode-enter-active,.cw-sidebar-mode-leave-active{transition:opacity 130ms ease,transform 210ms cubic-bezier(.22,1,.36,1)}
.cw-sidebar-mode-enter-from,.cw-sidebar-mode-leave-to{opacity:0;transform:translateX(-6px)}
.cw-sidebar button{font:inherit;cursor:pointer}
.cw-sidebar-rail{display:flex;height:100%;min-height:0;flex-direction:column;align-items:center;gap:12px;width:64px;flex:none;padding:14px 8px}
.cw-sidebar-rail-header,.cw-sidebar-rail-footer{display:flex;width:100%;flex:none;justify-content:center}
.cw-sidebar-rail-footer{margin-top:auto}
.cw-sidebar-rail nav{display:grid;gap:6px;width:100%}
.cw-sidebar-rail nav button,.cw-sidebar-rail-action{display:grid;place-items:center;width:42px;height:42px;border:0;border-radius:10px;background:transparent;color:var(--muted)}
.cw-sidebar-rail nav button:hover,.cw-sidebar-rail nav button[aria-current=page],.cw-sidebar-rail-action:hover{background:var(--subtle);color:var(--ink)}
.cw-sidebar-logo,.cw-sidebar-rail-user,.cw-sidebar-workspace-mark,.cw-sidebar-avatar{display:grid;place-items:center;flex:none;width:40px;height:40px;border:0;border-radius:10px;background:var(--accent);color:white;font-weight:700}
.cw-sidebar-logo img,.cw-sidebar-workspace-mark img{display:block;width:100%;height:100%;object-fit:cover;border-radius:inherit}
.cw-sidebar-rail-user{font-size:12px}
.cw-sidebar-panel{display:flex;width:100%;height:100%;min-width:0;min-height:0;flex:1;flex-direction:column}
.cw-sidebar-header{display:flex;align-items:center;gap:10px;min-height:72px;padding:12px 14px;border-bottom:1px solid var(--line)}
.cw-sidebar-header-content{display:grid;min-width:0;flex:1}
.cw-sidebar-header strong,.cw-sidebar-account strong{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}
.cw-sidebar-header small,.cw-sidebar-account small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--muted);font-size:11px}
.cw-sidebar-workspace-mark{width:34px;height:34px;border-radius:8px;font-size:15px}
.cw-sidebar-header>button{display:grid;place-items:center;width:30px;height:30px;border:0;border-radius:8px;background:transparent;color:var(--muted)}
.cw-sidebar-header>button svg{transform:rotate(90deg)}
.cw-sidebar-search{display:flex;align-items:center;gap:8px;margin:16px 14px 8px;padding:0 10px;height:38px;flex:none;border:1px solid var(--line);border-radius:9px;background:var(--subtle);color:var(--muted);transition:border-color .15s,background .15s,box-shadow .15s}
.cw-sidebar-search:focus-within{border-color:var(--accent);background:var(--surface);box-shadow:0 0 0 3px var(--accent-soft)}
.cw-sidebar-search input{min-width:0;width:100%;height:100%;border:0;outline:0;background:transparent;color:var(--ink);font:inherit;font-size:13px}
.cw-sidebar-nav{flex:1;min-height:0;overflow:visible;padding:6px 10px 18px}
.cw-sidebar-nav section+section{margin-top:16px}
.cw-sidebar-nav section.cw-sidebar-group--collapsed+section{margin-top:8px}
.cw-sidebar-divider{height:1px;margin:16px 8px;border:0;background:var(--line)}
.cw-sidebar .cw-sidebar-section-title{display:flex;align-items:center;gap:7px;width:100%;padding:7px 8px;border:0;background:transparent;color:var(--muted);text-align:left;font-size:13px;font-weight:500;line-height:1.4}
.cw-sidebar-section-title--static{cursor:default}
.cw-sidebar-section-title svg{transition:transform .2s}
.cw-sidebar-section-title svg.collapsed{transform:rotate(-90deg)}
.cw-sidebar-links{display:grid;gap:2px}
.cw-sidebar-links button{display:flex;align-items:center;gap:11px;width:100%;min-height:38px;padding:7px 10px;border:0;border-radius:9px;background:transparent;color:var(--ink);text-align:left;font-size:13px}
.cw-sidebar-links button svg{color:var(--muted)}
.cw-sidebar-links button:hover:not([aria-current=page]){background:var(--subtle)}
.cw-sidebar-links button[aria-current=page]{background:var(--accent-soft);color:var(--accent);font-weight:650}
.cw-sidebar-links button[aria-current=page] svg{color:var(--accent)}
.cw-sidebar-badge{margin-left:auto;padding:2px 7px;border-radius:999px;background:var(--accent-soft);color:var(--accent);font-size:10px;font-weight:700;line-height:1.4}
.cw-sidebar-empty{padding:12px;color:var(--muted);font-size:13px}
.cw-sidebar-footer{flex:none;border-top:1px solid var(--line);padding:10px}
.cw-sidebar-footer :deep(.cw-popover-trigger){display:flex;width:100%}
.cw-sidebar-account{display:flex;align-items:center;gap:9px;width:100%;padding:4px;border:0;border-radius:9px;background:transparent;text-align:left}
.cw-sidebar-account-content{display:grid;min-width:0;flex:1}
.cw-sidebar-avatar{width:34px;height:34px;border-radius:8px;font-size:11px}
.cw-sidebar-account-menu{font-size:13px}
@media(prefers-reduced-motion:reduce){.cw-sidebar{transition-duration:.01ms}.cw-sidebar-mode-enter-active,.cw-sidebar-mode-leave-active{transition-duration:.01ms}}
</style>
