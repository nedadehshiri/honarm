'use client';
import { useSettings } from './ProductsContext';

export default function ColorPicker({ value, onChange, error }: { value: string | null; onChange: (name: string) => void; error?: boolean }) {
  const { colors } = useSettings();
  return (
    <div className={`colors ${error ? 'bad' : ''}`} role="radiogroup" aria-label="رنگ شمع">
      <div className="colors-h">رنگ موردنظرتان را انتخاب کنید: <b>{value ?? 'انتخاب نشده'}</b></div>
      <div className="colors-g">
        {colors.map((c) => (
          <button key={c.name} type="button" role="radio" aria-checked={value === c.name} className={value === c.name ? 'on' : ''} onClick={() => onChange(c.name)} title={c.name}>
            <i style={{ background: c.hex }} /><span>{c.name}</span>
          </button>
        ))}
      </div>
      {error && <p className="colors-e" role="alert">لطفاً رنگ شمع را انتخاب کنید.</p>}
    </div>
  );
}
