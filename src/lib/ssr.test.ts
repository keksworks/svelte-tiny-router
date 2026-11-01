// @vitest-environment node
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {afterAll, beforeAll} from 'vitest'
import {createServer, type ViteDevServer} from 'vite'
import {svelte} from '@sveltejs/vite-plugin-svelte'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

let server: ViteDevServer

beforeAll(async () => {
  // module-level `location.pathname` in index.ts is read when modules are loaded
  globalThis.location = {pathname: '/'} as Location
  server = await createServer({
    root,
    configFile: false,
    appType: 'custom',
    server: {middlewareMode: true},
    plugins: [svelte()],
  })
})

afterAll(() => server?.close())

async function renderSsr(url: string) {
  const {render} = await server.ssrLoadModule('svelte/server')
  const {activePath} = await server.ssrLoadModule('/src/lib/index.ts')
  const {default: App} = await server.ssrLoadModule('/src/lib/test/SsrTest.svelte')
  activePath.set(url)
  return await render(App) as {body: string}
}

test('renders route matched after a non-matching route was registered', async () => {
  const {body} = await renderSsr('/et')
  expect(body).toContain('Estonian Home Page')
  expect(body).not.toContain('Default Home Page')
})

test('renders route added in a loop after others', async () => {
  const {body} = await renderSsr('/blog/et/article')
  expect(body).toContain('Blog et/article')
})

test('renders default route when it matches', async () => {
  const {body} = await renderSsr('/')
  expect(body).toContain('Default Home Page')
})
