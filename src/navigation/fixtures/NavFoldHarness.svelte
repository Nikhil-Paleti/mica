<script lang="ts">
  import NavItem from "../NavItem.svelte";

  interface Props {
    open?: boolean;
    ontoggle?: (open: boolean) => void;
    toggleLabel?: string;
  }

  let { open = $bindable(false), ontoggle, toggleLabel }: Props = $props();
</script>

<ul>
  <NavItem label="Projects" href="#projects" bind:open {ontoggle} {toggleLabel}>
    <NavItem label="Website" href="#website" />
    <NavItem label="Launch" href="#launch" />
  </NavItem>
</ul>
