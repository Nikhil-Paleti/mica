import { mount } from "svelte";
import "../src/tokens.css";
import "../src/base.css";
import App from "./App.svelte";

mount(App, { target: document.getElementById("app")! });
