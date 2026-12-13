<script lang="ts">
  import Popover from "../Popover.svelte";

  let { onkey }: { onkey?: (key: string) => void } = $props();
  let open = $state(false);
</script>

<svelte:window onkeydown={(event) => onkey?.(event.key)} />
<Popover label="Project settings" bind:open>
  {#snippet trigger(props)}<button {...props}>Edit project</button>{/snippet}
  {#snippet children({ close })}
    <label>Name <input /></label>
    <button onclick={close}>Done</button>
  {/snippet}
</Popover>
<p>open {open}</p>
