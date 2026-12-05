import assert from 'node:assert/strict'
import test from 'node:test'
import { createSSRApp, h } from 'vue'
import { renderToString } from '@vue/server-renderer'
import { Button, Select, TextField, DropdownMenu, Toast, createToastController } from '../dist/index.js'

async function render(component, props, slots) {
  return renderToString(createSSRApp({ render: () => h(component, props, slots) }))
}

test('button variants expose the intended states and accessible icon label', async () => {
  const markup = await render(Button, {
    appearance: 'outline', variant: 'primary', icon: 'Bell', iconOnly: true,
    ariaLabel: 'Notifications', loading: true,
  })
  assert.match(markup, /cw-button--outline/)
  assert.match(markup, /aria-label="Notifications"/)
  assert.match(markup, /aria-busy="true"/)
  assert.match(markup, /disabled/)
})

test('fields, select and dropdown render their shared label', async () => {
  const text = await render(TextField, { id: 'name', label: 'Full name' })
  const select = await render(Select, { id: 'region', label: 'Region', options: [] })
  const dropdown = await render(DropdownMenu, { id: 'actions', label: 'Actions', items: [] })
  for (const [markup, id, label] of [
    [text, 'name', 'Full name'], [select, 'region', 'Region'], [dropdown, 'actions', 'Actions'],
  ]) {
    assert.match(markup, new RegExp(`for="${id}"`))
    assert.match(markup, new RegExp(label))
  }
})

test('toast controller caps visible entries and supports actions and dismissal', async () => {
  const toast = createToastController(2)
  let actions = 0
  const first = toast.show({ message: 'One' })
  const second = toast.show({ message: 'Two', onAction: () => actions++ })
  toast.show({ message: 'Three' })
  assert.equal(toast.items.value.find(item => item.id === first)?.open, false)
  assert.equal(toast.items.value.filter(item => item.open).length, 2)
  toast.action(second)
  assert.equal(actions, 1)
  toast.dismiss(second)
  assert.equal(toast.items.value.find(item => item.id === second)?.open, false)
  await new Promise(resolve => setTimeout(resolve, 270))
  assert.equal(toast.items.value.some(item => item.id === first), false)
})

test('toast renders the shared alert appearance inside its overlay', async () => {
  const context = {}
  await renderToString(createSSRApp({ render: () => h(Toast, {
    title: 'Saved', message: 'Changes are ready', tone: 'success',
  }) }), context)
  assert.match(context.teleports.body, /cw-alert--success/)
  assert.match(context.teleports.body, /Saved/)
  assert.match(context.teleports.body, /Changes are ready/)
})
