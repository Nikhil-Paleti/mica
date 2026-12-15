<script lang="ts">
  import { untrack } from "svelte";
  import Switcher, {
    type SwitcherAction,
    type SwitcherItem,
    type SwitcherSeparator,
  } from "../Switcher.svelte";

  let {
    onchange,
    start = "home",
    empty = false,
    actions,
  }: {
    onchange?: (value: string) => void;
    start?: string;
    empty?: boolean;
    actions?: SwitcherAction[];
  } = $props();
  const all: (SwitcherItem | SwitcherSeparator)[] = [
    { value: "all", label: "Everything", icon: "layers" },
    { separator: true },
    { value: "home", label: "Home", hint: "HOM", color: "green" },
    { value: "studio", label: "Studio", hint: "STU", color: "purple" },
    { value: "old", label: "Old place", disabled: true },
  ];
  const items = $derived(empty ? [] : all);
  let value = $state(untrack(() => start));
</script>

<Switcher
  {items}
  bind:value
  label="Switch place"
  heading="Places"
  {actions}
  {onchange}
/>
<p>value {value}</p>
