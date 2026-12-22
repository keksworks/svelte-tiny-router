<script lang="ts">
  import {activePath, init, type RenderableComponent, type RouterContext} from './index'
  import {derived, get, writable} from 'svelte/store'
  import {onMount, setContext} from 'svelte'
  import Route from './Route.svelte'

  let {routes = {}, matchedPath = $bindable(undefined), noMatch = undefined}: {
    routes?: Record<string, {component: RenderableComponent}>
    matchedPath?: string
    noMatch?: RenderableComponent
  } = $props()

  onMount(init)

  const registered = new Map<string, RegExp>()
  const registryChanged = writable(0)

  function compilePath(path: string) {
    return new RegExp('^' + path.replace(/(^|\/):([^\/]+)/g, '$1(?<$2>[^/]+)').replace(/(^|\/)\*([^\/]+)/g, '($1(?<$2>.*))?') + '$')
  }

  function select(path: string) {
    for (const [routePath, pattern] of registered) {
      const matched = path.match(pattern)
      if (matched) return {path: routePath, params: matched.groups ?? {}}
    }
  }

  const selected = derived([activePath, registryChanged], ([path]) => select(path))

  function reselect(changed: RegExp) {
    if (changed.test(get(activePath))) registryChanged.update(n => n + 1)
  }

  const ctx: RouterContext = {
    registerRoute(path: string) {
      const pattern = compilePath(path)
      registered.delete(path)
      registered.set(path, pattern)
      reselect(pattern)
      return () => {
        if (registered.get(path) === pattern) {
          registered.delete(path)
          reselect(pattern)
        }
      }
    },
    selected,
  }
  setContext<RouterContext>('router', ctx)

  $effect(() => selected.subscribe(route => matchedPath = route?.path))
</script>

{#each Object.entries(routes) as [path, props]}
  <Route {path} {...props}/>
{/each}

<slot/>

{#if noMatch}
  <Route component={noMatch}/>
{/if}
