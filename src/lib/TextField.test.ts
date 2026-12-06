import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import TextField from "./TextField.svelte";
import TextFieldHarness from "./fixtures/TextFieldHarness.svelte";

describe("TextField", () => {
  it("is a labelled text input that binds its value", async () => {
    render(TextFieldHarness);
    const input = screen.getByRole("textbox", { name: "Title" });
    expect(input).toHaveAttribute("type", "text");
    expect(input).toHaveAttribute("placeholder", "Issue title");
    await userEvent.setup().type(input, "Fix menus");
    expect(screen.getByTestId("echo")).toHaveTextContent("Fix menus");
  });

  it("describes the field with its help text", () => {
    render(TextFieldHarness, { props: { description: "Short and plain" } });
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription(
      "Short and plain",
    );
  });

  it("marks errors invalid and reads them in place of the help text", () => {
    render(TextFieldHarness, {
      props: { description: "Short and plain", error: "Add a title" },
    });
    const input = screen.getByRole("textbox");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(input).toHaveAccessibleDescription("Add a title");
    expect(screen.queryByText("Short and plain")).toBeNull();
  });

  it("passes disabled and required to the input", () => {
    render(TextFieldHarness, { props: { disabled: true, required: true } });
    const input = screen.getByRole("textbox", { name: "Title" });
    expect(input).toBeDisabled();
    expect(input).toBeRequired();
  });

  it("keeps a hidden label as the name", () => {
    render(TextFieldHarness, { props: { hideLabel: true } });
    expect(screen.getByRole("textbox", { name: "Title" })).toBeInTheDocument();
  });

  it("renders a textarea when multiline", async () => {
    render(TextFieldHarness, { props: { multiline: true } });
    const area = screen.getByRole("textbox", { name: "Notes" });
    expect(area.tagName).toBe("TEXTAREA");
    await userEvent.setup().type(area, "line one");
    expect(screen.getByTestId("echo")).toHaveTextContent("line one");
  });

  it("takes other input types", () => {
    render(TextField, { props: { label: "Email", type: "email" } });
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveAttribute(
      "type",
      "email",
    );
  });
});
