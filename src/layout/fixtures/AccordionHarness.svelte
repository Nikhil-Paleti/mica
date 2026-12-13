<script lang="ts">
  import Accordion, { type AccordionItem } from "../Accordion.svelte";

  let { multiple = false }: { multiple?: boolean } = $props();
  const items: AccordionItem[] = [
    { value: "sync", label: "Sync" },
    { value: "offline", label: "Offline" },
    { value: "teams", label: "Teams", disabled: true },
    // The 0.12 name, still read until 0.14.
    { value: "export", title: "Export" },
  ];
  let open = $state<string[]>([]);
</script>

<Accordion {items} bind:open {multiple}>
  {#snippet content(item)}Body of {item.value}{/snippet}
</Accordion>
<p>open {open.join(",") || "none"}</p>
