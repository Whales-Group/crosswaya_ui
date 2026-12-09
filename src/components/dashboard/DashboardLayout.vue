<script lang="ts">
import type { DashboardSidebarSection } from './DashboardSidebar.vue'
export interface DashboardLayoutProps {
  accountName?: string
  accountEmail?: string
  sidebarSections?: DashboardSidebarSection[]
  accountInitials?: string
  sidebarLogoUrl?: string
  showSidebarHeader?: boolean
  showSidebarCollapsedHeader?: boolean
  showSidebarFooter?: boolean
  showSidebarCollapsedFooter?: boolean
  activeDestination?: string
  summaryLabel?: string
  summaryValue?: string | null
  summaryTrend?: string
  showSummary?: boolean
  title?: string
  pageTitle?: string
  pageSubtitle?: string
  contentSurface?: 'card' | 'none'
  /** Minimum height for the dashboard's top header bars. Numeric values are pixels. */
  headerHeight?: string | number
}
</script>

<script lang="ts" setup>
import { computed, ref, useId, useSlots, watch } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
import DashboardSidebar from './DashboardSidebar.vue'
import BottomSheet from '../overlay/BottomSheet.vue'
import { useDashboard } from '../../composables/dashboard'

const props = withDefaults(defineProps<DashboardLayoutProps>(), {
  title: 'Crosswaya',
  summaryLabel: 'Overview',
  showSummary: true,
  contentSurface: 'card',
  headerHeight: 68,
  showSidebarHeader: true,
  showSidebarCollapsedHeader: true,
  showSidebarFooter: true,
  showSidebarCollapsedFooter: true,
})

const shellStyle = computed(() => ({
  '--cw-dashboard-header-height': typeof props.headerHeight === 'number'
    ? `${props.headerHeight}px`
    : props.headerHeight,
}))

const dashboard = useDashboard()
const slots = useSlots()
const tabId = useId()
const sidebarCompact = ref(false)
const mobileOverflowOpen = ref(false)
const tabButtons = ref<HTMLButtonElement[]>([])
const hasMobileOverflow = computed(() => dashboard.destinations.length > 5)
const activeDestinationItem = computed(() => dashboard.destinations.find(item => item.id === dashboard.activeDestination.value))
const hasNavItemSlot = Boolean(slots['nav-item'])
const mobilePrimaryDestinations = computed(() => dashboard.destinations.slice(0, hasMobileOverflow.value ? 4 : 5))
const mobileOverflowDestinations = computed(() => hasMobileOverflow.value ? dashboard.destinations.slice(4) : [])

watch(() => props.activeDestination, destination => {
  if (destination) dashboard.setActiveDestination(destination)
}, { immediate: true })

function selectTab(index: number, focus = false) {
  const tab = dashboard.tabs[index]
  if (!tab) return
  dashboard.selectTab(tab.id)
  if (focus) requestAnimationFrame(() => tabButtons.value[index]?.focus())
}

function onTabKeydown(event: KeyboardEvent, index: number) {
  let next = index
  if (event.key === 'ArrowRight') next = (index + 1) % dashboard.tabs.length
  else if (event.key === 'ArrowLeft') next = (index - 1 + dashboard.tabs.length) % dashboard.tabs.length
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = dashboard.tabs.length - 1
  else return
  event.preventDefault()
  selectTab(next, true)
}

function navigateFromMobileOverflow(id: string) {
  mobileOverflowOpen.value = false
  void dashboard.navigate(id)
}
</script>

<template>
  <a class="dashboard-skip" href="#crosswaya-dashboard-content">Skip to dashboard content</a>
  <div class="dashboard-shell" :style="shellStyle">
    <DashboardSidebar v-if="dashboard.destinations.length" v-model:compact="sidebarCompact" class="dashboard-sidebar" :title="title" :account-name="accountName" :account-email="accountEmail" :account-initials="accountInitials" :logo-url="sidebarLogoUrl" :show-header="showSidebarHeader" :show-collapsed-header="showSidebarCollapsedHeader" :show-footer="showSidebarFooter" :show-collapsed-footer="showSidebarCollapsedFooter" :sections="sidebarSections" :destinations="dashboard.destinations" :active-destination="dashboard.activeDestination.value" @navigate="dashboard.navigate">
      <template v-if="$slots['sidebar-header']" #header="slotProps"><slot name="sidebar-header" v-bind="slotProps" /></template>
      <template v-if="$slots['sidebar-header-leading']" #header-leading="slotProps"><slot name="sidebar-header-leading" v-bind="slotProps" /></template>
      <template v-if="$slots['sidebar-header-content']" #header-content="slotProps"><slot name="sidebar-header-content" v-bind="slotProps" /></template>
      <template v-if="$slots['sidebar-header-trailing']" #header-trailing="slotProps"><slot name="sidebar-header-trailing" v-bind="slotProps" /></template>
      <template v-if="$slots['sidebar-collapsed-header']" #collapsed-header="slotProps"><slot name="sidebar-collapsed-header" v-bind="slotProps" /></template>
      <template v-if="$slots['sidebar-footer']" #footer="slotProps"><slot name="sidebar-footer" v-bind="slotProps" /></template>
      <template v-if="$slots['sidebar-footer-leading']" #footer-leading="slotProps"><slot name="sidebar-footer-leading" v-bind="slotProps" /></template>
      <template v-if="$slots['sidebar-footer-content']" #footer-content="slotProps"><slot name="sidebar-footer-content" v-bind="slotProps" /></template>
      <template v-if="$slots['sidebar-footer-trailing']" #footer-trailing="slotProps"><slot name="sidebar-footer-trailing" v-bind="slotProps" /></template>
      <template v-if="$slots['sidebar-collapsed-footer']" #collapsed-footer="slotProps"><slot name="sidebar-collapsed-footer" v-bind="slotProps" /></template>
      <template v-if="$slots['sidebar-collapsed-footer-content']" #collapsed-footer-content="slotProps"><slot name="sidebar-collapsed-footer-content" v-bind="slotProps" /></template>
      <template v-if="$slots['sidebar-account-menu']" #account-menu="menuProps"><slot name="sidebar-account-menu" v-bind="menuProps" /></template>
      <template v-if="hasNavItemSlot" #item="itemSlot"><slot name="nav-item" v-bind="itemSlot" /></template>
      <template #bottom><slot name="sidebar" :dashboard="dashboard" /></template>
    </DashboardSidebar>

    <div class="dashboard-main-wrap">
      <header v-if="$slots['page-header']" class="dashboard-page-header">
        <slot name="page-header" :dashboard="dashboard" />
      </header>
      <header v-else class="dashboard-header">
        <slot name="account" :dashboard="dashboard">
          <div v-if="pageTitle" class="dashboard-page-title-group">
            <h1 class="dashboard-page-title">{{ pageTitle }}</h1>
            <p v-if="pageSubtitle" class="dashboard-page-subtitle">{{ pageSubtitle }}</p>
          </div>
          <div v-else class="dashboard-account" :aria-label="accountName || title">
            <span v-if="accountInitials" class="dashboard-avatar" aria-hidden="true">{{ accountInitials }}</span>
            <span v-else class="dashboard-wordmark">{{ title }}</span>
            <span v-if="accountName" class="dashboard-account-name">{{ accountName }}</span>
          </div>
        </slot>
        <div class="dashboard-header-actions">
          <button type="button" class="dashboard-icon-button" aria-label="Search" :aria-expanded="dashboard.searchOpen.value" @click="dashboard.openSearch()">
            <CrosswayaIcon.Search :size="20" />
          </button>
          <button type="button" class="dashboard-icon-button" aria-label="Notifications" :aria-expanded="dashboard.notificationsOpen.value" @click="dashboard.openNotifications()">
            <CrosswayaIcon.Bell :size="20" />
          </button>
        </div>
      </header>

      <section v-if="dashboard.searchOpen.value" class="dashboard-utility-panel" aria-label="Search panel">
        <slot name="search" :dashboard="dashboard"><p>Search is not connected yet.</p></slot>
        <button type="button" class="dashboard-close" aria-label="Close search" @click="dashboard.closeSearch()"><CrosswayaIcon.X :size="18" /></button>
      </section>
      <section v-if="dashboard.notificationsOpen.value" class="dashboard-utility-panel" aria-label="Notifications panel">
        <slot name="notifications" :dashboard="dashboard"><p>Notifications are not connected yet.</p></slot>
        <button type="button" class="dashboard-close" aria-label="Close notifications" @click="dashboard.closeNotifications()"><CrosswayaIcon.X :size="18" /></button>
      </section>

      <main id="crosswaya-dashboard-content" class="dashboard-content" tabindex="-1">
        <slot name="before-summary" :dashboard="dashboard" />
        <section v-if="showSummary" class="dashboard-summary" :class="{ 'dashboard-summary--default': !$slots.summary }" :aria-label="summaryLabel">
          <slot name="summary" :dashboard="dashboard">
            <div class="dashboard-summary-top">
              <span class="dashboard-eyebrow">{{ summaryLabel }}</span>
              <span v-if="summaryTrend" class="dashboard-trend">{{ summaryTrend }}</span>
            </div>
            <div class="dashboard-summary-value" aria-live="polite">
              {{ dashboard.balancesHidden.value ? '••••••' : summaryValue ?? 'Unavailable' }}
            </div>
            <button
              v-if="summaryValue != null"
              type="button"
              class="dashboard-privacy"
              :aria-label="dashboard.balancesHidden.value ? 'Show balances' : 'Hide balances'"
              :aria-pressed="dashboard.balancesHidden.value"
              @click="dashboard.setBalancesHidden(!dashboard.balancesHidden.value)"
            >
              <CrosswayaIcon.EyeOff v-if="dashboard.balancesHidden.value" :size="18" />
              <CrosswayaIcon.Eye v-else :size="18" />
            </button>
          </slot>
          <div v-if="dashboard.actions.length" class="dashboard-actions" aria-label="Quick actions">
            <button
              v-for="action in dashboard.actions"
              :key="action.id"
              type="button"
              :disabled="dashboard.busyAction.value !== null"
              :aria-busy="dashboard.busyAction.value === action.id || undefined"
              @click="dashboard.runAction(action.id)"
            >
              <component :is="CrosswayaIcon[action.icon]" :size="17" />
              <span>{{ action.label }}</span>
            </button>
          </div>
        </section>

        <div v-if="dashboard.actionError.value" class="dashboard-action-error" role="alert">
          <slot name="action-error" :error="dashboard.actionError.value" :dashboard="dashboard">
            This action is unavailable. Check its current status before trying again.
          </slot>
          <button type="button" aria-label="Dismiss action error" @click="dashboard.clearActionError()"><CrosswayaIcon.X :size="16" /></button>
        </div>

        <section v-if="$slots.insight" class="dashboard-insight" aria-label="Insight">
          <slot name="insight" :dashboard="dashboard" />
        </section>

        <div v-if="dashboard.tabs.length" class="dashboard-tabs" role="tablist" aria-label="Dashboard views">
          <button
            v-for="(tab, index) in dashboard.tabs"
            :id="`${tabId}-tab-${index}`"
            :key="tab.id"
            :ref="el => { if (el) tabButtons[index] = el as HTMLButtonElement }"
            type="button"
            role="tab"
            :aria-selected="dashboard.activeTab.value === tab.id"
            :aria-controls="`${tabId}-panel-${index}`"
            :tabindex="dashboard.activeTab.value === tab.id ? 0 : -1"
            @click="selectTab(index)"
            @keydown="onTabKeydown($event, index)"
          >{{ tab.label }}</button>
        </div>

        <template v-if="dashboard.tabs.length">
          <section
            v-for="(tab, index) in dashboard.tabs"
            :id="`${tabId}-panel-${index}`"
            :key="tab.id"
            role="tabpanel"
            :aria-labelledby="`${tabId}-tab-${index}`"
            :hidden="dashboard.activeTab.value !== tab.id"
            tabindex="0"
            class="dashboard-panel"
          >
            <slot :name="tab.id" :dashboard="dashboard" />
          </section>
        </template>
        <div v-else class="dashboard-panel" :class="{ 'dashboard-panel--cards': contentSurface === 'card' }">
          <slot name="content" :dashboard="dashboard">
            <component v-if="activeDestinationItem?.kind !== 'action' && activeDestinationItem?.component" :is="activeDestinationItem.component" :dashboard="dashboard" />
          </slot>
        </div>
      </main>

      <nav v-if="dashboard.destinations.length" class="dashboard-bottom-nav" :aria-label="`${title} sections`">
        <button
          v-for="destination in mobilePrimaryDestinations"
          :key="destination.id"
          type="button"
          :aria-current="dashboard.activeDestination.value === destination.id ? 'page' : undefined"
          @click="dashboard.navigate(destination.id)"
        >
          <component :is="CrosswayaIcon[destination.icon]" :size="20" />
          <span>{{ destination.label }}</span>
          <span v-if="destination.badge != null && destination.badge !== ''" class="dashboard-bottom-nav__badge">{{ destination.badge }}</span>
        </button>
        <button
          v-if="hasMobileOverflow"
          type="button"
          :aria-current="mobileOverflowDestinations.some(destination => destination.id === dashboard.activeDestination.value) ? 'page' : undefined"
          :aria-expanded="mobileOverflowOpen"
          aria-haspopup="dialog"
          @click="mobileOverflowOpen = true"
        >
          <CrosswayaIcon.EllipsisVertical :size="20" />
          <span>More</span>
        </button>
      </nav>

      <BottomSheet
        v-if="hasMobileOverflow"
        v-model:open="mobileOverflowOpen"
        title="More pages"
        description="Choose a section to open."
      >
        <nav class="dashboard-overflow-list" aria-label="More dashboard sections">
          <button
            v-for="destination in mobileOverflowDestinations"
            :key="destination.id"
            type="button"
            :aria-current="dashboard.activeDestination.value === destination.id ? 'page' : undefined"
            @click="navigateFromMobileOverflow(destination.id)"
          >
            <component :is="CrosswayaIcon[destination.icon]" :size="20" aria-hidden="true" />
            <span>{{ destination.label }}</span>
            <span v-if="destination.badge != null && destination.badge !== ''" class="dashboard-bottom-nav__badge">{{ destination.badge }}</span>
            <CrosswayaIcon.Check v-if="dashboard.activeDestination.value === destination.id" :size="18" aria-hidden="true" />
          </button>
        </nav>
      </BottomSheet>
    </div>
  </div>
</template>

<style scoped>
.dashboard-skip{position:absolute;left:12px;top:-100px;z-index:20;background:var(--surface);padding:10px;border-radius:12px}
.dashboard-skip:focus{top:12px}
.dashboard-shell{display:flex;width:100%;height:100dvh;min-height:100dvh;overflow:hidden;background:var(--canvas);color:var(--ink)}
.dashboard-sidebar{display:none;height:100dvh;min-height:0;flex:none;overflow:hidden}
.dashboard-main-wrap{display:flex;min-width:0;height:100dvh;min-height:0;flex:1;flex-direction:column;overflow:hidden}
.dashboard-header,.dashboard-page-header{position:relative;z-index:5;display:flex;box-sizing:border-box;width:100%;min-height:var(--cw-dashboard-header-height,68px);flex:none;align-items:center;justify-content:space-between;border-bottom:1px solid var(--line);background:var(--surface)}
.dashboard-header{padding:0 24px}
.dashboard-page-header{padding:0}
.dashboard-page-title{margin:0;font-size:25px;font-weight:650;letter-spacing:-.04em;line-height:1.1}
.dashboard-page-title-group{display:grid;min-width:0;gap:4px}
.dashboard-page-subtitle{margin:0;color:var(--muted);font-size:12px;line-height:1.35}
.dashboard-account{display:flex;align-items:center;gap:12px}
.dashboard-avatar{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:var(--accent-soft);color:var(--accent);font-size:13px;font-weight:700}
.dashboard-wordmark{font-size:20px;font-weight:700}
.dashboard-account-name{font-size:14px;font-weight:600}
.dashboard-header-actions{display:flex;gap:8px}
.dashboard-icon-button{display:grid;width:44px;height:44px;place-items:center;border:1px solid var(--line);border-radius:50%;background:var(--surface);color:var(--ink);cursor:pointer}
.dashboard-content{display:grid;width:100%;min-width:0;min-height:0;flex:1;gap:18px;overflow-y:auto;overscroll-behavior:contain;padding:16px 24px calc(96px + env(safe-area-inset-bottom))}
.dashboard-summary{position:relative}
.dashboard-summary--default{padding:20px;border:1px solid var(--line);border-radius:16px;background:var(--surface)}
.dashboard-insight{border:1px solid var(--line);border-radius:16px;background:var(--surface)}
.dashboard-summary-top{display:flex;align-items:center;justify-content:space-between;padding-right:42px}
.dashboard-eyebrow{color:var(--muted);font-size:12px}
.dashboard-trend{padding:3px 8px;border-radius:999px;background:var(--mint);color:var(--mint-ink);font-size:12px;font-weight:600}
.dashboard-summary-value{margin:8px 0 16px;font-size:clamp(26px,5vw,36px);font-weight:650;letter-spacing:-1.2px;line-height:1.2;font-variant-numeric:tabular-nums}
.dashboard-privacy{position:absolute;top:15px;right:15px;display:grid;width:36px;height:36px;place-items:center;border:0;border-radius:50%;background:var(--subtle);cursor:pointer}
.dashboard-actions{display:flex;flex-wrap:wrap;gap:8px}
.dashboard-actions button{display:flex;min-height:44px;align-items:center;gap:8px;padding:0 14px;border:1px solid var(--line);border-radius:999px;background:var(--surface);color:var(--ink);font-size:14px;cursor:pointer}
.dashboard-actions button:disabled{opacity:.5;cursor:wait}
.dashboard-insight{padding:20px}
.dashboard-tabs{display:flex;gap:4px;padding:4px;border-radius:999px;background:var(--subtle)}
.dashboard-tabs button{min-height:44px;flex:1;border:0;border-radius:999px;background:transparent;color:var(--muted);cursor:pointer}
.dashboard-tabs button[aria-selected="true"]{background:var(--surface);color:var(--ink);font-weight:600}
.dashboard-panel{display:grid;gap:16px}
.dashboard-panel[hidden]{display:none}
.dashboard-panel--cards>*{padding:20px;border:1px solid var(--line);border-radius:16px;background:var(--surface)}
.dashboard-action-error{display:flex;align-items:center;gap:12px;padding:12px 16px;border:1px solid var(--danger);border-radius:12px;background:var(--danger-soft);color:var(--danger);font-size:14px}
.dashboard-action-error button,.dashboard-close{margin-left:auto;border:0;background:transparent;color:inherit;cursor:pointer}
.dashboard-utility-panel{position:relative;width:100%;flex:none;margin:0;padding:14px 48px 14px 18px;border-top:1px solid var(--line);border-bottom:1px solid var(--line);background:var(--surface)}
.dashboard-utility-panel p{margin:0}
.dashboard-close{position:absolute;top:14px;right:14px}
.dashboard-bottom-nav{position:fixed;z-index:10;right:0;bottom:0;left:0;display:flex;justify-content:space-around;gap:4px;padding:8px max(12px,env(safe-area-inset-left)) calc(8px + env(safe-area-inset-bottom));border-top:1px solid var(--line);background:var(--surface)}
.dashboard-bottom-nav button{display:grid;min-width:54px;min-height:44px;align-content:center;justify-items:center;gap:2px;border:0;background:transparent;color:var(--muted);font-size:11px;cursor:pointer}
.dashboard-bottom-nav button[aria-current="page"]{color:var(--accent);font-weight:700}
.dashboard-bottom-nav__badge{display:inline-flex;min-width:18px;justify-content:center;padding:1px 5px;border-radius:999px;background:var(--accent-soft);color:var(--accent);font-size:9px;font-weight:700;line-height:1.4}
.dashboard-overflow-list{display:grid;gap:6px;padding-bottom:env(safe-area-inset-bottom)}
.dashboard-overflow-list button{display:flex;min-height:52px;align-items:center;gap:12px;padding:0 12px;border:0;border-radius:12px;background:transparent;color:var(--ink);font:inherit;text-align:left;cursor:pointer}
.dashboard-overflow-list button span{flex:1}
.dashboard-overflow-list button:hover,.dashboard-overflow-list button:focus-visible{background:var(--subtle);outline:none}
.dashboard-overflow-list button[aria-current="page"]{background:var(--accent-soft);color:var(--accent);font-weight:650}
@media(min-width:760px){
  .dashboard-sidebar{display:flex}
  .dashboard-content{padding:16px 24px 40px}
  .dashboard-bottom-nav{display:none}
}
@media(max-width:1050px){.dashboard-header{padding-inline:20px}.dashboard-content{padding-inline:20px}}
@media(max-width:759px){.dashboard-header{padding-inline:16px}.dashboard-content{gap:14px;padding:14px 16px calc(96px + env(safe-area-inset-bottom))}}
@media(max-width:420px){.dashboard-bottom-nav{justify-content:space-between;padding-inline:5px}.dashboard-bottom-nav button{min-width:0;flex:1;font-size:10px}}
</style>
