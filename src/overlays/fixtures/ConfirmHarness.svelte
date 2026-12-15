<script lang="ts">
  import ConfirmDialog from "../ConfirmDialog.svelte";

  let {
    onconfirm,
    onclose,
    tone,
    labels,
  }: {
    onconfirm: () => unknown;
    onclose?: () => void;
    tone?: "danger" | "primary";
    labels?: { cancel?: string };
  } = $props();

  let open = $state(false);
  let typed = $state("");
</script>

<button type="button" onclick={() => (open = true)}>Open</button>
<p data-testid="state">{open ? "open" : "closed"}</p>

<ConfirmDialog
  bind:open
  title="Delete Garden?"
  description="Its 12 tasks are deleted too."
  confirm="Delete space"
  {onconfirm}
  {onclose}
  {tone}
  {labels}
  disabled={typed === "lock"}
>
  <label>Type <input bind:value={typed} /></label>
</ConfirmDialog>
