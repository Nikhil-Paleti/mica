<script lang="ts">
  import Accordion, { type AccordionItem } from "../Accordion.svelte";

  let { multiple = false }: { multiple?: boolean } = $props();
  const items: AccordionItem[] = [
    { value: "sync", title: "Sync" },
    { value: "offline", title: "Offline" },
    { value: "teams", title: "Teams", disabled: true },
    { value: "export", title: "Export" },
  ];
  let open = $state<string[]>([]);
</script>

<Accordion {items} bind:open {multiple}>
  {#snippet content(item)}Body of {item.value}{/snippet}
</Accordion>
<p>open {open.join(",") || "none"}</p>
