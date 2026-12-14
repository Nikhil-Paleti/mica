<script lang="ts">
  import DateField from "../../datetime/DateField.svelte";
  import Combobox from "../../inputs/Combobox.svelte";
  import Select from "../../inputs/Select.svelte";
  import Dialog from "../Dialog.svelte";
  import Menu from "../Menu.svelte";
  import Popover from "../Popover.svelte";
  import Sheet from "../Sheet.svelte";
  import Tooltip from "../Tooltip.svelte";

  let {
    kind,
    onopenchange,
  }: { kind: string; onopenchange?: (open: boolean) => void } = $props();

  let open = $state(false);
  const options = [
    { value: "a", label: "Alpha" },
    { value: "b", label: "Beta" },
  ];
</script>

<button type="button" data-testid="app-open" onclick={() => (open = true)}>
  App opens
</button>
<button type="button" data-testid="app-close" onclick={() => (open = false)}>
  App closes
</button>
<p data-testid="state">{open ? "open" : "closed"}</p>

{#if kind === "Menu"}
  <Menu
    bind:open
    {onopenchange}
    label="Actions"
    items={[{ label: "Archive", onselect: () => {} }]}
  >
    {#snippet trigger(props)}<button {...props}>Trigger</button>{/snippet}
  </Menu>
{:else if kind === "Select"}
  <Select bind:open {onopenchange} label="Trigger" {options} />
{:else if kind === "Combobox"}
  <Combobox bind:open {onopenchange} label="Trigger" {options} />
{:else if kind === "DateField"}
  <DateField bind:open {onopenchange} label="Trigger" />
{:else if kind === "Popover"}
  <Popover bind:open {onopenchange} label="Panel">
    {#snippet trigger(props)}<button {...props}>Trigger</button>{/snippet}
    {#snippet children()}Inside{/snippet}
  </Popover>
{:else if kind === "Tooltip"}
  <Tooltip bind:open {onopenchange} content="Tip" delay={0}>
    {#snippet trigger(props)}<button {...props}>Trigger</button>{/snippet}
  </Tooltip>
{:else if kind === "Dialog"}
  <Dialog bind:open {onopenchange} title="Dialog">Inside</Dialog>
{:else if kind === "Sheet"}
  <Sheet bind:open {onopenchange} title="Sheet">Inside</Sheet>
{/if}
