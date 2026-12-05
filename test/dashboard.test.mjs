import assert from 'node:assert/strict'
import test from 'node:test'
import { createSSRApp, h } from 'vue'
import { renderToString } from '@vue/server-renderer'
import {
  CrosswayaIcon, DashboardLayout, DashboardProvider, createDashboardController,
} from '../dist/index.js'

test('guide icon registry includes the full catalog and accessible SVG', async () => {
  assert.equal(Object.keys(CrosswayaIcon).length, 2176)
  const markup = await renderToString(createSSRApp({
    render: () => h(CrosswayaIcon.Bell, { label: 'Notifications', size: 20 }),
  }))
  assert.match(markup, /aria-label="Notifications"/)
  assert.match(markup, /width="20"/)
  assert.match(markup, /M10\.268 21/)
})

test('dashboard actions do not imply success or retry on failure', async () => {
  let calls = 0
  const dashboard = createDashboardController({
    actions: [{ id: 'send', label: 'Send', icon: 'Send' }],
    onAction: async () => { calls++; throw new Error('Unknown transfer status') },
  })
  assert.equal(await dashboard.runAction('send'), false)
  assert.equal(calls, 1)
  assert.equal(dashboard.busyAction.value, null)
  assert.match(String(dashboard.actionError.value), /Unknown transfer status/)
  assert.equal(dashboard.balancesHidden.value, false)
  dashboard.setBalancesHidden(true)
  assert.equal(dashboard.balancesHidden.value, true)
})

test('dashboard renders the mobile sequence without invented financial values', async () => {
  const dashboard = createDashboardController({
    destinations: [{ id: 'home', label: 'Home', icon: 'House' }],
    tabs: [{ id: 'assets', label: 'Assets' }],
  })
  const app = createSSRApp({
    render: () => h(DashboardProvider, { controller: dashboard }, {
      default: () => h(DashboardLayout, {
        accountInitials: 'JB', summaryLabel: 'Net worth', summaryValue: null,
      }, { assets: () => h('p', 'No connected assets') }),
    }),
  })
  const html = await renderToString(app)
  assert.match(html, /Net worth/)
  assert.match(html, /Unavailable/)
  assert.match(html, /No connected assets/)
  assert.ok(html.indexOf('dashboard-summary') < html.indexOf('dashboard-tabs'))
})
