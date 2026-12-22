<script lang="ts">
  import {Route} from '../index'
</script>

<Route path="/app/new">
  <h1>New App Page</h1>
</Route>
<Route path="/app/:id" let:id>
  <h1>Generic {id}</h1>
</Route>
