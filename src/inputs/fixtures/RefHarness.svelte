<script lang="ts">
  import Sheet from "../../overlays/Sheet.svelte";
  import TextField from "../TextField.svelte";

  let field: HTMLInputElement | HTMLTextAreaElement | null = $state(null);
  let sheet: HTMLElement | null = $state(null);
  let open = $state(false);
</script>

<TextField label="Title" bind:ref={field} />
<button type="button" onclick={() => field?.focus()}>Focus title</button>
<button type="button" onclick={() => (open = true)}>Open</button>
<span data-testid="sheet">{sheet ? sheet.className : "none"}</span>
<Sheet bind:open bind:ref={sheet} title="Details">
  <p>Body</p>
</Sheet>
