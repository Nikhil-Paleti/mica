import { hydrate, mount } from "svelte";
import "../src/tokens.css";
import "../src/base.css";
import { snow } from "../src/utils/snow";
import Gallery from "./Gallery.svelte";

// Built pages arrive rendered (see prerender.ts) and only need to come alive;
// the dev server sends an empty page.
const target = document.getElementById("app")!;
(target.firstChild ? hydrate : mount)(Gallery, { target });
snow();
