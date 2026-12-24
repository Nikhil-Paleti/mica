<script lang="ts">
  import Icon from "../../icons/Icon.svelte";
  import TextField from "../TextField.svelte";

  let {
    quiet = false,
    multiline = false,
    disabled = false,
    onclear,
  }: {
    quiet?: boolean;
    multiline?: boolean;
    disabled?: boolean;
    onclear?: () => void;
  } = $props();
</script>

<!-- A container that can take focus, as a dialog is, isn't a control. -->
<div tabindex="-1">
  <TextField label="Size" value="Large" {quiet} {multiline} {disabled}>
    {#snippet icon()}<Icon name="search" />{/snippet}
    {#snippet end()}
      <span class="unit">pts</span>
      <button type="button" aria-label="Clear" onclick={onclear}>
        <Icon name="close" />
      </button>
    {/snippet}
  </TextField>
</div>
