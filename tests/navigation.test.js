import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ADMIN_MENU, MAIN_MENU, ACCOUNT_MENU, menuFor, plannedRoutes } from '../src/constants/navigation.js'

const paths = (items) => items.map((item) => item.to)

test('guest sees the multi-hotel menu and no admin or account menu', () => {
  const menu = menuFor(undefined)
  assert.deepEqual(paths(menu.main), ['/hotels', '/destinations', '/services'])
  assert.deepEqual(menu.admin, [])
  assert.deepEqual(menu.account, [])
})

test('each role sees only the screens its routes allow', () => {
  assert.deepEqual(paths(menuFor('CUSTOMER').main), ['/hotels', '/destinations', '/services', '/bookings', '/notifications'])
  assert.deepEqual(menuFor('CUSTOMER').admin, [])
  assert.ok(paths(menuFor('RECEPTIONIST').main).includes('/reception'))
  assert.ok(!paths(menuFor('RECEPTIONIST').main).includes('/bookings'))
  assert.deepEqual(menuFor('RECEPTIONIST').admin, [])
  assert.deepEqual(paths(menuFor('ADMIN').admin), paths(ADMIN_MENU))
  for (const role of ['CUSTOMER', 'RECEPTIONIST', 'ADMIN'])
    assert.deepEqual(paths(menuFor(role).account), ['/account', '/account/password'])
})

test('planned entries keep the same guard as their menu visibility', () => {
  const byPath = Object.fromEntries(plannedRoutes().map((item) => [item.to, item.access]))
  assert.deepEqual(byPath['/notifications'], ['CUSTOMER'])
  for (const finished of ['/admin/rooms', '/admin/hotels', '/admin/room-types', '/admin/accounts', '/admin/partners', '/hotels', '/destinations', '/services', '/account', '/account/password'])
    assert.equal(byPath[finished], undefined, `${finished} is a finished screen, not a planned route`)
})

test('menu paths are unique and planned entries explain what they will do', () => {
  const all = [...MAIN_MENU, ...ADMIN_MENU, ...ACCOUNT_MENU]
  assert.equal(new Set(paths(all)).size, all.length)
  for (const item of all.filter((entry) => !entry.ready)) assert.ok(item.description, item.to)
})
