<script lang="ts">
  import Icon from "../icons/Icon.svelte";

  interface Props {
    /** How many new items wait above. Nothing shows at 0. */
    count: number;
    /** What they are, to read "3 new posts". Leave it out for "3 new". */
    noun?: string;
    /** Show them: put them in the list and scroll to the top. */
    onclick: () => void;
    class?: string;
  }

  let { count, noun, onclick, class: className = "" }: Props = $props();

  const text = $derived(
    count > 0
      ? `${count > 99 ? "99+" : count} new${noun ? ` ${noun}` : ""}`
      : "",
  );
</script>

<!-- Sticks to the top of the scrolling list, over the rows, taking no room. -->
<div class="mica-new-items-pill mica-new-items {className}" role="status">
  {#if count > 0}
    <button type="button" class="pill" {onclick}>
      <Icon name="arrow-up" size="sm" />
      {text}
    </button>
  {/if}
</div>

<style>
  .mica-new-items {
    position: sticky;
    top: var(--mica-space-2);
    z-index: var(--mica-z-sticky);
    display: flex;
    justify-content: center;
    height: 0;
    overflow: visible;
  }
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    height: var(--mica-control-sm);
    padding: 0 var(--mica-space-3) 0 10px;
    border: 0;
    border-radius: var(--mica-radius-full);
    background: var(--mica-app-accent);
    box-shadow: var(--mica-shadow-popover);
    color: var(--mica-on-app-accent);
    font: var(--mica-type-label);
    font-size: var(--mica-font-size-sm);
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    animation: enter var(--mica-duration-slow) var(--mica-ease-out);
    transition: transform var(--mica-duration-fast) var(--mica-ease);
  }
  .pill:active {
    transform: scale(var(--mica-press-scale));
  }
  .pill:focus-visible {
    outline: var(--mica-focus-outline);
    outline-offset: var(--mica-focus-offset);
  }
  @media (pointer: coarse) {
    .pill {
      height: var(--mica-control-md);
      padding: 0 var(--mica-space-4) 0 var(--mica-space-3);
    }
  }
  @keyframes enter {
    from {
      opacity: 0;
      transform: translateY(-8px);
    }
  }
</style>
