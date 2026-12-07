<script lang="ts">
  import { Combobox, type ComboboxOption } from "../../src";
  import Section from "./Section.svelte";

  let options = $state<ComboboxOption<string>[]>([
    { value: "website", label: "Website redesign" },
    { value: "slate", label: "slate v1", keywords: "tasks tracker" },
    { value: "mica", label: "mica", keywords: "design styles" },
    { value: "server", label: "Home server" },
    { value: "garden", label: "Garden", disabled: true },
  ]);
  let project = $state<string | undefined>("slate");
</script>

<Section
  title="Combobox"
  note="Type to filter, loosely: try “hsv” or “design”."
>
  <div class="v3-row" style="align-items: end">
    <div style="width: 260px">
      <Combobox
        label="Project"
        {options}
        bind:value={project}
        oncreate={(text) => {
          const value = text.toLowerCase().replace(/\s+/g, "-");
          options = [...options, { value, label: text }];
          project = value;
        }}
      />
    </div>
    <span class="v3-muted">value: {project ?? "none"}</span>
  </div>
</Section>
