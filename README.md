# Crosswaya UI

The shared Vue 3 component library for Crosswaya applications. Components,
icons, dashboard helpers, overlays, and form controls are exported from the
`crosswaya-ui` package.

## Install

Install the package in a Vue 3 application:

```sh
npm install crosswaya-ui
```

For an application consuming the repository package before its npm release,
use the required Git tag or local package source configured by that app.

## Add the styles

Import the package theme before Tailwind and the package stylesheet from the
application's global stylesheet. `theme.css` exposes the design tokens to the
consumer's Tailwind compiler so it can generate utilities for app-owned markup;
`style.css` provides the runtime token values, library utilities, and component
styles. `tokens.css` remains an alias for the complete package stylesheet.

```css
/* src/style.css */
@import "crosswaya-ui/theme.css";
@import "crosswaya-ui/style.css";
@import "tailwindcss";
```

Import the app stylesheet from its entry point:

```ts
// src/main.ts
import './style.css'
```

The app can use Tailwind alongside Crosswaya UI. Its Tailwind setup should
include the app's own source files as usual; the library stylesheet already
contains the generated utilities required by Crosswaya UI components.

## Use components

Import only the components a view needs. Form fields use `v-model`; pass a
stable `id` and a visible `label` for each field.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Button, Combobox, FileUpload, Select, TextField } from 'crosswaya-ui'

const name = ref('')
const region = ref<string | null>(null)
const city = ref<string | null>(null)
const regions = [
  { value: 'ng', label: 'Nigeria' },
  { value: 'gh', label: 'Ghana' },
]
const cities = [
  { value: 'lagos', label: 'Lagos' },
  { value: 'accra', label: 'Accra' },
]
function save() {
  // Validate and submit the form with your application's API.
}
</script>

<template>
  <form @submit.prevent="save">
    <TextField id="name" v-model="name" label="Name" autocomplete="name" />
    <Select id="region" v-model="region" label="Region" :options="regions" />
    <Combobox id="city" v-model="city" label="City" :options="cities" />
    <FileUpload id="documents" label="Supporting documents" accept=".pdf" />
    <Button type="submit">Continue</Button>
  </form>
</template>
```

`save` is the application's submit handler. Add `error`, `helper`, `disabled`,
or `required` props to supported fields when the form state calls for them.
`Select` and `Combobox` take options shaped as `{ value, label }`; options can
also include `disabled` and `description`.

## Buttons

`Button` defaults to a filled primary action. Change its appearance or tone
with props; `IconButton` is intended for icon-only actions and requires a
visible accessible label through its `label` prop.

```vue
<script setup lang="ts">
import { Button, IconButton } from 'crosswaya-ui'
</script>
<template>
  <Button>Save</Button>
  <Button appearance="outline" variant="neutral">Cancel</Button>
  <Button appearance="soft" :loading="saving">Saving</Button>
  <IconButton icon="Bell" label="Notifications" />
</template>
```

`Button` appearances are `filled`, `outline`, `soft`, `ghost`, and `link`;
variants are `primary`, `secondary`, `tertiary`, `neutral`, `destructive`, and
`danger`. It also accepts `size`, `shape`, `icon`, `iconPosition`, `iconOnly`,
`fullWidth`, `disabled`, and `loading` props.

## Overlays and notifications

Use `v-model:open` for controlled overlays. Put persistent actions in the
footer slot so they remain visible while long modal content scrolls.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Button, Modal } from 'crosswaya-ui'
const open = ref(false)
</script>
<template>
  <Button @click="open = true">View details</Button>
  <Modal v-model:open="open" title="Details" description="Review the record">
    <p>Modal content goes here.</p>
    <template #footer>
      <Button appearance="outline" variant="neutral" @click="open = false">Close</Button>
      <Button @click="open = false">Done</Button>
    </template>
  </Modal>
</template>
```

For toast messages, place `ToastProvider` above the view that uses
`useToast()`. Call the composable from a descendant of that provider.

```vue
<script setup lang="ts">
import { Button, ToastProvider, useToast } from 'crosswaya-ui'
const toast = useToast()
</script>
<template>
  <ToastProvider>
    <Button @click="toast.show({ title: 'Saved', tone: 'success' })">Save</Button>
  </ToastProvider>
</template>
```

In practice, put the provider around the relevant application subtree and call
`useToast()` inside a child component rendered under it.

## Available exports

- Base: `Button`, `Input`, `Card`, `Badge`, `Tabs`, `Dialog`, `Toast`, `Avatar`.
- Buttons and controls: `IconButton`, `ButtonGroup`, `ToggleButton`,
  `SplitButton`, `SegmentedControl`.
- Forms: `Label`, `TextField`, `SearchField`, `PasswordField`, `Textarea`,
  `NumberField`, `Calendar`, `DatePicker`, `TimePicker`, `DateTimePicker`, `Checkbox`, `Radio`, `Switch`, `Slider`, `FieldGroup`,
  `Select`, `MultiSelect`, `Combobox`, `OtpField`, `FileUpload`.
- Overlays: `Popover`, `Modal`, `DropdownMenu`, `Drawer`, `BottomSheet`,
  `AlertDialog`, `Tooltip`, `ContextMenu`.
- Feedback: `ToastProvider`, `Alert`, `Banner`, `EmptyState`, `Skeleton`,
  `Spinner`, `ProgressBar`.
- Display, navigation and data: `Divider`, `Chip`, `Tag`, `Breadcrumbs`,
  `Pagination`, `Accordion`, `Stepper`, `DataTable`.
- Page content: `ContentLayout`, `ContentDetailLayout`, `ContentSearch`,
  `ContentOverview`, `ContentStatCard`, `ContentFilterPopover`,
  `ContentActionPopover`, `ContentEmptyState`.
- Icons: `CrosswayaIcon`.
- Dashboard: `DashboardProvider`, `DashboardLayout`, `DashboardSidebar`,
  `createDashboardController`, and the `useDashboard*` composables.

`Calendar`, `DatePicker`, and `TimePicker` work independently. `Calendar`
supports `single`, `range`, and `multiple` selection, plus day, month, and year
views. `DatePicker` wraps it in a `Popover`; `TimePicker` provides its own
Crosswaya-styled hour and minute picker, with optional 12- or 24-hour display.
It offers every minute by default. Set `step` in seconds for coarser choices;
`DateTimePicker.minuteStep` takes minutes and also defaults to 1. Date values
use `YYYY-MM-DD`, time values use `HH:mm`, and a range uses `[startDate,
endDate]` where either endpoint can be `null` while selecting.

`DateTimePicker` combines the shared `Calendar`, `TimePicker`, and `Popover`.
Its `v-model` is a local date-time string in `YYYY-MM-DDTHH:mm` form; it does
not convert the value to UTC.

`Avatar` accepts an image `src`, accessible `label`, and optional `initials`.
When the image URL is absent or fails to load, it displays the initials; when
initials are omitted, it derives them from the label. Use `size` to set the
avatar diameter in pixels.

```vue
<script setup lang="ts">
import { Avatar } from 'crosswaya-ui'
</script>

<template>
  <Avatar :src="admin.avatarUrl" :initials="admin.initials" :label="admin.displayName" :size="40" />
</template>
```

For account menus, `DropdownMenuItem.separatorBefore` inserts a horizontal
separator before an item, and `destructive` gives destructive actions the
danger color treatment.

`Popover` panels use 8px of inner padding by default. Set `panel-padding="0"`
when a composed popover should use the outer panel border without a second
inset frame.

`CommandSearch` opens with `⌘F` on Apple platforms and `Ctrl+F` elsewhere. It
groups searchable items into modules, functions, and views, supports quick
access items, and emits the selected item so the host app can navigate or run
an action. The host supplies the items and controls the open state with
`v-model:open`.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { CommandSearch, type CommandSearchItem } from 'crosswaya-ui'

const open = ref(false)
const items: CommandSearchItem[] = [
  { id: 'customers', label: 'Customers', category: 'module', description: 'Search customer records', quickAccess: true },
]
</script>

<template>
  <CommandSearch v-model:open="open" :items="items" @select="item => navigate(item.id)" />
</template>
```

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { DatePicker, DateTimePicker, TimePicker } from 'crosswaya-ui'

const transferAt = ref<string | null>(null)
const settlementRange = ref<[string | null, string | null]>([null, null])
const reminderTime = ref<string | null>('09:30')
</script>

<template>
  <DatePicker
    id="settlement-range"
    v-model="settlementRange"
    label="Settlement period"
    selection-mode="range"
  />
  <TimePicker
    id="reminder-time"
    v-model="reminderTime"
    label="Reminder time"
    :hour-cycle="12"
  />
  <DateTimePicker
    id="transfer-at"
    v-model="transferAt"
    label="Transfer date and time"
    helper="Choose when the transfer should be initiated."
  />
</template>
```

## Build and package verification

From this directory, run:

```sh
npm run build
npm run verify:package
```

The build checks TypeScript and produces ES modules, declarations, and the
production stylesheet under `dist/`. Package verification also checks that
the npm tarball contains the required outputs. Consumer apps should install a
published version deliberately and import `crosswaya-ui/style.css` as shown
above.

## Test the library locally

### Run the web gallery

From `crosswaya_web/`, run:

```sh
npm run dev
```

Without a local `.env` file, the gallery uses the installed `crosswaya-ui`
npm package. This workspace's ignored `.env` opts into the local UI checkout
for development. `npm run build` always uses the npm package.

### Configure a local checkout

Create an ignored `.env` in the consumer app directory with both values:

```dotenv
ENV=development
LOCAL_UI_PATH=/absolute/path/to/crosswaya_ui
```

Vite then aliases `crosswaya-ui` and its CSS to that checkout for the dev
server only. It does not change the app dependency or lockfile. Remove or
rename `.env` to use the installed package in dev. Local source mode is
intended for visual iteration; run `npm run verify:package` here to type-check
and package-build the library itself.

For another Vite app, use the same pattern: read `process.env.ENV` and
`process.env.LOCAL_UI_PATH` in `vite.config.ts`; add source aliases only when
`ENV === 'development'`; resolve the supplied path; and add the local source
to Vite's `server.fs.allow`. Throw a clear error if the path is missing or
does not contain `src/index.ts`. Never enable those aliases during `vite
build`.

### Verify the installed package

In `crosswaya_ui/` run:

```sh
npm run verify:package
```

In `crosswaya_web/`, run `npm run dev` to preview the npm package in the
browser and `npm run build` to verify the consumer production build. To test
an unpublished package artifact, run `npm pack` here and install the resulting
`.tgz` in a separate test app.

## Release and deploy

Crosswaya UI is a library, so deployment means publishing a version and
updating consumer applications. Increase `version` in `package.json`, verify
the package, commit the reviewed changes, and create a matching version tag.
After release and npm authentication, publish with:

```sh
npm whoami
npm run verify:package
npm publish --access public
```

The `prepublishOnly` script verifies the build and npm tarball again.
Consumers should update to the published npm version, reinstall dependencies,
and run their production build. Publishing a version to npm is a public,
non-reversible release action.

## Icons

`CrosswayaIcon` is the icon registry for Vue apps. Names use PascalCase. Give
an icon a `label` when it conveys meaning by itself; decorative icons are
hidden from assistive technology, so label the enclosing button instead.

```vue
<script setup lang="ts">
import { CrosswayaIcon } from 'crosswaya-ui'
</script>
<template>
  <CrosswayaIcon.Bell :size="20" label="Notifications" />
  <CrosswayaIcon.Search :size="20" />
</template>
```

## Dashboard

`DashboardLayout` adapts from a mobile account header to a larger-screen
sidebar. `DashboardProvider` shares navigation, active tab, privacy, search,
notifications, and action state with its descendants. Create a controller
with real application handlers:

```vue
<script setup lang="ts">
import { watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { createDashboardController, DashboardLayout, DashboardProvider } from 'crosswaya-ui'
const route = useRoute()
const router = useRouter()
const dashboard = createDashboardController({
  destinations: [
    { id: 'home', label: 'Home', icon: 'House' },
    { id: 'transactions', label: 'Transactions', icon: 'List' },
  ],
  initialDestination: typeof route.name === 'string' ? route.name : 'home',
  tabs: [{ id: 'transactions', label: 'Transactions' }],
  actions: [{ id: 'send', label: 'Send', icon: 'Send' }],
  onNavigate: async id => { await router.push({ name: id }) },
  onAction: async id => { /* connect to your application flow */ },
})
watch(() => route.name, name => {
  if (typeof name === 'string') dashboard.setActiveDestination(name)
}, { immediate: true })
</script>
<template>
  <DashboardProvider :controller="dashboard">
    <DashboardLayout header-height="68px" account-initials="JB" summary-label="Net worth" :summary-value="null">
      <template #transactions><p>No connected transactions yet.</p></template>
    </DashboardLayout>
  </DashboardProvider>
</template>
```

An absent summary value is displayed as unavailable. Wire actions and
navigation to application behavior rather than leaving demo handlers in place.
`header-height` accepts pixels as a number or any CSS length as a string; it
sets the minimum height for both dashboard header types. With Vue Router, use
`onNavigate: id => router.push({ name: id })` and call
`dashboard.setActiveDestination(id)` when browser back/forward changes the route.
Set `page-title` and optional `page-subtitle` for the built-in page heading.
Provide a `page-header` slot to replace the complete header with an application-
specific layout; the slot receives the dashboard controller.

Use `ContentLayout` when an individual page benefits from the same flexible
content frame. It stays separate from `DashboardLayout` and owns no routing,
data fetching, permissions, filtering, pagination, or mutations. The page title
belongs to the dashboard's page header; the content frame provides optional
centered search, right-aligned actions, statistics, filters, content, and a
footer. Each region is optional; use the slots that fit that page. The frame is
transparent by default so the page can place its stats cards and tables
directly; opt into a body surface only when that page needs one. Choose
`wide-aside`, `balanced`, or `stacked` when a page needs both a primary region
and an aside.

```vue
<script setup lang="ts">
import { ContentLayout, ContentSearch, ContentStatCard } from 'crosswaya-ui'
import { ref } from 'vue'

const search = ref('')
</script>

<template>
  <ContentLayout>
    <template #search><ContentSearch v-model="search" placeholder="Search records" /></template>
    <template #trailing><button type="button">Export</button></template>
    <template #stats>
      <ContentStatCard icon="Users" label="Customers" :value="120" />
    </template>
    <template #filters><!-- Page-owned filter controls. --></template>
    <template #default><!-- Page-owned table, list, or workflow. --></template>
    <template #footer><!-- Optional page-owned pagination or result summary. --></template>
  </ContentLayout>
</template>
```

`ContentDetailLayout` is an optional record-detail frame with a section rail.
The page owns the active section (`v-model:active-detail-id`), navigation data,
and detail content. It shares the same optional page header and surface settings
as `ContentLayout`; it does not choose routes or load the selected record.

`ContentOverview` composes a primary list with optional secondary and tertiary
regions and an optional footer row. Each primary item can be passive or provide
an `onClick` action; scoped `leading` and `trailing` slots customize item marks
and status content. Use `primary-action`, `secondary`, `tertiary`, and `footer`
slots for page-specific controls and panels.

Dashboard destinations can set `sectionDividerBefore` and `badge`. A page
destination can provide a Vue `component` for the layout’s default content
slot. Use an action destination (`kind: 'action'` with an `action` callback)
for commands such as opening a dialog; it runs without changing the active
page. `DashboardSidebar` also accepts explicit sections with `dividerBefore`
and `collapsible`, and `DashboardLayout` forwards a `nav-item` slot with
`item`, `active`, and `navigate` values when custom navigation rendering is
needed.

The sidebar header and account footer can be hidden independently in expanded
and collapsed modes with `show-sidebar-header`,
`show-sidebar-collapsed-header`, `show-sidebar-footer`, and
`show-sidebar-collapsed-footer`. The shared Crosswaya SVG is exported as
`CROSSWAYA_LOGO` (asset URL) and `CROSSWAYA_LOGO_SVG` (raw markup); the rail
expand button uses the shared logo by default. Pass `sidebar-logo-url` to use
another image. The sidebar width shifts smoothly while its rail and expanded
panel cross-fade; transitions are shortened when reduced motion is requested.
Replace a complete area with `sidebar-header`,
`sidebar-collapsed-header`, `sidebar-footer`, or
`sidebar-collapsed-footer`. Expanded header slots are available for
`sidebar-header-leading`, `sidebar-header-content`, and
`sidebar-header-trailing`; expanded footer slots are available for
`sidebar-footer-leading`, `sidebar-footer-content`, and
`sidebar-footer-trailing`. Use `sidebar-account-menu` to supply the account
menu content. Slot props provide title, account details, logo URL, and
expand/collapse/account-menu actions.
