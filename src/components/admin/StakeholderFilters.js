export const STAKEHOLDER_ROLES = [
  ["STAFF", "Active KQ Staff"],
  ["ALUMNI", "Pride Centre Alumni"],
  ["FORMER_STAFF", "Former KQ Employee"],
  ["FREQUENT_FLYER", "Frequent Flyer"],
  ["ADMIN", "Administrator"],
];

export default function StakeholderFilters({ roleFilter, onRole }) {
  return <aside className="pc-admin-filter">
    <h2>Filters</h2>
    <fieldset>
      <legend className="sr-only">Stakeholder persona</legend>
      {[["ALL", "All personas"], ...STAKEHOLDER_ROLES].map(([key, label]) => <label key={key}>
        <input type="radio" name="stakeholder-persona" checked={roleFilter === key} onChange={() => onRole(key)} />
        <span>{label}</span>
      </label>)}
    </fieldset>
  </aside>;
}
