// Holiday themes moved to confetti. Keep this file at mica/holiday/v1.js so
// sites still pointing at this address pick up confetti automatically.
const CONFETTI_URL = "https://nikhil-paleti.github.io/confetti/v1.js";

if (
  typeof document !== "undefined" &&
  !document.querySelector(`script[src="${CONFETTI_URL}"]`)
) {
  const script = document.createElement("script");
  script.type = "module";
  script.async = true;
  script.src = CONFETTI_URL;
  document.head.append(script);
}

export {};
