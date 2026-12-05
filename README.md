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
