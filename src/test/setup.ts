import "@testing-library/jest-dom/vitest";

Object.defineProperty(window, "scrollTo", {
  writable: true,
  value: () => {},
});

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});

// Mock 2D canvas for Three.js anime face texture tests
const mockGradient = {
  addColorStop: () => {},
};

const mockCanvasContext = {
  fillStyle: "",
  strokeStyle: "",
  lineWidth: 1,
  lineCap: "round",
  save: () => {},
  restore: () => {},
  beginPath: () => {},
  closePath: () => {},
  moveTo: () => {},
  lineTo: () => {},
  quadraticCurveTo: () => {},
  ellipse: () => {},
  arc: () => {},
  fill: () => {},
  stroke: () => {},
  clip: () => {},
  fillRect: () => {},
  createRadialGradient: () => mockGradient,
  createLinearGradient: () => mockGradient,
};

Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
  configurable: true,
  value: (contextId: string) =>
    contextId === "2d" ? mockCanvasContext : null,
});