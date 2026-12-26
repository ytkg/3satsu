// @vitest-environment happy-dom
import { afterEach, expect, test, vi } from "vitest";

afterEach(() => {
  document.body.innerHTML = "";
  document.documentElement.className = "";
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

test("mast hides on downward scrolling, returns on upward scrolling, and resets at the top", async () => {
  document.body.innerHTML = '<header class="mast">header</header>';
  const mast = document.querySelector<HTMLElement>(".mast")!;
  vi.spyOn(mast, "offsetHeight", "get").mockReturnValue(60);
  vi.spyOn(document.documentElement, "scrollHeight", "get").mockReturnValue(1600);
  let y = 0;
  vi.spyOn(window, "scrollY", "get").mockImplementation(() => y);
  const frame = vi.fn((callback: FrameRequestCallback) => {
    callback(0);
    return 1;
  });
  vi.stubGlobal("requestAnimationFrame", frame);
  const add = vi.spyOn(window, "addEventListener");
  await import("./mast-scroll.ts");
  try {
    expect(document.documentElement.style.getPropertyValue("--mast-height")).toBe("60px");
    expect(mast.classList.contains("is-tucked")).toBe(false);
    function scroll(position: number) {
      y = position;
      window.dispatchEvent(new Event("scroll"));
    }
    scroll(120);
    expect(mast.classList.contains("is-tucked")).toBe(true);
    scroll(140);
    scroll(130);
    expect(mast.classList.contains("is-tucked")).toBe(true);
    scroll(120);
    expect(mast.classList.contains("is-tucked")).toBe(false);
    scroll(0);
    expect(mast.classList.contains("is-tucked")).toBe(false);
    // A page restored from the browser back/forward cache can have a different scroll position.
    const restored = Object.assign(new Event("pageshow"), { persisted: true });
    y = 180;
    window.dispatchEvent(restored);
    expect(mast.classList.contains("is-tucked")).toBe(true);
    y = 0;
    window.dispatchEvent(restored);
    expect(mast.classList.contains("is-tucked")).toBe(false);
  } finally {
    for (const [type, listener] of add.mock.calls) window.removeEventListener(type, listener);
  }
});
