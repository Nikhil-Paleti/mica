<script lang="ts">
  import Menu from "../../overlays/Menu.svelte";
  import Tooltip from "../../overlays/Tooltip.svelte";
  import Button from "../Button.svelte";
</script>

<Button label="Search" shortcut="/">
  {#snippet icon()}<svg viewBox="0 0 16 16">
      <circle cx="8" cy="8" r="3" />
    </svg>{/snippet}
</Button>
<Tooltip content="Archive this issue" delay={0}>
  {#snippet trigger(props)}<Button {...props} shortcut="E">
      Archive
    </Button>{/snippet}
</Tooltip>
<Menu label="Actions" items={[{ label: "Rename", onselect: () => {} }]}>
  {#snippet trigger(props)}<Button {...props} shortcut=".">
      More
    </Button>{/snippet}
</Menu>
