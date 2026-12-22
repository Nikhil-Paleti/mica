<script lang="ts" module>
  /** The words a LinkChip says of its own. Pass any of them in `labels`. */
  export interface LinkChipLabels {
    /** Said after the link's name when it opens in a new tab. */
    newTab: string;
    /** Name of the remove button, given the link's name. */
    remove: (name: string) => string;
  }

  /** Schemes a LinkChip will link to; anything else (javascript:, data:) renders inert. */
  const safe = new Set(["http:", "https:", "mailto:", "tel:"]);

  /** `href` if it is safe to link to (relative paths count), else undefined. */
  function safeHref(href: string): string | undefined {
    try {
      const url = new URL(href, "https://relative.invalid");
      return safe.has(url.protocol) ? href : undefined;
    } catch {
      return undefined;
    }
  }

  /** A web link's host without "www.", or "" for any other link. */
  function linkHost(href: string): string {
    try {
      const url = new URL(href);
      return /^https?:$/.test(url.protocol)
        ? url.hostname.replace(/^www\./, "")
        : "";
    } catch {
      return "";
    }
  }
</script>

<script lang="ts">
  import "../utils/touch-target.css";
  import "../utils/visually-hidden.css";
  import type { ClassValue, HTMLAnchorAttributes } from "svelte/elements";
  import Icon from "../icons/Icon.svelte";
  import type { IconName } from "../icons/icons";
  import { withLabels } from "../utils/locale";

  type Props = Omit<HTMLAnchorAttributes, "class" | "children" | "href"> & {
    /** Where it goes. Only http(s), mailto, tel and relative links open; any other scheme renders the chip inert. */
    href: string;
    /** The link's name, like a page title. Leave it out and the site stands in. */
    label?: string;
    /** Shown muted after the name: a site name or domain. Defaults to the link's domain without "www."; "" hides it. */
    site?: string;
    /** The site's icon, as an image URL the app supplies. Missing or failing, `fallbackIcon` shows. */
    iconSrc?: string | null;
    /** The icon shown when there is no `iconSrc` or it fails to load. */
    fallbackIcon?: IconName;
    /** md (default) for a row of links; sm for dense places. */
    size?: "sm" | "md";
    /** Open in a new tab (default), without passing the page as referrer. */
    newTab?: boolean;
    /** Shows an x after the link that calls this, e.g. to unpin it. */
    onremove?: () => void;
    /**
     * Its own words, for another language; each one left out stays English.
     * `newTab`: "opens in a new tab"; `remove`: (name) => `Remove ${name}`.
     */
    labels?: Partial<LinkChipLabels>;
    /** On the chip's outer element; other attributes go on its link. */
    class?: ClassValue;
    /** The link element, for focusing or measuring it: `bind:ref`. */
    ref?: HTMLAnchorElement | null;
  };

  let {
    href,
    label,
    site,
    iconSrc,
    fallbackIcon = "link",
    size = "md",
    newTab = true,
    onremove,
    labels,
    class: className,
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const words = $derived(
    withLabels<LinkChipLabels>(
      { newTab: "opens in a new tab", remove: (name) => `Remove ${name}` },
      labels,
    ),
  );
  const link = $derived(safeHref(href));
  const domain = $derived(site ?? linkHost(href));
  const name = $derived(label || domain || href);
  // The site repeats nothing: a chip named by its domain shows it once.
  const after = $derived(domain && domain !== name ? domain : "");

  let failed = $state(false);
  $effect.pre(() => {
    void iconSrc;
    failed = false;
  });
</script>

<span class={["mica-link-chip", size, className]}>
  <a
    target={newTab ? "_blank" : undefined}
    rel={newTab ? "noopener noreferrer" : undefined}
    {...rest}
    bind:this={ref}
    class="mica-link-chip-link mica-touch-target"
    href={link}
  >
    {#if iconSrc && !failed}
      <img
        class="mica-link-chip-icon"
        src={iconSrc}
        alt=""
        loading="lazy"
        decoding="async"
        onerror={() => (failed = true)}
      />
    {:else}
      <span class="mica-link-chip-icon" aria-hidden="true">
        <Icon name={fallbackIcon} size={size === "sm" ? "sm" : 18} />
      </span>
    {/if}
    <span class="mica-link-chip-label">{name}</span>
    {#if after}
      <span class="mica-link-chip-site">{after}</span>
    {/if}
    {#if newTab && link}
      <span class="mica-visually-hidden">{` (${words.newTab})`}</span>
    {/if}
  </a>
  {#if onremove}
    <button
      type="button"
      class="mica-link-chip-remove mica-touch-target"
      aria-label={words.remove(name)}
      onclick={onremove}
    >
      <Icon name="close" size="sm" />
    </button>
  {/if}
</span>

<style>
  @layer mica {
    /* Material's assist chip: 32px, corner medium, a hairline in outline-variant,
       label-large text and an 18px leading icon. */
    .mica-link-chip {
      --icon: calc(var(--mica-icon-lg) - 2px);
      display: inline-flex;
      flex: none;
      align-items: center;
      max-width: 100%;
      height: var(--mica-control-sm);
      border: var(--mica-line-width) solid var(--mica-outline-variant);
      border-radius: var(--mica-shape-medium);
      background: transparent;
      font: var(--mica-type-label-large);
      letter-spacing: var(--mica-tracking-label-large);
      white-space: nowrap;
      transition: background-color var(--mica-duration-short2)
        var(--mica-easing-standard);
    }
    .mica-link-chip:has(.mica-link-chip-link[href]:hover) {
      background: color-mix(
        in srgb,
        var(--mica-on-surface) var(--mica-state-hover),
        transparent
      );
    }
    .mica-link-chip:has(.mica-link-chip-link[href]:active) {
      background: color-mix(
        in srgb,
        var(--mica-on-surface) var(--mica-state-pressed),
        transparent
      );
    }
    .mica-link-chip:has(.mica-link-chip-link:focus-visible) {
      outline: var(--mica-focus-outline);
      outline-offset: var(--mica-focus-offset);
    }
    .mica-link-chip-link {
      display: inline-flex;
      align-items: center;
      gap: var(--mica-space-2);
      min-width: 0;
      height: 100%;
      padding: 0 var(--mica-space-4) 0 var(--mica-space-2);
      border-radius: inherit;
      color: var(--mica-on-surface);
      text-decoration: none;
      outline: none;
    }
    .mica-link-chip-link:not([href]) {
      color: var(--mica-on-surface-variant);
      cursor: default;
    }
    .mica-link-chip-icon {
      flex: none;
      width: var(--icon);
      height: var(--icon);
      border-radius: var(--mica-shape-extra-small);
      color: var(--mica-primary);
      object-fit: contain;
    }
    .mica-link-chip-icon :global(svg) {
      display: block;
      width: 100%;
      height: 100%;
    }
    .mica-link-chip-label,
    .mica-link-chip-site {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .mica-link-chip-site {
      flex: 0 1000 auto;
      color: var(--mica-on-surface-variant);
      font: var(--mica-type-body-medium);
      letter-spacing: var(--mica-tracking-body-medium);
    }
    .mica-link-chip-remove {
      display: grid;
      flex: none;
      place-items: center;
      width: var(--mica-chip-md);
      height: var(--mica-chip-md);
      margin: 0 var(--mica-space-1) 0 calc(-1 * var(--mica-space-3));
      padding: 0;
      border: 0;
      border-radius: var(--mica-shape-full);
      background: transparent;
      color: var(--mica-on-surface-variant);
      cursor: pointer;
    }
    .mica-link-chip-remove:hover {
      background: color-mix(
        in srgb,
        var(--mica-on-surface-variant) var(--mica-state-hover),
        transparent
      );
      color: var(--mica-on-surface);
    }
    .mica-link-chip-remove:active {
      background: color-mix(
        in srgb,
        var(--mica-on-surface-variant) var(--mica-state-pressed),
        transparent
      );
    }
    .mica-link-chip-remove:focus-visible {
      outline: var(--mica-focus-outline);
      outline-offset: 0;
    }

    .sm {
      --icon: var(--mica-icon-sm);
      height: var(--mica-chip-md);
      font: var(--mica-type-label-medium);
      letter-spacing: var(--mica-tracking-label-medium);
    }
    .sm .mica-link-chip-site {
      font: var(--mica-type-body-small);
      letter-spacing: var(--mica-tracking-body-small);
    }
    .sm .mica-link-chip-link {
      gap: var(--mica-space-1);
      padding: 0 var(--mica-space-2) 0 6px;
    }
    .sm .mica-link-chip-remove {
      width: var(--mica-chip-sm);
      height: var(--mica-chip-sm);
      margin: 0 2px 0 calc(-1 * var(--mica-space-1));
    }

    @media (pointer: coarse) {
      .mica-link-chip {
        height: var(--mica-control-md);
      }
      .sm {
        height: var(--mica-control-sm);
      }
    }
  }
</style>
