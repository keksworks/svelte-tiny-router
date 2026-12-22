<script lang="ts">
  import {Router} from '../index'
  import {switched} from './switched'
  import GenericRoutes from './GenericRoutes.svelte'
  import ConcreteRoutes from './ConcreteRoutes.svelte'
</script>

<Router>
  <svelte:component this={$switched ? ConcreteRoutes : GenericRoutes}/>
</Router>
