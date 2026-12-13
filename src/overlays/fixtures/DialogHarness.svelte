<script lang="ts">
  import Dialog from "../Dialog.svelte";
  import Select from "../../inputs/Select.svelte";

  let {
    alert = false,
    onclose,
    onfieldkey,
  }: {
    alert?: boolean;
    onclose?: () => void;
    onfieldkey?: (key: string) => void;
  } = $props();

  let open = $state(false);
  let status = $state("todo");
</script>

<button type="button" onclick={() => (open = true)}>Open</button>
<p data-testid="state">{open ? "open" : "closed"}</p>

<Dialog
  bind:open
  title="Delete issue"
  description="ENG-41 goes to the trash."
  {alert}
  {onclose}
>
  <label>
    Reason
    <input onkeydown={(event) => onfieldkey?.(event.key)} />
  </label>
  <Select
    label="Status"
    bind:value={status}
    options={[
      { value: "todo", label: "Todo" },
      { value: "done", label: "Done" },
    ]}
  />
  {#snippet footer()}
    <button type="button" onclick={() => (open = false)}>Cancel</button>
  {/snippet}
</Dialog>
