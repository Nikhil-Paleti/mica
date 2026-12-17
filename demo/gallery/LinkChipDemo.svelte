<script lang="ts">
  import { LinkChip } from "../../src";
  import Section from "./Section.svelte";

  /** Site icons drawn here, so the gallery needs no network. */
  const icon = (hue: number, letter: string) =>
    `data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect width="16" height="16" rx="3" fill="hsl(${hue} 65% 48%)"/><text x="8" y="12" font-family="sans-serif" font-size="11" font-weight="700" fill="white" text-anchor="middle">${letter}</text></svg>`,
    )}`;

  let pinned = $state([
    {
      href: "https://docs.example.com/guide/getting-started",
      label: "Getting started",
      iconSrc: icon(210, "D"),
    },
    {
      href: "https://www.example.org/videos/intro",
      label: "Intro video, part one of a long series",
      iconSrc: icon(0, "V"),
    },
    {
      href: "https://example.net/spec",
      label: "Spec",
      iconSrc: "/missing.png",
    },
    { href: "https://example.com/" },
  ]);
</script>

<Section
  title="LinkChip"
  note="A link as a chip: the site's icon (or a fallback), a name and the domain. It opens in a new tab without a referrer, and links with unsafe schemes render inert. Chips wrap in any flex row with a gap. Tab reaches each link, then its remove button."
>
  <div class="v3-stack">
    <div class="links">
      {#each pinned as link (link.href)}
        <LinkChip
          {...link}
          onremove={() => (pinned = pinned.filter((l) => l !== link))}
        />
      {/each}
      {#if pinned.length === 0}<span class="v3-muted">All unpinned</span>{/if}
    </div>
    <div class="links">
      <LinkChip
        size="sm"
        href="https://docs.example.com/api"
        label="API reference"
        iconSrc={icon(150, "A")}
      />
      <LinkChip
        size="sm"
        href="https://example.com/changelog"
        label="Changelog"
        site="Example"
      />
      <LinkChip
        size="sm"
        href="mailto:team@example.com"
        label="Email the team"
        fallbackIcon="inbox"
      />
    </div>
  </div>
</Section>

<style>
  .links {
    display: flex;
    flex-wrap: wrap;
    gap: var(--mica-space-2);
    min-width: 0;
    max-width: 560px;
  }
</style>
