<script lang="ts">
  import { RadioGroup, type RadioOption } from "../../src";
  import Section from "./Section.svelte";

  const plans: RadioOption[] = [
    {
      value: "free",
      label: "Free",
      description: "One space, up to 3 projects.",
    },
    {
      value: "pro",
      label: "Pro",
      description: "Unlimited spaces and history.",
    },
    {
      value: "team",
      label: "Team",
      description: "Shared workspaces. Coming soon.",
      disabled: true,
    },
  ];
  const sizes: RadioOption[] = [
    { value: "s", label: "Small" },
    { value: "m", label: "Medium" },
    { value: "l", label: "Large" },
  ];
  let plan = $state("pro");
  let size = $state<string>();
</script>

<Section
  title="RadioGroup"
  note="With descriptions and a disabled option; horizontal with nothing chosen yet."
>
  <div class="v3-stack">
    <RadioGroup label="Plan" options={plans} bind:value={plan} />
    <RadioGroup
      label="Density"
      options={sizes}
      bind:value={size}
      orientation="horizontal"
    />
    <span class="v3-muted">Plan {plan}, density {size ?? "not chosen"}</span>
  </div>
</Section>
