import { Icon } from "@/components/KQIcons";

export function AdminSearch({ label, value, onChange, placeholder }) {
  return <div className="pc-admin-search">
    <Icon name="search" size={16} />
    <input type="search" aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
    {value && <button type="button" aria-label={`Clear ${label.toLowerCase()}`} onClick={() => onChange("")}><Icon name="close" size={15} /></button>}
  </div>;
}

export function EmptyResults({ onReset }) {
  return <div className="pc-admin-empty" role="status">
    <strong>No results</strong>
    <button type="button" onClick={onReset}>Reset search and filters</button>
  </div>;
}
