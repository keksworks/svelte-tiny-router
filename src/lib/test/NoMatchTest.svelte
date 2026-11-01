<script lang="ts">
  import {Route, Router} from '../index'
  import NotFound from './NotFound.svelte'
</script>

<Router noMatch={NotFound}>
  <Route path="/">
    <h1>Home Page</h1>
  </Route>
</Router>