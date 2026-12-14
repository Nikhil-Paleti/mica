<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    /** One line saying what's missing: "No tasks yet". */
    title: string;
    /** An optional second line: what will show up here, or how to add it. */
    description?: string;
    /** A 20 px icon above the title. */
    icon?: Snippet;
    /** One button, usually the action that fills it. */
    action?: Snippet;
    /** inline: tight, for a column or a small panel. Default block, centered in its space. */
    variant?: "block" | "inline";
    class?: string;
  }

  let {
    title,
    description,
    icon,
    action,
    variant = "block",
    class: className = "",
  }: Props = $props();
</script>

<div class="mica-empty-state {variant} {className}">
  {#if icon}<span class="icon" aria-hidden="true">{@render icon()}</span>{/if}
  <p class="title">{title}</p>
  {#if description}<p class="description">{description}</p>{/if}
  {#if action}<div class="action">{@render action()}</div>{/if}
</div>

<style>
  .mica-empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--mica-space-1);
    padding: var(--mica-space-12) var(--mica-space-6);
    color: var(--mica-text-2);
    text-align: center;
  }
  .inline {
    padding: var(--mica-space-6) var(--mica-space-3);
  }
  .icon {
    display: inline-flex;
    width: var(--mica-icon-lg);
    height: var(--mica-icon-lg);
    margin-bottom: var(--mica-space-2);
    color: var(--mica-text-3);
  }
  .icon :global(svg) {
    width: 100%;
    height: 100%;
  }
  p {
    max-width: 40ch;
    margin: 0;
  }
  .title {
    color: var(--mica-text);
    font: var(--mica-type-label);
  }
  .inline .title {
    color: var(--mica-text-2);
    font: var(--mica-type-small);
  }
  .description {
    font: var(--mica-type-small);
  }
  .action {
    margin-top: var(--mica-space-3);
  }
  .inline .action {
    margin-top: var(--mica-space-2);
  }
</style>
