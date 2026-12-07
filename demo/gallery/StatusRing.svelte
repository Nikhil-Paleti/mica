<script lang="ts">
  let { status }: { status: string } = $props();
</script>

<span class="ring {status}" aria-hidden="true"></span>

<style>
  .ring {
    flex: none;
    width: 12px;
    height: 12px;
    border: 1.5px solid var(--mica-text-3);
    border-radius: 50%;
  }
  .backlog {
    border-style: dashed;
  }
  .progress {
    border: 2px solid var(--mica-warn);
  }
  .review {
    border: 2px solid var(--mica-ok);
  }
  .done {
    border: 0;
    background: var(--mica-accent);
  }
</style>
