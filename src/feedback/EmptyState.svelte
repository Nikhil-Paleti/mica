<script lang="ts">
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";

  type Props = Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "title"
  > & {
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
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLDivElement | null;
  };

  let {
    title,
    description,
    icon,
    action,
    variant = "block",
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();
</script>

<div {...rest} bind:this={ref} class={["mica-empty-state", variant, className]}>
  {#if icon}<span class="mica-empty-state-icon" aria-hidden="true">
      {@render icon()}
    </span>{/if}
  <p class="mica-empty-state-title">{title}</p>
  {#if description}<p class="mica-empty-state-description">
      {description}
    </p>{/if}
  {#if action}<div class="mica-empty-state-action">{@render action()}</div>{/if}
</div>

<style>
  @layer mica {
    .mica-empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--mica-space-1);
      padding: var(--mica-space-12) var(--mica-space-6);
      color: var(--mica-on-surface-variant);
      text-align: center;
    }
    .inline {
      padding: var(--mica-space-6) var(--mica-space-3);
    }
    .mica-empty-state-icon {
      display: inline-flex;
      width: var(--mica-icon-xl);
      height: var(--mica-icon-xl);
      margin-bottom: var(--mica-space-2);
      color: var(--mica-on-surface-variant);
    }
    .mica-empty-state-icon :global(svg) {
      width: 100%;
      height: 100%;
    }
    p {
      max-width: 40ch;
      margin: 0;
    }
    /* Material's title-medium over body-medium; inline, one quiet line. */
    .mica-empty-state-title {
      color: var(--mica-on-surface);
      font: var(--mica-type-title-medium);
      letter-spacing: var(--mica-tracking-title-medium);
    }
    .inline .mica-empty-state-title {
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
    }
    .mica-empty-state-description {
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
    }
    .mica-empty-state-action {
      margin-top: var(--mica-space-3);
    }
    .inline .mica-empty-state-action {
      margin-top: var(--mica-space-2);
    }
  }
</style>
