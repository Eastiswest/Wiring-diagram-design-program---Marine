import { useState, type DragEvent } from 'react';
import { CATEGORY_LABELS, CATEGORY_ORDER, PALETTE, type PaletteItem } from '../../model/catalogue';

interface Props {
  onAdd: (item: PaletteItem) => void;
}

export const DRAG_MIME = 'application/x-marine-component';

export function Palette({ onAdd }: Props) {
  const [query, setQuery] = useState('');
  const q = query.trim().toLowerCase();
  const onDragStart = (e: DragEvent, item: PaletteItem) => {
    e.dataTransfer.setData(DRAG_MIME, item.key);
    e.dataTransfer.effectAllowed = 'move';
  };
  return (
    <aside className="palette">
      <input className="palette-search" placeholder="Search components" value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="palette-scroll">
        {CATEGORY_ORDER.map((cat) => {
          const items = PALETTE.filter((d) => d.category === cat && (!q || d.label.toLowerCase().includes(q) || d.description.toLowerCase().includes(q)));
          if (!items.length) return null;
          return (
            <section key={cat} className="palette-group">
              <h4>{CATEGORY_LABELS[cat]}</h4>
              {items.map((d) => (
                <button key={d.key} className="palette-item" draggable onDragStart={(e) => onDragStart(e, d)} onClick={() => onAdd(d)} title={d.description}>
                  <span className="palette-ref">{d.refPrefix}</span>
                  <span>{d.label}</span>
                </button>
              ))}
            </section>
          );
        })}
      </div>
      <p className="palette-hint">Click to add at the centre, or drag onto the canvas. Drag between terminals to run a cable. Drag on empty canvas to box-select, Shift-click to add to a selection. R rotates the selection. Pan with the scroll wheel, middle or right mouse button, or Space + drag. Ctrl + scroll zooms.</p>
    </aside>
  );
}
