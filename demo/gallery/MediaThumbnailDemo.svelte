<script lang="ts">
  import { ListGroup, ListRow, MediaThumbnail } from "../../src";
  import Section from "./Section.svelte";

  /** Pictures drawn here, so the gallery needs no network. */
  const picture = (hue: number) =>
    `data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><defs><linearGradient id="g" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue} 70% 62%)"/><stop offset="1" stop-color="hsl(${hue + 40} 60% 38%)"/></linearGradient></defs><rect width="160" height="90" fill="url(#g)"/><circle cx="118" cy="30" r="14" fill="rgb(255 255 255 / 55%)"/><path d="M0 90 50 44l34 30 24-18 52 34Z" fill="rgb(0 0 0 / 28%)"/></svg>`,
    )}`;

  const items = [
    {
      title: "Team update: the new office opens",
      src: picture(200),
      length: 754,
    },
    { title: "Guide to accessible forms", src: picture(30) },
    {
      title: "Video: a tour of the new editor",
      src: "/missing.jpg",
      fallback: picture(280),
    },
    { title: "Weekly product roundup", src: null },
  ];
</script>

<Section
  title="MediaThumbnail"
  note="A picture at a fixed shape (16:9 by default), cropped to fill, loaded lazily. A video's length sits in the corner. If the picture is missing or fails it tries `fallbackSrc` (say the site's own image), then shows an icon."
>
  <div class="v3-stack">
    <div class="list">
      <ListGroup title="Feed">
        {#each items as item (item.title)}
          <ListRow>
            {#snippet leading()}
              <MediaThumbnail
                src={item.src}
                fallbackSrc={item.fallback}
                alt=""
                width="96px"
                duration={item.length}
              />
            {/snippet}
            {item.title}
            {#snippet description()}Robotics{/snippet}
          </ListRow>
        {/each}
      </ListGroup>
    </div>
    <div class="v3-row">
      <MediaThumbnail
        src={picture(160)}
        alt="Hills under a pale sun"
        width="240px"
        duration={3725}
      />
      <MediaThumbnail src={picture(330)} alt="" ratio="1" width="96px" />
      <MediaThumbnail alt="" ratio="4 / 3" width="128px" duration="Live" />
    </div>
  </div>
</Section>

<style>
  .list {
    min-width: 0;
    max-width: 560px;
  }
  .list :global(.mica-media-thumbnail) {
    margin: var(--mica-space-2) 0;
  }
</style>
