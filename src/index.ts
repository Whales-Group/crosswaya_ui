import './tokens.css'

export { CrosswayaIcon } from './icons/CrosswayaIcon'
export type { CrosswayaIconName, CrosswayaIconProps } from './icons/CrosswayaIcon'
export { default as DashboardProvider } from './components/dashboard/DashboardProvider.vue'
export { default as DashboardLayout } from './components/dashboard/DashboardLayout.vue'
export type { DashboardLayoutProps } from './components/dashboard/DashboardLayout.vue'
export {
  createDashboardController, provideDashboard, useDashboard,
  useDashboardActions, useDashboardNavigation, useDashboardPrivacy, useDashboardTabs,
} from './composables/dashboard'
export type {
  DashboardAction, DashboardController, DashboardControllerOptions,
  DashboardDestination, DashboardTab,
} from './composables/dashboard'

export {
  BaseButton, BaseInput, BaseCard, BaseBadge,
  BaseTabs, BaseDialog, BaseToast, BaseAvatar,
  useConfirmModal,
} from './components/registry'

export { BaseButton as Button, BaseInput as Input, BaseCard as Card, BaseBadge as Badge,
  BaseTabs as Tabs, BaseDialog as Dialog, BaseToast as Toast, BaseAvatar as Avatar,
} from './components/registry'

export type { ButtonProps } from './components/base/Button.vue'
export type { InputProps } from './components/base/Input.vue'
export type { CardProps } from './components/base/Card.vue'
export type { BadgeProps } from './components/base/Badge.vue'
export type { TabItem, TabsProps } from './components/base/Tabs.vue'
export type { DialogProps } from './components/base/Dialog.vue'
export type { ToastProps } from './components/base/Toast.vue'
export type { AvatarProps } from './components/base/Avatar.vue'
export type { ConfirmModalOptions } from './composables/useConfirmModal'
