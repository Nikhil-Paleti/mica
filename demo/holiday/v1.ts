// The docs site serves this as holiday/v1.js, the one line a website or app
// loads for mica's holiday themes. Each theme knows its own days. A change here
// reaches everyone who loads it, so one that breaks them goes in a v2 instead.
import { on } from "../../snow.json";
import { fall } from "../../src/utils/snow";
import css from "../../src/utils/snow.css?raw";

if (on) {
  // Not a <style>, which a security policy (CSP) can block.
  const sheet = new CSSStyleSheet();
  sheet.replaceSync(css);
  document.adoptedStyleSheets.push(sheet);
  fall();
}
