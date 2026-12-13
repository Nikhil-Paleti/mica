<script lang="ts">
  import Combobox from "../Combobox.svelte";

  let {
    value = $bindable<string | undefined>(),
    oncreate,
  }: { value?: string; oncreate?: (text: string) => void } = $props();
  const options = [
    { value: "slate", label: "slate v1" },
    { value: "mica", label: "mica", keywords: "design styles" },
    { value: "tessera", label: "tessera" },
    { value: "old", label: "Old site", disabled: true },
  ];
</script>

<Combobox label="Project" {options} bind:value {oncreate} />
<p>value {value}</p>
