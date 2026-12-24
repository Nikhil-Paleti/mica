<script lang="ts">
  import NavItem from "../NavItem.svelte";
  import NavSection from "../NavSection.svelte";
  import Sidebar from "../Sidebar.svelte";

  let {
    overlay = false,
    open = $bindable(false),
    collapsed = $bindable(),
    onpick,
  }: {
    overlay?: boolean;
    open?: boolean;
    collapsed?: boolean;
    onpick?: (v: string) => void;
  } = $props();
</script>

<button type="button" onclick={() => (open = true)}>Menu</button>
<Sidebar {overlay} bind:open bind:collapsed>
  {#snippet brand()}Acme{/snippet}
  {#snippet header(collapsed)}
    <span>{collapsed ? "+" : "New"}</span>
  {/snippet}
  <NavSection label="Views">
    <NavItem label="All tasks" active count={12} />
    <NavItem label="In progress" count={0} onclick={() => onpick?.("prog")} />
  </NavSection>
  <NavSection title="Projects" secondary>
    <NavItem label="Beta launch" href="#beta" hint="G" />
  </NavSection>
</Sidebar>
<p>open {open}</p>
<p>collapsed {collapsed}</p>
