<script lang="ts">
  import { Accordion, type AccordionItem } from "../../src";
  import Section from "./Section.svelte";

  const items: AccordionItem[] = [
    { value: "sync", title: "How does sync work?" },
    { value: "offline", title: "Can I use it offline?" },
    { value: "export", title: "How do I export my data?" },
    { value: "teams", title: "Team workspaces (coming soon)", disabled: true },
  ];
  const answers: Record<string, string> = {
    sync: "Changes save on this device first, then sync in the background whenever you're online.",
    offline:
      "Yes. Everything works offline, and edits merge when you reconnect.",
    export: "Settings, then Export. You get one JSON file with everything.",
  };
  let open = $state(["sync"]);
</script>

<Section
  title="Accordion"
  note="One open at a time; the last is disabled. Arrow keys move between titles."
>
  <div style="max-width: 520px">
    <Accordion {items} bind:open>
      {#snippet content(item)}{answers[item.value]}{/snippet}
    </Accordion>
  </div>
</Section>
