<script lang="ts">
  import {
    DateField,
    Field,
    SegmentedControl,
    Select,
    Slider,
    TimeField,
    ToggleButton,
  } from "../../src";
  import Section from "./Section.svelte";

  let status = $state("todo");
  let due: string | undefined = $state();
  let doOn: string | undefined = $state("2026-12-22");
  let at: string | undefined = $state("09:15");
  let focus = $state(60);
  let view = $state("list");
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  let on = $state([true, false, true, false, true, false, false]);
</script>

<Section
  title="Field and visible labels"
  note="Select, DateField and SegmentedControl take showLabel. Field labels anything else, alone, as a group, or inline; labelWidth fixes the inline label column so rows line up, and an inline label stays beside the first row when its controls wrap."
>
  <div class="v3-stack">
    <div class="v3-row">
      <Select
        label="Status"
        showLabel
        bind:value={status}
        options={[
          { value: "todo", label: "Todo" },
          { value: "progress", label: "In progress" },
          { value: "done", label: "Done" },
        ]}
      />
      <DateField label="Due date" showLabel bind:value={due} />
      <SegmentedControl
        label="View"
        showLabel
        bind:value={view}
        options={[
          { value: "list", label: "List" },
          { value: "board", label: "Board" },
        ]}
      />
    </div>
    <Field
      label="Repeat on"
      mode="group"
      description="The habit is due on these days."
    >
      {#snippet children()}
        {#each days as day, index (day)}
          <ToggleButton size="sm" bind:pressed={on[index]}>{day}</ToggleButton>
        {/each}
      {/snippet}
    </Field>
    <div class="inline">
      <Field label="Status" inline labelWidth="72px">
        {#snippet children({ id })}
          <Select
            {id}
            label="Status"
            size="sm"
            bind:value={status}
            options={[
              { value: "todo", label: "Todo" },
              { value: "progress", label: "In progress" },
              { value: "done", label: "Done" },
            ]}
          />
        {/snippet}
      </Field>
      <Field label="Due" inline labelWidth="72px">
        {#snippet children({ id })}
          <DateField {id} label="Due" size="sm" bind:value={due} />
        {/snippet}
      </Field>
      <Field label="Do on" inline labelWidth="72px" mode="group">
        {#snippet children()}
          <DateField label="Day" size="sm" bind:value={doOn} />
          <TimeField label="Time" size="sm" bind:value={at} />
        {/snippet}
      </Field>
      <Field label="Focus" inline labelWidth="72px">
        {#snippet children({ id })}
          <Slider {id} label="Focus" bind:value={focus} />
        {/snippet}
      </Field>
    </div>
  </div>
</Section>

<style>
  .inline {
    display: grid;
    gap: var(--mica-space-2);
    max-width: 260px;
  }
</style>
