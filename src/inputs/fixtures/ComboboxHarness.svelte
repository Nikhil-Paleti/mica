<script lang="ts">
  import Combobox from "../Combobox.svelte";

  let {
    value = $bindable<string | undefined>(),
    oncreate,
  }: { value?: string; oncreate?: (text: string) => void } = $props();
  const options = [
    { value: "beta", label: "Beta launch" },
    { value: "mica", label: "mica", keywords: "design styles" },
    { value: "Website", label: "Website" },
    { value: "old", label: "Old site", disabled: true },
  ];
</script>

<Combobox label="Project" {options} bind:value {oncreate} />
<p>value {value}</p>
