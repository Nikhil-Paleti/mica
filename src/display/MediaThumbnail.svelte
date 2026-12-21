<script lang="ts" module>
  /** The words a MediaThumbnail says of its own. Pass any of them in `labels`. */
  export interface MediaThumbnailLabels {
    /** Said before the duration, which follows with a space. */
    length: string;
  }
</script>

<script lang="ts">
  import "../utils/visually-hidden.css";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import Icon from "../icons/Icon.svelte";
  import { formatLength } from "../utils/dates";
  import type { IconName } from "../icons/icons";
  import { withLabels } from "../utils/locale";

  type Props = Omit<HTMLAttributes<HTMLSpanElement>, "class" | "children"> & {
    /** The picture. Leave it out, or let it fail, and the fallback shows. */
    src?: string | null;
    /** What the picture shows; "" when the text beside it already says it. */
    alt: string;
    /** Width over height, as CSS: "16 / 9" (video), "1", "4 / 3". */
    ratio?: string;
    /** CSS width. It fills its space by default. */
    width?: string;
    /** A video's length in seconds ("12:34"), or a short word ("Live"). */
    duration?: number | string;
    /** A second picture to try when `src` is missing or fails, like the source's own image. */
    fallbackSrc?: string | null;
    /** The icon shown when there is no picture at all. */
    fallbackIcon?: IconName;
    /**
     * Its own words, for another language; each one left out stays English.
     * `length`: "Length".
     */
    labels?: Partial<MediaThumbnailLabels>;
    class?: ClassValue;
    /** The root element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLSpanElement | null;
  };

  let {
    src,
    alt,
    ratio = "16 / 9",
    width,
    duration,
    fallbackSrc,
    fallbackIcon = "camera",
    labels,
    class: className,
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const words = $derived(withLabels({ length: "Length" }, labels));

  /** The pictures to try, in order; each one that fails moves to the next. */
  const sources = $derived([src, fallbackSrc].filter((s): s is string => !!s));
  let failed = $state(0);
  $effect.pre(() => {
    void sources;
    failed = 0;
  });
  const shown = $derived(sources[failed]);
  const length = $derived(
    typeof duration === "number" ? formatLength(duration) : duration,
  );
</script>

<span
  {...rest}
  bind:this={ref}
  class={["mica-media-thumbnail", className]}
  style:aspect-ratio={ratio}
  style:width
>
  {#if shown}
    <img
      src={shown}
      {alt}
      loading="lazy"
      decoding="async"
      onerror={() => (failed += 1)}
    />
  {:else}
    <span
      class="mica-media-thumbnail-empty"
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : "true"}
    >
      <Icon name={fallbackIcon} size="lg" />
    </span>
  {/if}
  {#if length}
    <span class="mica-media-thumbnail-duration">
      <span class="mica-visually-hidden">{`${words.length} `}</span>{length}
    </span>
  {/if}
</span>

<style>
  @layer mica {
    .mica-media-thumbnail {
      position: relative;
      display: block;
      flex: none;
      overflow: hidden;
      border-radius: var(--mica-shape-small);
      background: var(--mica-surface-container-highest);
    }
    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .mica-media-thumbnail-empty {
      display: grid;
      width: 100%;
      height: 100%;
      color: var(--mica-on-surface-variant);
      place-items: center;
    }
    .mica-media-thumbnail-duration {
      position: absolute;
      right: var(--mica-space-1);
      bottom: var(--mica-space-1);
      padding: 0 var(--mica-space-1);
      border-radius: var(--mica-shape-extra-small);
      background: var(--mica-scrim);
      color: var(--mica-on-scrim);
      font: var(--mica-type-label-small);
      letter-spacing: var(--mica-tracking-label-small);
      font-variant-numeric: tabular-nums;
    }
  }
</style>
