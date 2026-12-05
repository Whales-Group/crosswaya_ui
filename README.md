# Crosswaya UI

The canonical Vue 3 component library for Crosswaya's separate web applications.

Import components and composables from `crosswaya-ui`, and import
`crosswaya-ui/tokens.css` in each application's entry stylesheet. The CSS
contains the Guide tokens and the utility styles used by the components.

The package is built in Vite library mode and emits ES modules and TypeScript
declarations. `npm run build` verifies both outputs. Release tags use
semantic versions; consumers should pin a tag and update deliberately.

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
