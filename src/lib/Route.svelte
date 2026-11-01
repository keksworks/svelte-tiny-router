<script lang="ts">
  import {type RenderableComponent, type RouterContext} from './index'
  import Spinner from './Spinner.svelte'
  import {getContext, onDestroy} from 'svelte'

  let {path = '', component = undefined}: {
    path?: string
    component?: RenderableComponent
  } = $props()

  const {registerRoute, selected} = getContext<RouterContext>('router')
  onDestroy(registerRoute(path))
</script>

{#if $selected?.path === path || (!path && !$selected)}
  {@const params = $selected?.params ?? {}}
  {#if $$slots.default}
    <slot {...params}/>
  {:else if component instanceof Promise}
    {#await component}
      <Spinner/>
    {:then comp}
      <svelte:component this={comp.default} {...params}/>
    {/await}
  {:else}
    <svelte:component this={component} {...params}/>
  {/if}
{/if}
