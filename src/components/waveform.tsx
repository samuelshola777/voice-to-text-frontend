const bars = [14, 28, 42, 20, 50, 32, 56, 24, 45, 18, 38, 26, 48, 16, 34, 22, 52, 30, 44, 20, 36];

export function Waveform({ active = false }: { active?: boolean }) {
  return (
    <div className={`waveform ${active ? "active" : ""}`} aria-label={active ? "Audio is recording" : "Audio waveform"}>
      {bars.map((height, index) => (
        <span key={index} style={{ height }} />
      ))}
    </div>
  );
}
