<script lang="ts">
  import DateField from "../DateField.svelte";
  import TimeField from "../TimeField.svelte";

  let {
    date = $bindable<string | undefined>(),
    time = $bindable<string | undefined>(),
  }: { date?: string; time?: string } = $props();
</script>

<DateField label="Due date" bind:value={date} locale="en-US" />
<TimeField label="Start" bind:value={time} />
<p>date {date ?? "none"} time {time ?? "none"}</p>
