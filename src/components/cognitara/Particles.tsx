// Deterministic positions so server and client render the same markup.
const DOTS = Array.from({ length: 22 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: (i * 1.7) % 14,
  dur: 14 + ((i * 5) % 10),
  size: 2 + (i % 3),
}));
export function Particles() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {DOTS.map((d, i) => (
        <span
          key={i}
          className="absolute bottom-[-10px] rounded-full bg-mint/60 shadow-glow"
          style={{
            left: `${d.left}%`,
            width: d.size,
            height: d.size,
            animation: `drift ${d.dur}s linear ${d.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}
