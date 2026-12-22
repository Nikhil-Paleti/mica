<script lang="ts">
  import DurationPicker from "../DurationPicker.svelte";

  let {
    value = $bindable(),
    dayMinutes,
    inline,
    labelWidth,
    onchange,
  }: {
    value?: number;
    dayMinutes?: number;
    inline?: boolean;
    labelWidth?: string;
    onchange?: (value: number | undefined) => void;
  } = $props();
</script>

<DurationPicker
  label="Estimate"
  bind:value
  {dayMinutes}
  {inline}
  {labelWidth}
  {onchange}
/>
<output data-testid="echo">{value ?? "none"}</output>
<button type="button" onclick={() => (value = 75)}>Set 75</button>
