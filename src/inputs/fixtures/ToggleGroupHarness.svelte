<script lang="ts">
  import ToggleGroup from "../ToggleGroup.svelte";
  import type { Option } from "../../utils/option";

  const views: Option[] = [
    { value: "list", label: "List", icon: "list" },
    { value: "board", label: "Board", icon: "board" },
    { value: "calendar", label: "Calendar", icon: "calendar", disabled: true },
  ];
  const days: Option[] = [
    { value: "mon", label: "Mon" },
    { value: "tue", label: "Tue" },
  ];
  let view = $state("list");
  let on = $state<string[]>([]);
</script>

<ToggleGroup label="View" items={views} bind:value={view} iconOnly />
<ToggleGroup label="Repeat on" items={days} bind:value={on} />
<p>view {view || "none"}, on {on.join(",") || "none"}</p>
