<script lang="ts">
  import { Combobox, type ComboboxOption } from "../../src";
  import Section from "./Section.svelte";

  let options = $state<ComboboxOption<string>[]>([
    { value: "website", label: "Website redesign" },
    { value: "beta", label: "Beta launch", keywords: "tasks tracker" },
    { value: "mica", label: "mica", keywords: "design styles" },
    { value: "server", label: "Mobile app" },
    { value: "garden", label: "Garden", disabled: true },
  ]);
  let project = $state<string | undefined>("beta");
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

<Section
  title="Quiet"
  note="Reads as the text around it, as wide as what it holds, with no box, icon or arrow, until you point at it or focus it."
>
  <p>
    Project:
    <Combobox
      quiet
      label="Project"
      placeholder="Add a project"
      {options}
      bind:value={project}
    />
  </p>
</Section>
