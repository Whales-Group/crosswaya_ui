import './tokens.css'

export { CrosswayaIcon } from './icons/CrosswayaIcon'
export type { CrosswayaIconName, CrosswayaIconProps } from './icons/CrosswayaIcon'
export { default as DashboardProvider } from './components/dashboard/DashboardProvider.vue'
export { default as DashboardLayout } from './components/dashboard/DashboardLayout.vue'
export { default as DashboardSidebar } from './components/dashboard/DashboardSidebar.vue'
export type { DashboardSidebarProps, DashboardSidebarSection } from './components/dashboard/DashboardSidebar.vue'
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

// Shared controls, fields, overlays, feedback, navigation and data views.
export { default as IconButton } from './components/base/IconButton.vue'
export { default as ButtonGroup } from './components/base/ButtonGroup.vue'
export { default as ToggleButton } from './components/base/ToggleButton.vue'
export { default as SplitButton } from './components/base/SplitButton.vue'
export { default as Label } from './components/forms/Label.vue'
export { default as TextField } from './components/forms/TextField.vue'
export { default as SearchField } from './components/forms/SearchField.vue'
export { default as PasswordField } from './components/forms/PasswordField.vue'
export { default as Textarea } from './components/forms/Textarea.vue'
export { default as NumberField } from './components/forms/NumberField.vue'
export { default as Checkbox } from './components/forms/Checkbox.vue'
export { default as Radio } from './components/forms/Radio.vue'
export { default as Switch } from './components/forms/Switch.vue'
export { default as Slider } from './components/forms/Slider.vue'
export { default as FieldGroup } from './components/forms/FieldGroup.vue'
export { default as Select } from './components/forms/Select.vue'
export { default as MultiSelect } from './components/forms/MultiSelect.vue'
export { default as Combobox } from './components/forms/Combobox.vue'
export { default as OtpField } from './components/forms/OtpField.vue'
export { default as FileUpload } from './components/forms/FileUpload.vue'
export { default as Popover } from './components/overlay/Popover.vue'
export { default as Modal } from './components/overlay/Modal.vue'
export { default as DropdownMenu } from './components/overlay/DropdownMenu.vue'
export { default as Drawer } from './components/overlay/Drawer.vue'
export { default as BottomSheet } from './components/overlay/BottomSheet.vue'
export { default as AlertDialog } from './components/overlay/AlertDialog.vue'
export { default as Tooltip } from './components/overlay/Tooltip.vue'
export { default as ContextMenu } from './components/overlay/ContextMenu.vue'
export { default as ToastProvider } from './components/feedback/ToastProvider.vue'
export { default as Alert } from './components/feedback/Alert.vue'
export { default as Banner } from './components/feedback/Banner.vue'
export { default as EmptyState } from './components/feedback/EmptyState.vue'
export { default as Skeleton } from './components/feedback/Skeleton.vue'
export { default as Spinner } from './components/feedback/Spinner.vue'
export { default as ProgressBar } from './components/feedback/ProgressBar.vue'
export { default as Divider } from './components/display/Divider.vue'
export { default as Chip } from './components/display/Chip.vue'
export { default as Tag } from './components/display/Tag.vue'
export { default as Breadcrumbs } from './components/navigation/Breadcrumbs.vue'
export { default as Pagination } from './components/navigation/Pagination.vue'
export { default as Accordion } from './components/navigation/Accordion.vue'
export { default as Stepper } from './components/navigation/Stepper.vue'
export { default as DataTable } from './components/data/DataTable.vue'
export { useOverlayEngine, useFloatingPosition } from './composables/overlayEngine'
export type { OverlayOptions, FloatingPlacement } from './composables/overlayEngine'
export { createToastController, provideToast, useToast } from './composables/toast'
export type { ToastOptions, ToastEntry, ToastController } from './composables/toast'
export type { ButtonVariant, ButtonAppearance } from './components/base/Button.vue'
export type { SelectOption, SelectProps } from './components/forms/Select.vue'
export type { DropdownMenuItem, DropdownMenuProps } from './components/overlay/DropdownMenu.vue'
export type { ModalProps } from './components/overlay/Modal.vue'
export type { PopoverProps } from './components/overlay/Popover.vue'
export { default as SegmentedControl } from './components/base/SegmentedControl.vue'
export type { SegmentedOption, SegmentedControlProps } from './components/base/SegmentedControl.vue'
