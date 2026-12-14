<script lang="ts" module>
  /** 754 → "12:34", 3725 → "1:02:05". */
  export function formatLength(seconds: number): string {
    const total = Math.max(0, Math.round(seconds));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = String(total % 60).padStart(2, "0");
    return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
  }

  /** The words a MediaThumbnail says of its own. Pass any of them in `labels`. */
  export interface MediaThumbnailLabels {
    /** Said before the duration, which follows with a space. */
    length: string;
  }
</script>

<script lang="ts">
  import "../utils/visually-hidden.css";
  import Icon from "../icons/Icon.svelte";
  import type { IconName } from "../icons/icons";
  import { withLabels } from "../utils/locale";

  interface Props {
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
    class?: string;
  }

  let {
    src,
    alt,
    ratio = "16 / 9",
    width,
    duration,
    fallbackSrc,
    fallbackIcon = "camera",
    labels,
    class: className = "",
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
  class="mica-media-thumbnail {className}"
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
      class="empty"
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : "true"}
    >
      <Icon name={fallbackIcon} size="lg" />
    </span>
  {/if}
  {#if length}
    <span class="duration">
      <span class="mica-visually-hidden">{`${words.length} `}</span>{length}
    </span>
  {/if}
</span>

<style>
  .mica-media-thumbnail {
    position: relative;
    display: block;
    flex: none;
    overflow: hidden;
    border-radius: var(--mica-radius-md);
    background: var(--mica-muted);
  }
  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .empty {
    display: grid;
    width: 100%;
    height: 100%;
    color: var(--mica-text-3);
    place-items: center;
  }
  .duration {
    position: absolute;
    right: var(--mica-space-1);
    bottom: var(--mica-space-1);
    padding: 0 var(--mica-space-1);
    border-radius: var(--mica-radius-sm);
    background: var(--mica-scrim);
    color: var(--mica-on-scrim);
    font: var(--mica-type-caption);
    font-family: var(--mica-font-mono);
    font-variant-numeric: tabular-nums;
  }
</style>
