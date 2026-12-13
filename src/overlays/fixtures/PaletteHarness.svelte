<script lang="ts">
  import CommandPalette, {
    type Command,
    type CommandPaletteLabels,
  } from "../CommandPalette.svelte";

  let {
    commands,
    hints = true,
    ownFooter = false,
    labels,
  }: {
    commands: Command[];
    hints?: boolean;
    ownFooter?: boolean;
    labels?: Partial<CommandPaletteLabels>;
  } = $props();
  let open = $state(true);
  let highlighted: Command | undefined = $state();
</script>

{#snippet mine(command: Command | undefined)}
  <span>On: {command?.label}</span>
{/snippet}

<CommandPalette
  bind:open
  bind:highlighted
  {commands}
  {hints}
  {labels}
  footer={ownFooter ? mine : undefined}
/>
<output data-testid="highlighted">{highlighted?.id ?? ""}</output>
