<script lang="ts">
  import TextField from "../TextField.svelte";

  let {
    error,
    description,
    disabled = false,
    required = false,
    multiline = false,
    hideLabel = false,
    value = $bindable(""),
  }: {
    error?: string;
    description?: string;
    disabled?: boolean;
    required?: boolean;
    multiline?: boolean;
    hideLabel?: boolean;
    value?: string;
  } = $props();
</script>

{#if multiline}
  <TextField label="Notes" multiline bind:value {description} {error} />
{:else}
  <TextField
    label="Title"
    placeholder="Issue title"
    bind:value
    {description}
    {error}
    {disabled}
    {required}
    {hideLabel}
  />
{/if}
<p data-testid="echo">{value}</p>
