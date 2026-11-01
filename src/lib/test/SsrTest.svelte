<script lang="ts">
  import {Route, Router} from '../index'
</script>

<Router>
  <Route path="/">
    <h1>Default Home Page</h1>
  </Route>
  <Route path="/et">
    <h1>Estonian Home Page</h1>
  </Route>
  <Route path="/blog/*path" let:path>
    <h1>Blog {path}</h1>
  </Route>
</Router>
