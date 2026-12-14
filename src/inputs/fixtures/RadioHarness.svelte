<script lang="ts">
  import RadioGroup from "../RadioGroup.svelte";
  import type { Option } from "../../utils/option";

  let { onkey }: { onkey?: (key: string) => void } = $props();
  const options: Option[] = [
    { value: "free", label: "Free", description: "One space" },
    { value: "pro", label: "Pro" },
    { value: "team", label: "Team", disabled: true },
    { value: "org", label: "Org" },
  ];
  let value = $state<string>();
</script>

<svelte:window onkeydown={(event) => onkey?.(event.key)} />
<RadioGroup label="Plan" {options} bind:value name="plan" />
<p>value {value ?? "none"}</p>
