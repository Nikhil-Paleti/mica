<script lang="ts">
  import NavItem from "../NavItem.svelte";
  import NavSection from "../NavSection.svelte";
  import Sidebar from "../Sidebar.svelte";

  let {
    overlay = false,
    open = $bindable(false),
    onpick,
  }: {
    overlay?: boolean;
    open?: boolean;
    onpick?: (v: string) => void;
  } = $props();
</script>

<button type="button" onclick={() => (open = true)}>Menu</button>
<Sidebar {overlay} bind:open>
  <NavSection label="Views">
    <NavItem label="All tasks" active count={12} />
    <NavItem label="In progress" count={0} onclick={() => onpick?.("prog")} />
  </NavSection>
  <NavSection title="Projects">
    <NavItem label="Beta launch" href="#beta" hint="G" />
  </NavSection>
</Sidebar>
<p>open {open}</p>
