<script lang="ts">
  // A small button that copies a snippet to the clipboard, for the docs site.
  import { Button, Icon } from "../../src";

  let { text, label = "Copy" }: { text: string; label?: string } = $props();

  // The clipboard needs a secure context (https or localhost).
  const can = typeof navigator !== "undefined" && !!navigator.clipboard;
  let copied = $state(false);
  let timer: ReturnType<typeof setTimeout> | undefined;

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      return;
    }
    copied = true;
    clearTimeout(timer);
    timer = setTimeout(() => (copied = false), 1500);
  }
</script>

{#if can}
  <span class="copy">
    <Button
      variant="ghost"
      size="sm"
      label={copied ? "Copied" : label}
      onclick={copy}
    >
      {#snippet icon()}
        <Icon name={copied ? "check" : "copy"} size="sm" />
      {/snippet}
    </Button>
    <span class="mica-visually-hidden" aria-live="polite">
      {copied ? "Copied" : ""}
    </span>
  </span>
{/if}

<style>
  .copy {
    display: inline-flex;
  }
</style>
