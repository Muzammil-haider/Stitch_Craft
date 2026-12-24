"use client";

import { useEffect } from "react";

const firstSet = [
  [84, 13, 2, 5.2, 0], [68, 19, 3, 4.5, -1.2], [92, 27, 13, 6.2, -2.4],
  [52, 34, 2, 5.8, -.8], [78, 40, 22, 6.8, -3.4], [96, 48, 3, 4.9, -2],
  [61, 55, 11, 5.4, -1.6], [84, 63, 2, 6.5, -4.1], [47, 72, 3, 4.6, -.4],
  [70, 82, 15, 7.2, -2.8], [94, 91, 2, 5.6, -1], [55, 96, 5, 6.1, -3.8],
  [73, 8, 1.5, 4.8, -2.2], [89, 18, 3, 5.9, -4.6], [57, 47, 2, 6.4, -3],
  [98, 71, 2, 4.4, -1.4], [64, 30, 3, 7.1, -5], [81, 53, 4, 5.1, -3.3],
  [51, 88, 2, 6.7, -2.6], [91, 81, 5, 5.7, -.6], [75, 70, 2, 4.7, -4.4],
  [60, 21, 2, 5.5, -1.8], [87, 35, 3, 6.3, -3.6], [69, 59, 2, 4.3, -.9],
  [95, 60, 9, 7, -4.8], [54, 64, 2, 5.3, -2.9], [80, 93, 4, 6.6, -1.1],
] as const;

const secondSet = firstSet.map(([x, y, size, , delay], index) => [
    50 + ((x + 24) % 50),
    (y + 39) % 100,
    Math.max(1.5, size * (index % 3 === 0 ? 0.82 : 1)),
    12 + (index % 7) * 1.2,
    delay - 2.6 - (index % 4) * 0.7,
  ] as const);
const particles = [
  ...firstSet,
  ...secondSet,
];

function addParticles(hero: Element) {
  if (hero.querySelector(":scope > .hero-particle-field")) return;

  const field = document.createElement("div");
  field.className = "hero-particle-field";
  field.setAttribute("aria-hidden", "true");

  particles.forEach(([x, y, size, duration, delay], index) => {
    const dot = document.createElement("span");
    dot.className = "hero-particle";
    dot.style.setProperty("--x", `${x}%`);
    dot.style.setProperty("--y", `${y}%`);
    dot.style.setProperty("--size", `${Math.max(1, size * .5)}px`);
    dot.style.setProperty("--duration", `${duration}s`);
    dot.style.setProperty("--delay", `${delay}s`);
    const driftX = ((index % 5) - 2) * 3;
    const driftY = ((index % 4) - 1.5) * 3;
    dot.style.setProperty("--drift-x", `${driftX}px`);
    dot.style.setProperty("--drift-y", `${driftY}px`);
    dot.style.setProperty("--drift-x-reverse", `${-driftX}px`);
    dot.style.setProperty("--drift-y-half", `${driftY * .5}px`);
    dot.style.setProperty("--drift-x-half", `${driftX * .45}px`);
    dot.style.setProperty("--drift-y-reverse", `${-driftY}px`);
    field.append(dot);
  });

  hero.append(field);
}

export function HeroMotion() {
  useEffect(() => {
    const selector = ".page-hero, .hero";
    document.querySelectorAll(selector).forEach(addParticles);

    const observer = new MutationObserver((records) => {
      records.forEach((record) => record.addedNodes.forEach((node) => {
        if (!(node instanceof HTMLElement)) return;
        if (node.matches(selector)) addParticles(node);
        node.querySelectorAll(selector).forEach(addParticles);
      }));
    });
    observer.observe(document.body, { childList: true, subtree: true });

    return () => observer.disconnect();
  }, []);

  return null;
}
