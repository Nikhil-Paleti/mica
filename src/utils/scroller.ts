/** What `node` scrolls in: itself or its closest scrolling ancestor, else the page. */
export function scrollerOf(node: Element): Element {
  const page = document.scrollingElement ?? document.documentElement;
  for (
    let el: Element | null = node;
    el && el !== document.body && el !== page;
    el = el.parentElement
  )
    if (/auto|scroll/.test(getComputedStyle(el).overflowY)) return el;
  return page;
}
