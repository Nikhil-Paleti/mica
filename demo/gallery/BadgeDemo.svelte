<script lang="ts">
  import { Badge, labelHues, stateTones } from "../../src";
  import Section from "./Section.svelte";

  let tags = $state(["Bug", "Design", "Backend"]);
</script>

<Section title="Badge">
  <div class="v3-stack">
    <div class="v3-row">
      {#each labelHues as hue (hue)}
        <Badge color={hue}>{hue}</Badge>
      {/each}
    </div>
    <div class="v3-row">
      {#each labelHues.slice(0, 5) as hue (hue)}
        <Badge color={hue} variant="soft">{hue}</Badge>
      {/each}
      <Badge variant="outline">Outline</Badge>
      <Badge color="purple" size="md">Medium</Badge>
    </div>
    <div class="v3-row">
      {#each stateTones as tone (tone)}
        <Badge color={tone}>{tone}</Badge>
      {/each}
      {#each stateTones as tone (tone)}
        <Badge color={tone} variant="soft">{tone}</Badge>
      {/each}
    </div>
    <div class="v3-row">
      <Badge variant="outline" size="sm" mono>WRK</Badge>
      <Badge variant="outline" size="sm" mono>PER</Badge>
      <Badge variant="soft" color="blue" size="sm" mono>v0.9.0</Badge>
      <Badge variant="outline" mono>API-212</Badge>
    </div>
    <div class="v3-row">
      {#each tags as tag, index (tag)}
        <Badge
          color={labelHues[index + 1]}
          onremove={() => (tags = tags.filter((t) => t !== tag))}
          removeLabel="Remove {tag}"
        >
          {tag}
        </Badge>
      {/each}
      {#if tags.length === 0}<span class="v3-muted">All removed</span>{/if}
    </div>
  </div>
</Section>
