<script lang="ts">
  import Checkbox from "../Checkbox.svelte";
  import Switch from "../Switch.svelte";

  let {
    done = $bindable(false),
    some = $bindable(true),
    sync = $bindable(false),
  } = $props();
</script>

<Checkbox bind:checked={done} shape="round">Buy milk</Checkbox>
<Checkbox bind:indeterminate={some} aria-label="Select all" />
<Switch bind:checked={sync} description="Keeps a copy on this device">
  Work offline
</Switch>
<Switch disabled aria-label="Locked" />
<p>done {done} some {some} sync {sync}</p>
