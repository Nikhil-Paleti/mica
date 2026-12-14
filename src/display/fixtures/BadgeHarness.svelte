<script lang="ts">
  import Badge from "../Badge.svelte";

  let {
    onremove,
    color,
    mono,
  }: { onremove?: () => void; color?: string; mono?: boolean } = $props();
</script>

<Badge {color} {onremove} {mono} removeLabel="Remove bug">bug</Badge>
