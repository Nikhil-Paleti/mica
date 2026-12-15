<script lang="ts" module>
  import { createSubscriber } from "svelte/reactivity";

  /** One clock for every RelativeTime on the page, ticking while any is shown. */
  const subscribe = createSubscriber((update) => {
    const tick = setInterval(update, 30_000);
    return () => clearInterval(tick);
  });

  function clock(): number {
    subscribe();
    return Date.now();
  }
</script>

<script lang="ts">
  import "../utils/visually-hidden.css";
  import { mergeProps } from "bits-ui";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import Tooltip, {
    type TooltipTriggerProps,
  } from "../overlays/Tooltip.svelte";
  import {
    formatInstant,
    formatRelative,
    toInstant,
    type Instant,
  } from "../utils/relative";

  interface Props extends Omit<
    HTMLAttributes<HTMLElement>,
    "class" | "children"
  > {
    /** When it happened (or will): a Date, epoch milliseconds or an ISO string. */
    value: Instant;
    /** The time to count from. Leave it out to follow the clock, updated every 30 seconds. Pass it when rendering on the server, where the clock and time zone are the server's. */
    now?: Instant;
    /**
     * Language for the time ("de": "vor 5 m"), dates past a week and the full
     * date. Left out, it says "5m ago" and writes dates the browser's way.
     */
    locale?: string;
    /** The root element, the <time> (a <span> for a value it can't read), for measuring it: `bind:ref`. */
    ref?: HTMLElement | null;
    class?: ClassValue;
  }

  let {
    value,
    now,
    locale,
    ref = $bindable(null),
    class: className,
    ...rest
  }: Props = $props();

  const date = $derived(toInstant(value));
  const text = $derived(formatRelative(value, now ?? clock(), locale));
  const full = $derived(formatInstant(value, locale));

  /**
   * Timestamps come many to a list, so they aren't tab stops; the full date
   * is in the element's own text for screen readers, and the tooltip shows
   * it to the eye. The app's attributes go first and its handlers run too;
   * its id wins, as Bits UI finds the trigger by reference, not by id.
   */
  function quiet(props: TooltipTriggerProps): TooltipTriggerProps {
    const {
      tabindex: _tabindex,
      "aria-describedby": _describedby,
      ...own
    } = props;
    return mergeProps(rest, own, { id: rest.id });
  }
</script>

{#if date}
  <Tooltip content={full}>
    {#snippet trigger(props)}
      <time
        {...quiet(props)}
        bind:this={ref}
        class={["mica-relative-time", className]}
        datetime={date.toISOString()}
      >
        <span aria-hidden="true">{text}</span>
        <span class="mica-visually-hidden">{text}, {full}</span>
      </time>
    {/snippet}
  </Tooltip>
{:else}
  <span {...rest} bind:this={ref} class={["mica-relative-time", className]}>
    {String(value)}
  </span>
{/if}

<style>
  @layer mica {
    .mica-relative-time {
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
  }
</style>
