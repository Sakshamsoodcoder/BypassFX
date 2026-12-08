import { useRef } from 'react';
import useClickOutside from '../../hooks/useClickOutside';

const HOPS_OPTIONS = [
  { value: '1', label: '1 (Direct Only)' },
  { value: '2', label: '2 Hops' },
  { value: '3', label: '3 Hops (Recommended)' },
  { value: '4', label: '4 Hops (Deep Scan)' }
];

export const hopsLabel = (value) => (HOPS_OPTIONS.find((o) => o.value === String(value)) || {}).label || `${value} Hops`;

/** Custom "Path Depth (Max Hops)" dropdown (CE-2 home.js initHopsDropdown). */
export default function HopsDropdown({ value, onChange, isOpen, setOpen }) {
  const containerRef = useRef(null);
  useClickOutside(containerRef, isOpen, () => setOpen(false));

  return (
    <div className={`custom-hops-dropdown${isOpen ? ' active' : ''}`} id="hopsDropdownContainer" ref={containerRef}>
      <button
        type="button"
        className="hops-dropdown-trigger"
        id="maxHopsTrigger"
        aria-haspopup="listbox"
        aria-expanded={isOpen ? 'true' : 'false'}
        onClick={(e) => { e.stopPropagation(); setOpen(!isOpen); }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); }
          else if (e.key === 'Escape') setOpen(false);
        }}
      >
        <span id="hopsTriggerLabel">{hopsLabel(value)}</span>{' '}
        <svg className="trigger-arrow" width="16" height="16" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
        </svg>
      </button>{' '}
      <input type="hidden" id="maxHopsSelect" name="maxHops" value={value} readOnly />
      {/* Floating Dropdown Popover */}
      <div className="hops-dropdown-menu" id="hopsDropdownMenu" role="listbox">
        {HOPS_OPTIONS.map((opt) => {
          const selected = opt.value === String(value);
          return (
            <div
              key={opt.value}
              className={`hops-dropdown-item${selected ? ' selected' : ''}`}
              data-value={opt.value}
              role="option"
              aria-selected={selected ? 'true' : 'false'}
              onClick={(e) => { e.stopPropagation(); onChange(opt.value); setOpen(false); }}
            >
              <div className="item-left">
                <span className="hops-num-badge">{opt.value}</span>{' '}
                <span className="hops-title">{opt.label}</span>
              </div>
              <span className="item-check">✓</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
