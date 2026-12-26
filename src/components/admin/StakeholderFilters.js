import { Icon } from "@/components/KQIcons";

export const STAKEHOLDER_ROLES = [
  ["STAFF", "Active KQ Staff"],
  ["ALUMNI", "Pride Centre Alumni"],
  ["FORMER_STAFF", "Former KQ Employee"],
  ["FREQUENT_FLYER", "Frequent Flyer"],
  ["ADMIN", "Administrator"],
];

export default function StakeholderFilters({ roleFilter, onRole }) {
  return <details className="pc-admin-filter">
    <summary data-active={roleFilter !== "ALL" || undefined}><Icon name="filter" size={16} /> Persona</summary>
    <fieldset>
      <legend className="sr-only">Stakeholder persona</legend>
      {[["ALL", "All personas"], ...STAKEHOLDER_ROLES].map(([key, label]) => <label key={key}>
        <input type="radio" name="stakeholder-persona" checked={roleFilter === key} onChange={(event) => { onRole(key); event.currentTarget.closest("details").open = false; }} />
        <span>{label}</span>
      </label>)}
    </fieldset>
  </details>;
}
