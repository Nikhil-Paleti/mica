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
    /** A second, quieter text after the label, e.g. a task's key. Kept whole when the row is narrow: the label is cut first. */
    detail?: string;
    /** A muted note at the end of the row, before its shortcut: a state or a count ("Active", "3 open"). */
    hint?: string;
    run: () => void;
    /** Other ways to run it: ⌘↵, ⌥↵ or ⇧↵. */
    actions?: CommandAction[];
    /** What Enter does, for the hints ("Open", "Run"). Default "Run". */
    enterLabel?: string;
  }

  /** The words a CommandPalette shows of its own. Pass any of them in `labels`. */
  export interface CommandPaletteLabels {
    /** Shown when nothing matches. */
    empty: string;
    /** Hint for Enter when the command has no `enterLabel`. */
    run: string;
    /** Hint for Escape. */
    close: string;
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
  import { Command as Cmd } from "bits-ui";
  import type { Snippet } from "svelte";
  import type { ClassValue, HTMLAttributes } from "svelte/elements";
  import Dialog from "./Dialog.svelte";
  import Highlight from "../display/Highlight.svelte";
  import Kbd from "../display/Kbd.svelte";
  import { rank, type Match } from "../utils/match";
  import { withLabels } from "../utils/locale";

  interface Props extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "class" | "children" | "title" | "onsubmit" | "onclose"
  > {
    /** Bindable. The app opens it on Cmd+K. */
    open?: boolean;
    commands: Command[];
    /** What's typed. Bindable, so the app can add results for it (e.g. matching tasks). */
    query?: string;
    placeholder?: string;
    /**
     * Its own words, for another language; each one left out stays English.
     * `empty`: "No results"; `run`: "Run"; `close`: "Close".
     */
    labels?: Partial<CommandPaletteLabels>;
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
    class?: ClassValue;
    /** The floating panel while it is open (null while closed): `bind:ref`. */
    ref?: HTMLDivElement | null;
  }

  let {
    open = $bindable(false),
    commands,
    query = $bindable(""),
    placeholder = "Type a command or search…",
    labels,
    label = "Command palette",
    icon,
    groups = [],
    limit = 8,
    highlighted = $bindable(),
    hints = false,
    footer,
    class: className = "",
    ref = $bindable(null),
    ...rest
  }: Props = $props();

  const words = $derived(
    withLabels({ empty: "No results", run: "Run", close: "Close" }, labels),
  );

  // Read after mount, so the server and the first render in the browser agree.
  let apple = $state(false);
  $effect(() => {
    apple = isApple();
  });
  const symbols: Record<CommandAction["modifier"], string> = $derived({
    mod: apple ? "⌘" : "Ctrl",
    alt: apple ? "⌥" : "Alt",
    shift: "⇧",
  });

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

  /** Id of the highlighted command; Bits UI moves it with keys and pointer. */
  let current = $state("");

  // Each new query starts on the best match.
  $effect.pre(() => {
    current = rows[0]?.command.id ?? "";
  });

  $effect(() => {
    highlighted = open
      ? rows.find((row) => row.command.id === current)?.command
      : undefined;
  });

  $effect(() => {
    if (!open) query = "";
  });

  function run(command: Command, modifier?: CommandAction["modifier"]) {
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

  /** Enter runs here, so a held modifier picks the command's other action. */
  function onKey(event: KeyboardEvent) {
    if (event.key !== "Enter" || event.isComposing) return;
    event.preventDefault();
    event.stopPropagation();
    const command = rows.find((row) => row.command.id === current)?.command;
    if (command) run(command, modifierOf(event));
  }

  /** Last pointer press on a row, for its modifiers: Bits UI's onSelect has none. */
  let pressed: MouseEvent | undefined;

  function runPressed(command: Command) {
    const modifier = pressed ? modifierOf(pressed) : undefined;
    pressed = undefined;
    run(command, modifier);
  }
</script>

<Dialog
  {...rest}
  bind:open
  bind:ref
  title={label}
  headerless
  glass
  class={["mica-command-palette", className]}
>
  <Cmd.Root shouldFilter={false} loop bind:value={current} {label}>
    {#snippet child({ props })}
      <div {...props} class="mica-command-palette-palette">
        <div class="mica-command-palette-search">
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
          <Cmd.Input aria-label={label} value={query}>
            {#snippet child({ props })}
              <!-- svelte-ignore a11y_autofocus -->
              <input
                {...props}
                {placeholder}
                autocomplete="off"
                spellcheck="false"
                autofocus
                value={query}
                oninput={(event) => {
                  query = event.currentTarget.value;
                  (props.oninput as ((e: Event) => void) | undefined)?.(event);
                }}
                onkeydown={(event) => {
                  onKey(event);
                  if (!event.defaultPrevented)
                    (
                      props.onkeydown as
                        ((e: KeyboardEvent) => void) | undefined
                    )?.(event);
                }}
              />
            {/snippet}
          </Cmd.Input>
        </div>
        <Cmd.List aria-label={label}>
          {#snippet child({ props })}
            <div {...props} class="mica-command-palette-list">
              <Cmd.Viewport>
                {#snippet child({ props })}
                  <div {...props} class="mica-command-palette-viewport">
                    {#each sections as section (section.group)}
                      <Cmd.Group value={section.group || "-"}>
                        {#snippet child({ props })}
                          <div {...props} class="mica-command-palette-group">
                            {#if section.group}
                              <Cmd.GroupHeading>
                                {#snippet child({ props })}
                                  <div
                                    {...props}
                                    class="mica-command-palette-caption"
                                  >
                                    {section.group}
                                  </div>
                                {/snippet}
                              </Cmd.GroupHeading>
                            {/if}
                            <Cmd.GroupItems>
                              {#each section.rows as row (row.command.id)}
                                <Cmd.Item
                                  value={row.command.id}
                                  onSelect={() => runPressed(row.command)}
                                >
                                  {#snippet child({ props })}
                                    <div
                                      {...props}
                                      class="mica-command-palette-option"
                                      onpointerdown={(event) =>
                                        (pressed = event)}
                                    >
                                      {#if icon}<span
                                          class="mica-command-palette-icon"
                                        >
                                          {@render icon(row.command)}
                                        </span>{/if}
                                      <span class="mica-command-palette-label">
                                        <span
                                          class="mica-command-palette-title"
                                        >
                                          <Highlight
                                            text={row.command.label}
                                            ranges={row.match.ranges.filter(
                                              ([s]) =>
                                                s < row.command.label.length,
                                            )}
                                          />
                                        </span>
                                        {#if row.command.detail}
                                          <span
                                            class="mica-command-palette-detail"
                                          >
                                            {row.command.detail}
                                          </span>
                                        {/if}
                                      </span>
                                      {#if row.command.hint}
                                        <span
                                          class="mica-command-palette-row-hint"
                                        >
                                          {row.command.hint}
                                        </span>
                                      {/if}
                                      {#if row.command.keys}
                                        <Kbd keys={row.command.keys} />
                                      {/if}
                                    </div>
                                  {/snippet}
                                </Cmd.Item>
                              {/each}
                            </Cmd.GroupItems>
                          </div>
                        {/snippet}
                      </Cmd.Group>
                    {:else}
                      <div class="mica-command-palette-empty">
                        {words.empty}
                      </div>
                    {/each}
                  </div>
                {/snippet}
              </Cmd.Viewport>
            </div>
          {/snippet}
        </Cmd.List>
        {#if footer}
          <div class="mica-command-palette-footer">
            {@render footer(highlighted)}
          </div>
        {:else if hints}
          <div class="mica-command-palette-footer hints" aria-hidden="true">
            {#if highlighted}
              <span class="mica-command-palette-hint">
                <Kbd keys="↵" />{highlighted.enterLabel ?? words.run}
              </span>
              {#each highlighted.actions ?? [] as action (action.modifier)}
                <span class="mica-command-palette-hint">
                  <Kbd keys={[symbols[action.modifier], "↵"]} />{action.label}
                </span>
              {/each}
            {/if}
            <span class="mica-command-palette-hint end">
              <Kbd keys="esc" />{words.close}
            </span>
          </div>
        {/if}
      </div>
    {/snippet}
  </Cmd.Root>
</Dialog>

<style>
  @layer mica {
    :global(.mica-dialog.mica-command-palette) {
      max-width: 600px;
    }
    :global(.mica-dialog.mica-command-palette .mica-dialog-body) {
      padding: 0;
    }
    .mica-command-palette-palette {
      display: flex;
      flex-direction: column;
      max-height: min(480px, 70dvh);
    }
    .mica-command-palette-search {
      display: flex;
      flex: none;
      align-items: center;
      gap: 10px;
      height: var(--mica-control-lg);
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
      font: var(--mica-type-body);
      outline: none;
    }
    input::placeholder {
      color: var(--mica-text-3);
    }
    .mica-command-palette-list {
      display: flex;
      flex: 1;
      flex-direction: column;
      min-height: 0;
    }
    .mica-command-palette-viewport {
      flex: 1;
      min-height: 0;
      padding: var(--mica-space-1);
      overflow-y: auto;
    }
    .mica-command-palette-caption {
      padding: var(--mica-space-3) var(--mica-space-3) var(--mica-space-2);
      color: var(--mica-text-3);
      font: var(--mica-type-caption);
      font-weight: var(--mica-weight-medium);
    }
    .mica-command-palette-group:first-child .mica-command-palette-caption {
      padding-top: var(--mica-space-2);
    }
    .mica-command-palette-option {
      display: flex;
      align-items: center;
      gap: 10px;
      height: var(--mica-row);
      padding: 0 var(--mica-space-3);
      border-radius: var(--mica-radius-xs);
      cursor: default;
      outline: none;
    }
    .mica-command-palette-option[data-selected] {
      background: var(--mica-muted);
    }
    .mica-command-palette-icon {
      display: inline-flex;
      flex: none;
      width: var(--mica-icon-md);
      height: var(--mica-icon-md);
      color: var(--mica-text-2);
    }
    .mica-command-palette-icon :global(svg) {
      width: 100%;
      height: 100%;
    }
    .mica-command-palette-label {
      display: flex;
      flex: 1;
      gap: var(--mica-space-2);
      min-width: 0;
      overflow: hidden;
      white-space: nowrap;
    }
    .mica-command-palette-title {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    /* The detail (often an id) keeps its width and the label is cut first;
       only a detail longer than half the row is cut too. */
    .mica-command-palette-detail {
      flex: none;
      max-width: 50%;
      overflow: hidden;
      color: var(--mica-text-3);
      text-overflow: ellipsis;
    }
    .mica-command-palette-row-hint {
      flex: none;
      color: var(--mica-text-3);
      font: var(--mica-type-small);
      white-space: nowrap;
    }
    .mica-command-palette-footer {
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
    .mica-command-palette-hint {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .mica-command-palette-hint.end {
      margin-left: auto;
    }
    .mica-command-palette-empty {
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
  }
</style>
