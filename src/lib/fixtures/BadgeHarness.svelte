<script lang="ts">
  import Badge from "../Badge.svelte";

  let { onremove, color }: { onremove?: () => void; color?: string } = $props();
</script>

<Badge {color} {onremove} removeLabel="Remove bug">bug</Badge>
