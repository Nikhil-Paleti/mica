<script lang="ts">
  import { untrack } from "svelte";
  import Switcher, {
    type SwitcherItem,
    type SwitcherSeparator,
  } from "../Switcher.svelte";

  let {
    onchange,
    start = "home",
  }: { onchange?: (value: string) => void; start?: string } = $props();
  const items: (SwitcherItem | SwitcherSeparator)[] = [
    { value: "all", label: "Everything", icon: "layers" },
    { separator: true },
    { value: "home", label: "Home", hint: "HOM", color: "green" },
    { value: "studio", label: "Studio", hint: "STU", color: "purple" },
    { value: "old", label: "Old place", disabled: true },
  ];
  let value = $state(untrack(() => start));
</script>

<Switcher {items} bind:value label="Switch place" heading="Places" {onchange} />
<p>value {value}</p>
