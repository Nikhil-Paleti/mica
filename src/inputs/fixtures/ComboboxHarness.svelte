<script lang="ts">
  import Combobox from "../Combobox.svelte";

  let {
    value = $bindable<string | undefined>(),
    oncreate,
    disabled,
  }: {
    value?: string;
    oncreate?: (text: string) => void;
    disabled?: boolean;
  } = $props();
  const options = [
    { value: "beta", label: "Beta launch" },
    { value: "mica", label: "mica", keywords: "design styles" },
    { value: "Website", label: "Website" },
    { value: "old", label: "Old site", disabled: true },
  ];
</script>

<Combobox label="Project" {options} bind:value {oncreate} {disabled} />
<p>value {value}</p>
