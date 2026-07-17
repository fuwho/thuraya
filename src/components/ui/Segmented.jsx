export default function Segmented({ options, value, onChange }) {
  return (
    <div className="seg">
      {options.map((o) => (
        <button key={o.value} onClick={() => onChange(o.value)} className={`seg-btn ${value === o.value ? "on" : ""}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
