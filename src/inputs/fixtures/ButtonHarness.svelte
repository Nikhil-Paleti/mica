<script lang="ts">
  import Button, {
    type ButtonSize,
    type ButtonVariant,
  } from "../Button.svelte";

  let {
    variant,
    size,
    disabled = false,
    loading = false,
    href,
    onclick,
  }: {
    variant?: ButtonVariant;
    size?: ButtonSize;
    disabled?: boolean;
    loading?: boolean;
    href?: string;
    onclick?: () => void;
  } = $props();
</script>

{#if href}
  <Button {href} {variant}>Open docs</Button>
{:else}
  <Button {variant} {size} {disabled} {loading} {onclick} shortcut={["⌘", "↵"]}>
    Save
  </Button>
  <Button label="Settings" variant="ghost" {onclick}>
    {#snippet icon()}<svg viewBox="0 0 16 16">
        <circle cx="8" cy="8" r="3" />
      </svg>{/snippet}
  </Button>
{/if}
