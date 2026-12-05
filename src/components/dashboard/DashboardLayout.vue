<script lang="ts">
export interface DashboardLayoutProps {
  accountName?: string
  accountInitials?: string
  summaryLabel?: string
  summaryValue?: string | null
  summaryTrend?: string
  title?: string
}
</script>

<script lang="ts" setup>
import { ref, useId } from 'vue'
import { CrosswayaIcon } from '../../icons/CrosswayaIcon'
import { useDashboard } from '../../composables/dashboard'

withDefaults(defineProps<DashboardLayoutProps>(), {
  title: 'Crosswaya',
  summaryLabel: 'Overview',
})

const dashboard = useDashboard()
const tabId = useId()
const tabButtons = ref<HTMLButtonElement[]>([])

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
</script>

<template>
  <a class="dashboard-skip" href="#crosswaya-dashboard-content">Skip to dashboard content</a>
  <div class="dashboard-shell">
    <aside v-if="dashboard.destinations.length" class="dashboard-sidebar" :aria-label="`${title} navigation`">
      <div class="dashboard-brand">{{ title }}</div>
      <nav class="dashboard-side-links" :aria-label="`${title} sections`">
        <button
          v-for="destination in dashboard.destinations"
          :key="destination.id"
          type="button"
          :aria-current="dashboard.activeDestination.value === destination.id ? 'page' : undefined"
          @click="dashboard.navigate(destination.id)"
        >
          <component :is="CrosswayaIcon[destination.icon]" :size="20" />
          <span>{{ destination.label }}</span>
        </button>
      </nav>
      <slot name="sidebar" :dashboard="dashboard" />
    </aside>

    <div class="dashboard-main-wrap">
      <header class="dashboard-header">
        <slot name="account" :dashboard="dashboard">
          <div class="dashboard-account" :aria-label="accountName || title">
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
        <section class="dashboard-summary" :aria-label="summaryLabel">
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
        <div v-else class="dashboard-panel"><slot name="content" :dashboard="dashboard" /></div>
      </main>

      <nav v-if="dashboard.destinations.length" class="dashboard-bottom-nav" :aria-label="`${title} sections`">
        <button
          v-for="destination in dashboard.destinations"
          :key="destination.id"
          type="button"
          :aria-current="dashboard.activeDestination.value === destination.id ? 'page' : undefined"
          @click="dashboard.navigate(destination.id)"
        >
          <component :is="CrosswayaIcon[destination.icon]" :size="20" />
          <span>{{ destination.label }}</span>
        </button>
      </nav>
    </div>
  </div>
</template>

<style scoped>
.dashboard-skip{position:absolute;left:12px;top:-100px;z-index:20;background:var(--surface);padding:10px;border-radius:12px}.dashboard-skip:focus{top:12px}
.dashboard-shell{min-height:100dvh;background:var(--canvas);color:var(--ink);display:flex}
.dashboard-sidebar{display:none;width:236px;flex:none;background:var(--color-sidebar);border-right:1px solid var(--line);padding:28px 16px}
.dashboard-brand{font-size:20px;font-weight:700;padding:0 12px 28px}.dashboard-side-links{display:grid;gap:4px}.dashboard-side-links button{width:100%;display:flex;align-items:center;gap:12px;border:0;border-radius:12px;padding:12px;background:transparent;text-align:left;color:var(--muted);cursor:pointer}.dashboard-side-links button[aria-current="page"]{background:var(--accent-soft);color:var(--accent);font-weight:700}
.dashboard-main-wrap{min-width:0;flex:1}.dashboard-header,.dashboard-content{width:min(100%,960px);margin-inline:auto}.dashboard-header{display:flex;align-items:center;justify-content:space-between;padding:20px 16px 12px}.dashboard-account{display:flex;align-items:center;gap:12px}.dashboard-avatar{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:linear-gradient(120deg,var(--color-avatar-start),var(--color-avatar-middle) 62%,var(--color-avatar-end));color:var(--color-avatar-foreground);font-size:13px;font-weight:700}.dashboard-wordmark{font-weight:700;font-size:20px}.dashboard-account-name{font-size:14px;font-weight:600}.dashboard-header-actions{display:flex;gap:8px}.dashboard-icon-button{width:44px;height:44px;display:grid;place-items:center;border:1px solid var(--line);border-radius:50%;background:var(--surface);color:var(--ink);cursor:pointer}
.dashboard-content{display:grid;gap:16px;padding:0 16px 104px}.dashboard-summary,.dashboard-insight,.dashboard-panel>*{background:var(--surface);border:1px solid var(--line);border-radius:20px;box-shadow:var(--shadow)}.dashboard-summary{position:relative;padding:20px}.dashboard-summary-top{display:flex;justify-content:space-between;align-items:center;padding-right:42px}.dashboard-eyebrow{font-size:12px;color:var(--muted)}.dashboard-trend{border-radius:999px;background:var(--mint);color:var(--mint-ink);font-size:12px;font-weight:600;padding:3px 8px}.dashboard-summary-value{font-size:clamp(26px,5vw,36px);font-weight:650;letter-spacing:-1.2px;line-height:1.2;margin:8px 0 16px;font-variant-numeric:tabular-nums}.dashboard-privacy{position:absolute;right:15px;top:15px;width:36px;height:36px;border:0;border-radius:50%;background:var(--subtle);display:grid;place-items:center;cursor:pointer}.dashboard-actions{display:flex;flex-wrap:wrap;gap:8px}.dashboard-actions button{display:flex;align-items:center;gap:8px;min-height:44px;padding:0 14px;border:1px solid var(--line);border-radius:999px;background:var(--color-sidebar);color:var(--ink);cursor:pointer;font-size:14px}.dashboard-actions button:disabled{opacity:.5;cursor:wait}
.dashboard-insight{padding:20px}.dashboard-tabs{display:flex;background:var(--subtle);border-radius:999px;padding:4px;gap:4px}.dashboard-tabs button{flex:1;min-height:44px;border:0;border-radius:999px;background:transparent;color:var(--muted);cursor:pointer}.dashboard-tabs button[aria-selected="true"]{background:var(--surface);color:var(--ink);font-weight:600;box-shadow:var(--shadow)}.dashboard-panel{display:grid;gap:16px}.dashboard-panel[hidden]{display:none}.dashboard-panel>*{padding:20px}.dashboard-action-error{display:flex;align-items:center;gap:12px;padding:12px 16px;border:1px solid var(--danger);border-radius:12px;background:var(--danger-soft);color:var(--danger);font-size:14px}.dashboard-action-error button,.dashboard-close{margin-left:auto;border:0;background:transparent;cursor:pointer;color:inherit}.dashboard-utility-panel{position:relative;width:min(calc(100% - 32px),928px);margin:0 auto 16px;padding:16px 48px 16px 16px;background:var(--surface);border:1px solid var(--line);border-radius:16px}.dashboard-utility-panel p{margin:0}.dashboard-close{position:absolute;right:14px;top:14px}
.dashboard-bottom-nav{position:fixed;z-index:10;bottom:0;left:0;right:0;display:flex;justify-content:space-around;gap:4px;padding:8px max(12px,env(safe-area-inset-left)) calc(8px + env(safe-area-inset-bottom));background:var(--surface);border-top:1px solid var(--line)}.dashboard-bottom-nav button{min-width:54px;min-height:44px;display:grid;justify-items:center;align-content:center;gap:2px;border:0;background:transparent;color:var(--muted);font-size:11px;cursor:pointer}.dashboard-bottom-nav button[aria-current="page"]{color:var(--accent);font-weight:700}
@media(min-width:760px){.dashboard-sidebar{display:block}.dashboard-header{padding:32px 28px 16px}.dashboard-content{padding:0 28px 48px;gap:20px}.dashboard-bottom-nav{display:none}.dashboard-summary{padding:28px}.dashboard-insight{padding:24px}}
</style>
