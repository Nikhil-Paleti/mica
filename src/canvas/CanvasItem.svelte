<script lang="ts" module>
  /** What an item's content is told about it. */
  export interface CanvasItemState {
    /** The item is in the surface's selection. */
    selected: boolean;
  }
</script>

<script lang="ts">
  import { onMount, type Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import { getCanvas } from "./context";
  import { intersects, nearestIn, type CanvasDirection } from "./geometry";

  type Props = Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "id"
  > & {
    /** A stable id: what the surface's `selected` holds. */
    id: string;
    /** Name of the item, for screen readers: its title. */
    label: string;
    /** Left edge, in canvas units. */
    x: number;
    /** Top edge, in canvas units. */
    y: number;
    /** Width, in canvas units. */
    width: number;
    /** Height, in canvas units. Leave it out to fit the content. */
    height?: number;
    /** A double click, or Enter, on the item. */
    onopen?: (id: string) => void;
    /** What the item shows: its content fills the item's box. */
    children?: Snippet<[CanvasItemState]>;
    class?: ClassValue;
    /** The item's element: `bind:ref`. */
    ref?: HTMLDivElement | null;
  };

  let {
    id,
    label,
    x,
    y,
    width,
    height,
    onopen,
    children,
    class: className,
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const canvas = getCanvas();

  /** The content's own height, for an item with no `height`. */
  let measured = $state(0);
  const rect = $derived({ x, y, width, height: height ?? measured });
  const selected = $derived(canvas?.selected.includes(id) ?? false);
  let focused = $state(false);
  // Off screen, only the box stays: its content isn't drawn.
  const shown = $derived(
    !canvas || focused || intersects(rect, canvas.visible),
  );

  $effect(() => {
    if (!canvas) return;
    return canvas.register(id, {
      get rect() {
        return rect;
      },
      get element() {
        return ref;
      },
    });
  });

  onMount(() => {
    if (height !== undefined || !ref) return;
    const box = ref;
    const observer = new ResizeObserver(() => {
      // An item off screen keeps the height it had.
      if (shown) measured = box.offsetHeight;
    });
    observer.observe(box);
    return () => observer.disconnect();
  });

  const directions: Record<string, CanvasDirection> = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
  };

  function keydown(event: KeyboardEvent) {
    if (event.defaultPrevented || event.target !== ref || !canvas) return;
    const plain = !event.shiftKey && !event.altKey;
    const direction = directions[event.key];
    if (direction && plain && !event.metaKey && !event.ctrlKey) {
      const others = [...canvas.items]
        .filter(([key]) => key !== id)
        .map(([key, entry]) => [key, entry.rect] as const);
      const next = nearestIn(rect, direction, others);
      canvas.items.get(next ?? "")?.element?.focus();
    } else if (event.key === "Enter" && plain) {
      onopen?.(id);
    } else if (event.key === " " && !event.altKey) {
      canvas.select([id], "toggle");
    } else return;
    event.preventDefault();
  }

  function click(event: MouseEvent) {
    canvas?.select([id], event.shiftKey ? "toggle" : "only");
  }
</script>

<div
  {...rest}
  bind:this={ref}
  class={["mica-canvas-item", className]}
  class:selected
  data-id={id}
  role="button"
  tabindex="0"
  aria-label={label}
  aria-pressed={selected}
  style:left="{x}px"
  style:top="{y}px"
  style:width="{width}px"
  style:height={height !== undefined
    ? `${height}px`
    : shown
      ? undefined
      : `${measured}px`}
  onclick={click}
  ondblclick={() => onopen?.(id)}
  onkeydown={keydown}
  onfocus={() => {
    focused = true;
    canvas?.reveal(rect);
  }}
  onblur={() => (focused = false)}
>
  {#if shown}{@render children?.({ selected })}{/if}
</div>

<style>
  @layer mica {
    .mica-canvas-item {
      position: absolute;
      box-sizing: border-box;
      border-radius: var(--mica-radius-lg);
      outline: none;
      cursor: default;
      user-select: none;
      -webkit-user-select: none;
    }
    /* Rings stay the same width on screen at any zoom. */
    .mica-canvas-item.selected {
      box-shadow: 0 0 0 calc(2px / var(--mica-canvas-zoom, 1))
        var(--mica-app-accent);
    }
    .mica-canvas-item:focus-visible {
      outline: var(--mica-focus-outline);
      outline-width: calc(2px / var(--mica-canvas-zoom, 1));
      outline-offset: calc(3px / var(--mica-canvas-zoom, 1));
    }
  }
</style>
