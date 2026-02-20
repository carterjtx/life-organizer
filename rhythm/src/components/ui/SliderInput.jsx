export default function SliderInput({ value, onChange, min = 1, max = 10, label }) {
  return (
    <div className="flex flex-col gap-2">
      {label && (
        <div className="flex justify-between items-center">
          <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{label}</span>
          <span className="text-sm font-mono font-semibold" style={{ color: 'var(--accent)' }}>{value}</span>
        </div>
      )}
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full cursor-pointer"
      />
    </div>
  );
}
