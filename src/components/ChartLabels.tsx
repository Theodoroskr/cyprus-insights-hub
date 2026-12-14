import { useEffect } from "react";

/**
 * Gives every chart on the site a spoken description for screen readers:
 * "Chart: <nearest heading>". Charts keep their visible numbers in tooltips and tables.
 */
function heading(el: Element): string {
  let node: Element | null = el;
  for (let i = 0; node && i < 8; i++, node = node.parentElement) {
    // The heading closest before the chart inside this ancestor (its card title, not the page title).
    const before = Array.from(node.querySelectorAll("h1,h2,h3,h4,[data-chart-title]")).filter(
      (h) => h.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING && h.textContent?.trim(),
    );
    if (before.length) return before[before.length - 1].textContent!.trim();
  }
  return "";
}

export function labelCharts(root: ParentNode = document) {
  root.querySelectorAll("svg.recharts-surface:not([data-a11y])").forEach((svg) => {
    svg.setAttribute("data-a11y", "1");
    // Legend swatches are tiny svgs too; the legend text already names them.
    if (svg.closest(".recharts-legend-wrapper")) { svg.setAttribute("aria-hidden", "true"); return; }
    const title = heading(svg);
    const greek = document.documentElement.lang === "el";
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", `${greek ? "Γράφημα" : "Chart"}${title ? `: ${title}` : ""}`);
    svg.setAttribute("data-a11y", "1");
  });
}

export default function ChartLabels() {
  useEffect(() => {
    labelCharts();
    let t = 0;
    const obs = new MutationObserver(() => { window.clearTimeout(t); t = window.setTimeout(() => labelCharts(), 200); });
    obs.observe(document.body, { childList: true, subtree: true });
    return () => { obs.disconnect(); window.clearTimeout(t); };
  }, []);
  return null;
}
