import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, ChevronDown, X } from 'lucide-react';

export default function SearchableSelect({
  options = [],
  value = null,
  onChange = () => {},
  placeholder = 'Pilih...',
  displayValue = (opt) => (opt ? String(opt) : ''),
  getKey = (opt) => opt?.id ?? displayValue(opt),
  noDataText = 'Tidak ada data',
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  // Filter options by query using displayValue
  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) =>
      String(displayValue(opt)).toLowerCase().includes(q)
    );
  }, [options, query, displayValue]);

  // Close on click outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  // Focus search input when opened
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 0);
    } else {
      setQuery('');
    }
  }, [open]);

  const handleSelect = (opt) => {
    onChange(opt);
    setOpen(false);
  };

  const selectedLabel = value ? displayValue(value) : '';

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full p-2 border rounded flex items-center justify-between text-left focus:outline-none focus:ring focus:ring-blue-200 bg-white"
      >
        <span className={`truncate ${!selectedLabel ? 'text-gray-500' : ''}`}>
          {selectedLabel || placeholder}
        </span>
        <ChevronDown className="w-4 h-4 text-gray-500 ml-2" />
      </button>

      {value && (
        <button
          type="button"
          title="Hapus pilihan"
          onClick={() => onChange(null)}
          className="absolute right-8 top-1/2 -translate-y-1/2 p-1 text-red-600 hover:text-red-700"
        >
          <X size={14} />
        </button>
      )}

      {open && (
        <div className="absolute z-50 mt-1 w-full bg-white border rounded shadow-lg">
          <div className="p-2 border-b">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cari..."
                className="w-full pl-10 pr-3 py-2 border rounded focus:outline-none focus:ring focus:ring-blue-200"
              />
            </div>
          </div>
          <div className="max-h-56 overflow-y-auto">
            {filteredOptions.length === 0 ? (
              <div className="p-3 text-sm text-gray-500">{noDataText}</div>
            ) : (
              filteredOptions.map((opt) => {
                const label = displayValue(opt);
                const selected = value && getKey(value) === getKey(opt);
                return (
                  <button
                    type="button"
                    key={getKey(opt)}
                    onClick={() => handleSelect(opt)}
                    className={`w-full text-left px-3 py-2 hover:bg-blue-50 ${selected ? 'bg-blue-100' : ''}`}
                  >
                    {label}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
