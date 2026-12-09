import { inject, provide, readonly, ref, type InjectionKey, type Ref } from 'vue'
import type { Component } from 'vue'
import type { CrosswayaIconName } from '../icons/CrosswayaIcon'

interface DashboardDestinationBase {
  id: string
  label: string
  icon: CrosswayaIconName
  section?: string
  sectionCollapsible?: boolean
  sectionDividerBefore?: boolean
  badge?: string | number
}

export interface DashboardPageDestination extends DashboardDestinationBase {
  kind?: 'page'
  component?: Component
}

export interface DashboardActionDestination extends DashboardDestinationBase {
  kind: 'action'
  action: () => void | Promise<void>
}

export type DashboardDestination = DashboardPageDestination | DashboardActionDestination

export interface DashboardSidebarItemSlotProps {
  item: DashboardDestination
  active: boolean
  navigate: () => void
}

export interface DashboardAction {
  id: string
  label: string
  icon: CrosswayaIconName
}

export interface DashboardTab {
  id: string
  label: string
}

export interface DashboardControllerOptions {
  destinations?: DashboardDestination[]
  tabs?: DashboardTab[]
  actions?: DashboardAction[]
  initialDestination?: string
  initialTab?: string
  balancesHidden?: boolean
  onNavigate?: (id: string) => void | Promise<void>
  onAction?: (id: string) => void | Promise<void>
  onSearch?: () => void | Promise<void>
  onNotifications?: () => void | Promise<void>
}

export interface DashboardController {
  destinations: readonly DashboardDestination[]
  tabs: readonly DashboardTab[]
  actions: readonly DashboardAction[]
  activeDestination: Readonly<Ref<string>>
  activeTab: Readonly<Ref<string>>
  balancesHidden: Readonly<Ref<boolean>>
  busyAction: Readonly<Ref<string | null>>
  actionError: Readonly<Ref<unknown | null>>
  searchOpen: Readonly<Ref<boolean>>
  notificationsOpen: Readonly<Ref<boolean>>
  navigate: (id: string) => Promise<boolean>
  setActiveDestination: (id: string) => boolean
  selectTab: (id: string) => void
  setBalancesHidden: (hidden: boolean) => void
  runAction: (id: string) => Promise<boolean>
  openSearch: () => Promise<boolean>
  closeSearch: () => void
  openNotifications: () => Promise<boolean>
  closeNotifications: () => void
  clearActionError: () => void
}

export function createDashboardController(options: DashboardControllerOptions = {}): DashboardController {
  const destinations = Object.freeze([...(options.destinations ?? [])])
  const tabs = Object.freeze([...(options.tabs ?? [])])
  const actions = Object.freeze([...(options.actions ?? [])])
  const activeDestination = ref(options.initialDestination ?? destinations[0]?.id ?? '')
  const activeTab = ref(options.initialTab ?? tabs[0]?.id ?? '')
  const balancesHidden = ref(options.balancesHidden ?? false)
  const busyAction = ref<string | null>(null)
  const actionError = ref<unknown | null>(null)
  const searchOpen = ref(false)
  const notificationsOpen = ref(false)

  function setActiveDestination(id: string): boolean {
    const destination = destinations.find(item => item.id === id)
    if (!destination || destination.kind === 'action') return false
    activeDestination.value = id
    return true
  }

  async function navigate(id: string): Promise<boolean> {
    const destination = destinations.find(item => item.id === id)
    if (!destination) return false
    try {
      if (destination.kind === 'action') {
        await destination.action()
        return true
      }
      await options.onNavigate?.(id)
      setActiveDestination(id)
      return true
    } catch (error) {
      actionError.value = error
      return false
    }
  }

  function selectTab(id: string) {
    if (tabs.some(tab => tab.id === id)) activeTab.value = id
  }

  async function runAction(id: string): Promise<boolean> {
    if (!actions.some(action => action.id === id) || busyAction.value !== null) return false
    actionError.value = null
    if (!options.onAction) {
      actionError.value = new Error(`Action "${id}" is not connected.`)
      return false
    }
    busyAction.value = id
    try {
      await options.onAction(id)
      return true
    } catch (error) {
      actionError.value = error
      return false
    } finally {
      busyAction.value = null
    }
  }

  async function openSearch(): Promise<boolean> {
    try {
      await options.onSearch?.()
      searchOpen.value = true
      return true
    } catch (error) {
      actionError.value = error
      return false
    }
  }

  async function openNotifications(): Promise<boolean> {
    try {
      await options.onNotifications?.()
      notificationsOpen.value = true
      return true
    } catch (error) {
      actionError.value = error
      return false
    }
  }

  return {
    destinations, tabs, actions,
    activeDestination: readonly(activeDestination),
    activeTab: readonly(activeTab),
    balancesHidden: readonly(balancesHidden),
    busyAction: readonly(busyAction),
    actionError: readonly(actionError),
    searchOpen: readonly(searchOpen),
    notificationsOpen: readonly(notificationsOpen),
    navigate, setActiveDestination, selectTab,
    setBalancesHidden: hidden => { balancesHidden.value = hidden },
    runAction, openSearch,
    closeSearch: () => { searchOpen.value = false },
    openNotifications,
    closeNotifications: () => { notificationsOpen.value = false },
    clearActionError: () => { actionError.value = null },
  }
}

const dashboardKey: InjectionKey<DashboardController> = Symbol('CrosswayaDashboard')

export function provideDashboard(controller: DashboardController): DashboardController {
  provide(dashboardKey, controller)
  return controller
}

export function useDashboard(): DashboardController {
  const controller = inject(dashboardKey)
  if (!controller) throw new Error('Dashboard components must be inside DashboardProvider.')
  return controller
}

export function useDashboardNavigation() {
  const { destinations, activeDestination, navigate, setActiveDestination } = useDashboard()
  return { destinations, activeDestination, navigate, setActiveDestination }
}

export function useDashboardTabs() {
  const { tabs, activeTab, selectTab } = useDashboard()
  return { tabs, activeTab, selectTab }
}

export function useDashboardActions() {
  const { actions, busyAction, actionError, runAction, clearActionError } = useDashboard()
  return { actions, busyAction, actionError, runAction, clearActionError }
}

export function useDashboardPrivacy() {
  const { balancesHidden, setBalancesHidden } = useDashboard()
  return { balancesHidden, setBalancesHidden }
}
