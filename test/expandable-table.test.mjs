import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createRenderer, defineComponent, h, nextTick } from 'vue'
import { DataTable } from '../dist/index.js'

function node(type, text = '') { return { type, text, props: {}, style: { display: '' }, children: [], parent: null } }
function remove(child) {
  if (!child.parent) return
  const siblings = child.parent.children
  const index = siblings.indexOf(child)
  if (index >= 0) siblings.splice(index, 1)
  child.parent = null
}
const renderer = createRenderer({
  createElement: type => node(type),
  createText: text => node('#text', text),
  createComment: text => node('#comment', text),
  setText: (element, text) => { element.text = text },
  setElementText: (element, text) => { element.text = text; element.children = [] },
  patchProp: (element, key, _old, value) => { element.props[key] = value },
  insert(child, parent, anchor) {
    remove(child)
    const index = anchor ? parent.children.indexOf(anchor) : -1
    if (index < 0) parent.children.push(child)
    else parent.children.splice(index, 0, child)
    child.parent = parent
  },
  remove,
  parentNode: child => child.parent,
  nextSibling: child => child.parent?.children[child.parent.children.indexOf(child) + 1] ?? null,
})
function findAll(root, predicate) {
  return [...(predicate(root) ? [root] : []), ...root.children.flatMap(child => findAll(child, predicate))]
}

test('expanded row slots open independently and expose accessible controls', async () => {
  const root = node('root')
  const app = renderer.createApp(defineComponent({
    setup: () => () => h(DataTable, {
      columns: [{ key: 'name', label: 'Customer' }],
      rows: [{ id: 'a', name: 'Ada' }, { id: 'b', name: 'Ben' }],
      rowKey: 'id', expansionLabel: row => 'Evidence for ' + row.name,
    }, { 'expanded-row': ({ row }) => h('span', { 'data-evidence': row.id }, row.name) }),
  }))
  app.mount(root)
  const buttons = findAll(root, item => item.type === 'button' && item.props['aria-label']?.startsWith('Evidence for'))
  assert.equal(buttons.length, 2)
  assert.equal(buttons[0].props['aria-expanded'], false)
  assert.equal(findAll(root, item => item.props['data-evidence']).length, 0)
  buttons[0].props.onClick()
  await nextTick()
  assert.equal(buttons[0].props['aria-expanded'], true)
  assert.equal(buttons[1].props['aria-expanded'], false)
  assert.equal(findAll(root, item => item.props['data-evidence'] === 'a').length, 1)
  assert.equal(findAll(root, item => item.props.id === buttons[0].props['aria-controls']).length, 1)
  buttons[0].props.onClick()
  await nextTick()
  assert.equal(findAll(root, item => item.props['data-evidence']).length, 0)
  app.unmount()
})
