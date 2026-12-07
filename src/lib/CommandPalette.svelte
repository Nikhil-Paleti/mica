<script lang="ts" module>
  /** A second way to run a command, with a modifier held on Enter. */
  export interface CommandAction {
    /** `mod` is ⌘ on Apple devices and Ctrl elsewhere. */
    modifier: "mod" | "alt" | "shift";
    /** What it does, verb first: "Open in new tab", "Copy link". Shown in the hints. */
    label: string;
    run: () => void;
  }

  export interface Command {
    id: string;
    /** What it does, verb first: "New task", "Go to Habits". */
    label: string;
    /** Heading it's listed under: "Actions", "Go to", "Tasks". */
    group?: string;
    /** Extra words that also find it, not shown. */
    keywords?: string;
    /** Its shortcut, shown on the right: ["C"] or ["⌘", "K"]. */
    keys?: string[];
    /** A second, quieter text after the label, e.g. a task's key. */
    detail?: string;
    run: () => void;
    /** Other ways to run it: ⌘↵, ⌥↵ or ⇧↵. */
    actions?: CommandAction[];
    /** What Enter does, for the hints ("Open", "Run"). Default "Run". */
    enterLabel?: string;
  }

  /** True on Apple devices, where `mod` means ⌘. */
  export function isApple(): boolean {
    if (typeof navigator === "undefined") return false;
    const platform =
      (navigator as Navigator & { userAgentData?: { platform?: string } })
        .userAgentData?.platform ?? navigator.platform;
    return /mac|iphone|ipad|ipod/i.test(platform ?? "");
  }
</script>

<script lang="ts">
  import type { Snippet } from "svelte";
  import Dialog from "./Dialog.svelte";
  import Highlight from "./Highlight.svelte";
  import Kbd from "./Kbd.svelte";
  import { step } from "./list";
  import { rank, type Match } from "./match";

  interface Props {
    /** Bindable. The app opens it on Cmd+K. */
    open?: boolean;
    commands: Command[];
    /** What's typed. Bindable, so the app can add results for it (e.g. matching tasks). */
    query?: string;
    placeholder?: string;
    emptyText?: string;
    /** Name read by screen readers. */
    label?: string;
    /** Leading icon for a command. */
    icon?: Snippet<[Command]>;
    /** Group order. Groups not listed come after, in the order they appear. */
    groups?: string[];
    /** Most rows shown per group while filtering. */
    limit?: number;
    /** The command the keyboard or pointer is on. Bindable (read it, e.g. for a preview). */
    highlighted?: Command;
    /** Draw a hint row under the list: Enter and the highlighted command's modifier actions. */
    hints?: boolean;
    /** Your own row under the list, given the highlighted command. Replaces `hints`. */
    footer?: Snippet<[Command | undefined]>;
  }

  let {
    open = $bindable(false),
    commands,
    query = $bindable(""),
    placeholder = "Type a command or search…",
    emptyText = "No results",
    label = "Command palette",
    icon,
    groups = [],
    limit = 8,
    highlighted = $bindable(),
    hints = false,
    footer,
  }: Props = $props();

  const apple = isApple();
  const modKey = apple ? "⌘" : "Ctrl";
  const symbols: Record<CommandAction["modifier"], string> = {
    mod: modKey,
    alt: apple ? "⌥" : "Alt",
    shift: "⇧",
  };

  const uid = $props.id();
  const optionId = (index: number) => `${uid}-option-${index}`;
  let active = $state(0);

  interface Row {
    command: Command;
    match: Match;
  }

  const sections = $derived.by(() => {
    const ranked = rank(commands, query, (c) =>
      c.keywords ? `${c.label} ${c.keywords}` : c.label,
    );
    const byGroup = new Map<string, Row[]>();
    for (const g of groups) byGroup.set(g, []);
    for (const { item, match } of ranked) {
      const key = item.group ?? "";
      if (!byGroup.has(key)) byGroup.set(key, []);
      byGroup.get(key)!.push({ command: item, match });
    }
    // While filtering, the group with the best match goes first.
    const list = [...byGroup.entries()]
      .filter(([, rows]) => rows.length)
      .map(([group, rows]) => ({
        group,
        rows: query.trim() ? rows.slice(0, limit) : rows,
      }));
    if (query.trim()) {
      list.sort((a, b) => b.rows[0]!.match.score - a.rows[0]!.match.score);
    }
    return list;
  });
  const rows = $derived(sections.flatMap((s) => s.rows));

  $effect(() => {
    highlighted = open ? rows[active]?.command : undefined;
  });

  $effect(() => {
    void query;
    active = 0;
  });

  $effect(() => {
    if (!open) query = "";
  });

  $effect(() => {
    if (open && active >= 0) {
      document
        .getElementById(optionId(active))
        ?.scrollIntoView?.({ block: "nearest" });
    }
  });

  function run(index: number, modifier?: CommandAction["modifier"]) {
    const command = rows[index]?.command;
    if (!command) return;
    const action = modifier
      ? command.actions?.find((a) => a.modifier === modifier)
      : undefined;
    // A modifier the command has no action for does nothing.
    if (modifier && !action) return;
    open = false;
    // Let the dialog close and focus return before the command runs.
    queueMicrotask(action ? action.run : command.run);
  }

  function modifierOf(
    event: KeyboardEvent | MouseEvent,
  ): CommandAction["modifier"] | undefined {
    if (apple ? event.metaKey : event.ctrlKey) return "mod";
    if (event.altKey) return "alt";
    if (event.shiftKey) return "shift";
    return undefined;
  }

  function onKey(event: KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      active = step(rows.length, active, event.key === "ArrowDown" ? 1 : -1);
    } else if (event.key === "Enter" && !event.isComposing) {
      event.preventDefault();
      run(active, modifierOf(event));
    } else if (event.key === "Home" && event.ctrlKey) {
      active = 0;
    }
  }

  const indexOf = (row: Row) => rows.indexOf(row);
</script>

<Dialog bind:open title={label} headerless glass class="mica-palette">
  <div class="palette">
    <div class="search">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" />
      </svg>
      <!-- svelte-ignore a11y_autofocus -->
      <input
        bind:value={query}
        type="text"
        role="combobox"
        aria-label={label}
        aria-expanded="true"
        aria-controls="{uid}-list"
        aria-autocomplete="list"
        aria-activedescendant={rows.length ? optionId(active) : undefined}
        {placeholder}
        autocomplete="off"
        spellcheck="false"
        autofocus
        onkeydown={onKey}
      />
    </div>
    <div id="{uid}-list" class="list" role="listbox" aria-label={label}>
      {#each sections as section (section.group)}
        <div
          class="group"
          role="group"
          aria-labelledby={section.group
            ? `${uid}-g-${section.group}`
            : undefined}
        >
          {#if section.group}
            <div
              id="{uid}-g-{section.group}"
              class="caption"
              role="presentation"
            >
              {section.group}
            </div>
          {/if}
          {#each section.rows as row (row.command.id)}
            {@const index = indexOf(row)}
            <!-- Keys are handled by the input through aria-activedescendant. -->
            <!-- svelte-ignore a11y_click_events_have_key_events -->
            <div
              id={optionId(index)}
              class="option"
              class:active={index === active}
              role="option"
              tabindex="-1"
              aria-selected={index === active}
              onmousedown={(event) => event.preventDefault()}
              onpointermove={() => (active = index)}
              onclick={(event) => run(index, modifierOf(event))}
            >
              {#if icon}<span class="icon">
                  {@render icon(row.command)}
                </span>{/if}
              <span class="label">
                <Highlight
                  text={row.command.label}
                  ranges={row.match.ranges.filter(
                    ([s]) => s < row.command.label.length,
                  )}
                />
                {#if row.command.detail}
                  <span class="detail">{row.command.detail}</span>
                {/if}
              </span>
              {#if row.command.keys}<Kbd keys={row.command.keys} />{/if}
            </div>
          {/each}
        </div>
      {:else}
        <div class="empty">{emptyText}</div>
      {/each}
    </div>
    {#if footer}
      <div class="footer">{@render footer(highlighted)}</div>
    {:else if hints}
      <div class="footer hints" aria-hidden="true">
        {#if highlighted}
          <span class="hint">
            <Kbd keys="↵" />{highlighted.enterLabel ?? "Run"}
          </span>
          {#each highlighted.actions ?? [] as action (action.modifier)}
            <span class="hint">
              <Kbd keys={[symbols[action.modifier], "↵"]} />{action.label}
            </span>
          {/each}
        {/if}
        <span class="hint end"><Kbd keys="esc" />Close</span>
      </div>
    {/if}
  </div>
</Dialog>

<style>
  :global(.mica-dialog.mica-palette) {
    max-width: 600px;
  }
  :global(.mica-dialog.mica-palette .body) {
    padding: 0;
  }
  .palette {
    display: flex;
    flex-direction: column;
    max-height: min(480px, 70dvh);
  }
  .search {
    display: flex;
    flex: none;
    align-items: center;
    gap: 10px;
    height: 52px;
    padding: 0 var(--mica-space-4);
    border-bottom: var(--mica-line-width) solid var(--mica-glass-line);
    color: var(--mica-text-3);
  }
  input {
    flex: 1;
    min-width: 0;
    height: 100%;
    padding: 0;
    border: 0;
    background: none;
    color: var(--mica-text);
    font: var(--mica-type-body-lg);
    outline: none;
  }
  input::placeholder {
    color: var(--mica-text-3);
  }
  .list {
    flex: 1;
    min-height: 0;
    padding: 6px;
    overflow-y: auto;
  }
  .caption {
    padding: 8px 10px 4px;
    color: var(--mica-text-3);
    font: var(--mica-type-caption);
    font-weight: var(--mica-weight-semibold);
  }
  .option {
    display: flex;
    align-items: center;
    gap: 10px;
    height: 36px;
    padding: 0 10px;
    border-radius: var(--mica-radius-md);
    cursor: default;
  }
  .option.active {
    background: var(--mica-accent-soft);
  }
  .icon {
    display: inline-flex;
    flex: none;
    width: var(--mica-icon-md);
    height: var(--mica-icon-md);
    color: var(--mica-text-2);
  }
  .icon :global(svg) {
    width: 100%;
    height: 100%;
  }
  .label {
    display: flex;
    flex: 1;
    gap: var(--mica-space-2);
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
  }
  .detail {
    overflow: hidden;
    color: var(--mica-text-3);
    text-overflow: ellipsis;
  }
  .footer {
    display: flex;
    flex: none;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--mica-space-1) var(--mica-space-4);
    min-height: 36px;
    padding: 6px var(--mica-space-4);
    border-top: var(--mica-line-width) solid var(--mica-glass-line);
    color: var(--mica-text-3);
    font: var(--mica-type-small);
  }
  .hint {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .hint.end {
    margin-left: auto;
  }
  .empty {
    padding: var(--mica-space-8) var(--mica-space-4);
    color: var(--mica-text-3);
    text-align: center;
  }
  /* iOS zooms the page into fields with text under 16px. */
  @media (pointer: coarse) {
    input {
      font-size: max(var(--mica-font-size-touch), 1em);
    }
  }
</style>
