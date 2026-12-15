<!-- A ColumnRow in its ListColumns, with its props spread onto the row, for
     the tests that render every component by name. -->
<script lang="ts">
  import type { ComponentProps } from "svelte";
  import ColumnRow from "../ColumnRow.svelte";
  import ListColumns from "../ListColumns.svelte";

  let props: Partial<ComponentProps<typeof ColumnRow>> = $props();
</script>

<ListColumns columns={[{ id: "title", label: "Title" }]}>
  <ul>
    <ColumnRow {...props}>
      {#snippet cell()}x{/snippet}
    </ColumnRow>
  </ul>
</ListColumns>
