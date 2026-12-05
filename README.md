# Crosswaya UI

The canonical Vue 3 component library for Crosswaya's separate web applications.

Import components and composables from `crosswaya-ui`, and import
`crosswaya-ui/tokens.css` in each application's entry stylesheet. The CSS
contains the Guide tokens and the utility styles used by the components.

The package is built in Vite library mode and emits ES modules and TypeScript
declarations. `npm run build` verifies both outputs. Release tags use
semantic versions; consumers should pin a tag and update deliberately.

## Icons

`CrosswayaIcon` is the only icon registry for Vue apps. It contains the 2,176
local Lucide 1.87.0 geometries embedded in the Crosswaya interactive design
system. Names use PascalCase and the source geometry/license are kept in
`src/icons/`. `crosswaya_mobile` carries the same geometries as native SVG
assets with Dart lower camel case names; its dashboard remains independent.
Each Vue member is a component:

```vue
<script setup lang="ts">
import { CrosswayaIcon } from 'crosswaya-ui'
</script>
<template>
  <CrosswayaIcon.Bell :size="20" label="Notifications" />
  <CrosswayaIcon.Search :size="20" />
</template>
```

Provide `label` when an icon itself conveys meaning. Decorative icons are
hidden from assistive technology; label the enclosing button instead.

## Dashboard

`DashboardLayout` follows the mobile reference's order: account header,
summary, quick actions, insight, tabs, then content. It adapts to a sidebar on
larger screens. The provider owns navigation, active tab, privacy, search,
notifications, action loading and errors. Inner components can access these
through `useDashboard()` or narrower hooks.

```vue
<script setup lang="ts">
import {
  createDashboardController, DashboardLayout, DashboardProvider,
} from 'crosswaya-ui'

const dashboard = createDashboardController({
  destinations: [{ id: 'home', label: 'Home', icon: 'House' }],
  tabs: [{ id: 'transactions', label: 'Transactions' }],
  actions: [{ id: 'send', label: 'Send', icon: 'Send' }],
  onNavigate: async id => { /* route to a real destination */ },
  onAction: async id => { /* invoke the reviewed feature flow */ },
})
</script>
<template>
  <DashboardProvider :controller="dashboard">
    <DashboardLayout account-initials="JB" summary-label="Net worth" :summary-value="null">
      <template #transactions><p>No connected transactions yet.</p></template>
    </DashboardLayout>
  </DashboardProvider>
</template>
```

The layout displays “Unavailable” when a summary value is absent. It never
invents a balance. Actions with no handler report an unavailable state. Failed
actions remain failed and are never retried by the controller; callers must
resolve uncertain financial outcomes using their backend contract.

`v0.1.0` is the first package snapshot on the GitHub remote. Each app pins a
release tag for installs and production builds. During `vite` development,
the apps resolve this sibling repository's `src/` directly when it exists,
so component and token changes appear without a package reinstall.

For a release, commit component changes first, then run `npm run prep` for a
patch version or `npm run prep -- 0.2.0` for an explicit version. The command
checks that the tree is clean, updates the package version and lockfile, builds,
commits the version bump, and creates a local `vX.Y.Z` tag. Push the branch and
tag separately, then deliberately update each app's pinned Git reference.
# crosswaya_ui

## Components

The package exports 43 additional controls alongside the original base and
dashboard components. Import them directly from `crosswaya-ui`:

- Buttons: `IconButton`, `ButtonGroup`, `ToggleButton`, `SplitButton`.
- Fields: `Label`, `TextField`, `SearchField`, `PasswordField`, `Textarea`,
  `NumberField`, `Checkbox`, `Radio`, `Switch`, `Slider`, `FieldGroup`,
  `Select`, `MultiSelect`, `Combobox`, `OtpField`, `FileUpload`.
- Overlays: `Popover`, `Modal`, `DropdownMenu`, `Drawer`, `BottomSheet`,
  `AlertDialog`, `Tooltip`, `ContextMenu`.
- Feedback: `ToastProvider`, `Alert`, `Banner`, `EmptyState`, `Skeleton`,
  `Spinner`, `ProgressBar`.
- Display, navigation and data: `Divider`, `Chip`, `Tag`, `Breadcrumbs`,
  `Pagination`, `Accordion`, `Stepper`, `DataTable`.

`Button` supports `appearance="filled|outline|soft|ghost|link"` and
`variant="primary|secondary|tertiary|neutral|destructive|danger"`, plus icon,
size, shape and loading props. Its enabled hover state highlights the border
with the primary accent. Use `IconButton` with a required accessible `label`.

Fields with a `label` prop render the shared `Label`. `Select` is a Crosswaya
listbox with custom options and keyboard navigation; it does not use the
operating system menu. `DropdownMenu` also renders `Label` when `showLabel` is
true, including when the caller provides a custom trigger.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Button, Select, Modal } from 'crosswaya-ui'
const region = ref<string | null>(null)
const open = ref(false)
</script>
<template>
  <Select id="region" v-model="region" label="Region"
    :options="[{ value: 'ng', label: 'Nigeria' }, { value: 'gh', label: 'Ghana' }]" />
  <Button appearance="outline" @click="open = true">Open details</Button>
  <Modal v-model:open="open" title="Details" description="Review before saving">
    <div style="min-height: 900px">Long form content</div>
    <template #footer><Button @click="open = false">Save</Button></template>
  </Modal>
</template>
```

`Modal` uses a shared overlay stack for Escape, outside click, focus return,
focus containment and body scroll lock. Its header and footer stay in place;
only its body scrolls. `Drawer`, `BottomSheet` and the legacy `Dialog` use the
same modal implementation. `Popover` provides the anchored overlay for select
and dropdown controls.

## Toasts

Wrap a view in `ToastProvider` and call `useToast()` from a descendant. The
provider accepts `position="top-right|top-center|bottom-right|bottom-center"`.
On narrow screens, toasts move above the bottom safe area and fill the usable
width. Up to three remain visible; replaced toasts animate out. Durations are
optional, and the timer pauses on hover or keyboard focus. Use `Toast` directly
with `v-model:open` for custom content, icon and action slots.

```vue
<script setup lang="ts">
import { ToastProvider, useToast, Button } from 'crosswaya-ui'
const toast = useToast() // call inside a component rendered by ToastProvider
function saved() {
  toast.show({ title: 'Saved', message: 'Your changes are ready.', tone: 'success', duration: 4500 })
}
</script>
<template><Button @click="saved">Save</Button></template>
```
