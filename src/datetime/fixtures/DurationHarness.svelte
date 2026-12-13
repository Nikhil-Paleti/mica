<script lang="ts">
  import DurationPicker from "../DurationPicker.svelte";

  let {
    value = $bindable(),
    dayMinutes,
    onchange,
  }: {
    value?: number;
    dayMinutes?: number;
    onchange?: (value: number | undefined) => void;
  } = $props();
</script>

<DurationPicker label="Estimate" bind:value {dayMinutes} {onchange} />
<output data-testid="echo">{value ?? "none"}</output>
<button type="button" onclick={() => (value = 75)}>Set 75</button>
