<!-- Renders a component with `bind:ref` and reports what it binds, for the
     tests that render every component by name. -->
<script lang="ts">
  import type { Component } from "svelte";

  let {
    component: C,
    onref,
    ...props
  }: {
    component: Component<Record<string, unknown>>;
    onref: (ref: unknown) => void;
    [key: string]: unknown;
  } = $props();

  let ref = $state<unknown>(null);
  $effect(() => onref(ref));
</script>

<C bind:ref {...props} />
