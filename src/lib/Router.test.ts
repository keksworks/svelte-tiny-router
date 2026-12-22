import {beforeEach} from 'vitest'
import {cleanup} from '@testing-library/svelte'

beforeEach(() => {
  cleanup()
  history.replaceState({}, '', '/')
})

import {fireEvent, render} from '@testing-library/svelte'
import RouterTest from './test/RouterTest.svelte'
import RouterMatchTest from './test/RouterMatchTest.svelte'
import NoMatchTest from './test/NoMatchTest.svelte'
import SwitchTest from './test/SwitchTest.svelte'
import {switched} from './test/switched'
import {navigate, Router, type RouterContext} from './index'
import {getContext, tick} from 'svelte'

test('render and navigate', async () => {
  const {container} = render(RouterTest)
  expect(container.innerHTML).toContain('Home Page')
  await fireEvent.click(container.querySelector('a')!)
  expect(container.innerHTML).toContain('About Page')
  navigate('/user/42')
  await tick()
  expect(container.innerHTML).toContain('User 42')
})

test('single route matching - concrete route should not match parameterized route', async () => {
  const {container} = render(RouterMatchTest)

  // Test concrete route /app/new
  navigate('/app/new')
  await tick()
  expect(container.innerHTML).toContain('New App Page')
  expect(container.innerHTML).not.toContain('App Detail')
  expect(container.innerHTML).not.toContain('App Wildcard')

  // Test parameterized route /app/:id
  navigate('/app/123')
  await tick()
  expect(container.innerHTML).toContain('App Detail 123')
  expect(container.innerHTML).not.toContain('New App Page')
  expect(container.innerHTML).not.toContain('App Wildcard')

  // Test wildcard route /app/*rest
  navigate('/app/some/deep/path')
  await tick()
  expect(container.innerHTML).toContain('App Wildcard some/deep/path')
  expect(container.innerHTML).not.toContain('New App Page')
  expect(container.innerHTML).not.toContain('App Detail')

  // Test not found route
  navigate('/nonexistent')
  await tick()
  expect(container.innerHTML).toContain('404 Not Found')
  expect(container.innerHTML).not.toContain('Home Page')
  expect(container.innerHTML).not.toContain('App Detail')

  // Test wildcard matches without the wildcard part
  navigate('/app')
  await tick()
  expect(container.innerHTML).toContain('App Wildcard')
  expect(container.innerHTML).not.toContain('New App Page')
  expect(container.innerHTML).not.toContain('App Detail')
})

test('noMatch prop only renders when no route matches', async () => {
  const {container} = render(NoMatchTest)
  navigate('/')
  await tick()

  // Home route matches - noMatch should NOT render
  expect(container.innerHTML).toContain('Home Page')
  expect(container.innerHTML).not.toContain('404 Not Found')

  // Navigate to non-existent route - noMatch SHOULD render
  navigate('/missing')
  await tick()
  expect(container.innerHTML).toContain('404 Not Found')
  expect(container.innerHTML).not.toContain('Home Page')

  // Navigate back to home - noMatch should NOT render again
  navigate('/')
  await tick()
  expect(container.innerHTML).toContain('Home Page')
  expect(container.innerHTML).not.toContain('404 Not Found')
})

test('concrete route registered after a parameterized one wins after route set is switched', async () => {
  switched.set(false)
  const {container} = render(SwitchTest)
  navigate('/app/new')
  await tick()
  expect(container.innerHTML).toContain('Generic new')

  switched.set(true)
  await tick()
  navigate('/app/new')
  await tick()
  expect(container.innerHTML).toContain('New App Page')

  switched.set(false)
  await tick()
  navigate('/app/new')
  await tick()
  expect(container.innerHTML).toContain('Generic new')
})

test('route is reselected only when a route matching the current path is added or removed', () => {
  navigate('/')
  let router!: RouterContext
  render(Router, {noMatch: (() => {router = getContext('router')}) as any})
  const onSelected = vi.fn()
  router.selected.subscribe(onSelected)

  const unregister = router.registerRoute('/')
  expect(onSelected).toHaveBeenLastCalledWith({path: '/', params: {}})

  onSelected.mockClear()
  router.registerRoute('/other')()
  expect(onSelected).not.toHaveBeenCalled()

  unregister()
  expect(onSelected).toHaveBeenLastCalledWith(undefined)
})
