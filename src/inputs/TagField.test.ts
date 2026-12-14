import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import TagField from "./TagField.svelte";

const setup = (props: Record<string, unknown> = {}) => {
  const onchange = vi.fn();
  render(TagField, { props: { label: "Watch terms", onchange, ...props } });
  return { onchange, user: userEvent.setup() };
};
const tags = () =>
  screen.queryAllByRole("listitem").map((item) => item.textContent?.trim());

describe("TagField", () => {
  it("adds a value on Enter and on comma, and says so", async () => {
    const { onchange, user } = setup();
    const field = screen.getByRole("textbox", { name: "Watch terms" });
    await user.type(field, "rover{Enter}lidar,");
    expect(tags()).toEqual(["rover", "lidar"]);
    expect(field).toHaveValue("");
    expect(onchange).toHaveBeenLastCalledWith(["rover", "lidar"]);
    expect(screen.getByRole("status")).toHaveTextContent("Added lidar");
    expect(screen.getByRole("list", { name: "Watch terms" })).toBeTruthy();
  });

  it("skips empty values and ones already there, whatever their case", async () => {
    const { onchange, user } = setup({ values: ["Rover"] });
    const field = screen.getByRole("textbox", { name: "Watch terms" });
    await user.type(field, "   {Enter}rover{Enter}");
    expect(tags()).toEqual(["Rover"]);
    expect(onchange).not.toHaveBeenCalled();
  });

  it("splits pasted text at commas and keeps the last piece to finish", async () => {
    const { user } = setup();
    const field = screen.getByRole("textbox", { name: "Watch terms" });
    await user.click(field);
    await user.paste("arm, gripper,  , servo");
    expect(tags()).toEqual(["arm", "gripper"]);
    expect(field).toHaveValue(" servo");
  });

  it("adds what is typed when the field loses focus", async () => {
    const { user } = setup();
    await user.type(
      screen.getByRole("textbox", { name: "Watch terms" }),
      "camera",
    );
    await user.tab();
    expect(tags()).toEqual(["camera"]);
  });

  it("tidies values with normalize, and refuses what it empties", async () => {
    const { user } = setup({
      normalize: (v: string) => (v === "x" ? "" : v.toUpperCase()),
    });
    await user.type(
      screen.getByRole("textbox", { name: "Watch terms" }),
      "cutlass{Enter}x{Enter}",
    );
    expect(tags()).toEqual(["CUTLASS"]);
  });

  it("removes with its named button, then Backspace steps onto the last tag and removes it", async () => {
    const { onchange, user } = setup({ values: ["07:00", "12:30", "18:00"] });
    await user.click(screen.getByRole("button", { name: "Remove 12:30" }));
    expect(tags()).toEqual(["07:00", "18:00"]);
    expect(screen.getByRole("button", { name: "Remove 07:00" })).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent("Removed 12:30");

    const field = screen.getByRole("textbox", { name: "Watch terms" });
    await user.click(field);
    await user.keyboard("{Backspace}");
    expect(screen.getByRole("button", { name: "Remove 18:00" })).toHaveFocus();
    expect(tags()).toHaveLength(2);
    await user.keyboard("{Backspace}");
    expect(tags()).toEqual(["07:00"]);
    expect(onchange).toHaveBeenLastCalledWith(["07:00"]);
  });

  it("links its help and error to the field", () => {
    setup({ description: "Press Enter after each term", error: "Add a term" });
    const field = screen.getByRole("textbox", { name: "Watch terms" });
    expect(field).toHaveAttribute("aria-invalid", "true");
    expect(field).toHaveAccessibleDescription("Add a term");
  });
});
