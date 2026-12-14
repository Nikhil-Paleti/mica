<script lang="ts">
  import ProgressRing from "../ProgressRing.svelte";

  let {
    onpress,
    onlongpress,
    longPressLabel,
  }: {
    onpress?: () => void;
    onlongpress?: () => void;
    longPressLabel?: string;
  } = $props();
</script>

<ProgressRing
  value={2}
  max={4}
  size={24}
  label="Read"
  {onpress}
  {onlongpress}
  {longPressLabel}
>
  <span data-center>📖</span>
</ProgressRing>
