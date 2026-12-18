<script lang="ts">
  import ColumnRow from "../ColumnRow.svelte";
  import type { ListColumn } from "../columns.svelte";
  import ListColumns from "../ListColumns.svelte";

  let { projects, maxWidth }: { projects: string[]; maxWidth?: string } =
    $props();

  const columns: ListColumn[] = $derived([
    { id: "title", label: "Title" },
    { id: "project", label: "Project", width: "content", maxWidth },
  ]);
</script>

<ListColumns {columns}>
  <ul>
    {#each projects as project, i (i)}
      <ColumnRow onclick={() => {}}>
        {#snippet cell(column)}
          {column.id === "title" ? `Task ${i}` : project}
        {/snippet}
      </ColumnRow>
    {/each}
  </ul>
</ListColumns>
