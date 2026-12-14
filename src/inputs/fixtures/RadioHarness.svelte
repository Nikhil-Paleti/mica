<script lang="ts">
  import RadioGroup, { type RadioOption } from "../RadioGroup.svelte";

  let { onkey }: { onkey?: (key: string) => void } = $props();
  const options: RadioOption[] = [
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
