<script lang="ts">
  import { Button, SidePanel, TextField } from "../../src";
  import Section from "./Section.svelte";

  let open = $state(false);
</script>

<Section
  title="SidePanel"
  note="A Sheet with the same props, and closeLabel for the name of its close button. To keep something beside the page all the time, put a second Panel in the app frame."
>
  <Button onclick={() => (open = true)}>Open panel</Button>
</Section>

<SidePanel bind:open title="Draft the launch post">
  <TextField label="Title" value="Draft the launch post" />
</SidePanel>
