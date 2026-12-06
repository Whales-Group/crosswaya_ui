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
  `NumberField`, `Checkbox`, `Radio`, `Switch`, `Slider`, `FieldGroup`,
  `Select`, `MultiSelect`, `Combobox`, `OtpField`, `FileUpload`.
- Overlays: `Popover`, `Modal`, `DropdownMenu`, `Drawer`, `BottomSheet`,
  `AlertDialog`, `Tooltip`, `ContextMenu`.
- Feedback: `ToastProvider`, `Alert`, `Banner`, `EmptyState`, `Skeleton`,
  `Spinner`, `ProgressBar`.
- Display, navigation and data: `Divider`, `Chip`, `Tag`, `Breadcrumbs`,
  `Pagination`, `Accordion`, `Stepper`, `DataTable`.
- Icons: `CrosswayaIcon`.
- Dashboard: `DashboardProvider`, `DashboardLayout`, `DashboardSidebar`,
  `createDashboardController`, and the `useDashboard*` composables.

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
import { createDashboardController, DashboardLayout, DashboardProvider } from 'crosswaya-ui'
const dashboard = createDashboardController({
  destinations: [{ id: 'home', label: 'Home', icon: 'House' }],
  tabs: [{ id: 'transactions', label: 'Transactions' }],
  actions: [{ id: 'send', label: 'Send', icon: 'Send' }],
  onNavigate: async id => { /* connect to your router */ },
  onAction: async id => { /* connect to your application flow */ },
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

An absent summary value is displayed as unavailable. Wire actions and
navigation to application behavior rather than leaving demo handlers in place.
