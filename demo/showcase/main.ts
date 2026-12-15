// The README's showcase: a sheet of mica components, no app around them.
// ?theme=light|dark picks the theme; ./dev.sh readme screenshots it.
import { mount } from "svelte";
import "../../src/tokens.css";
import "../../src/base.css";
import Showcase from "./Showcase.svelte";

mount(Showcase, { target: document.getElementById("app")! });
