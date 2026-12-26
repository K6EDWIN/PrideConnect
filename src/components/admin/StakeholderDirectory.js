import { useState } from "react";
import { Avatar, Button, Tag } from "@/components/KQBrand";
import StakeholderFilters, { STAKEHOLDER_ROLES } from "./StakeholderFilters";
import { AdminSearch, EmptyResults } from "./AdminSearch";

const STATUSES = [["ALL", "All"], ["UNVERIFIED", "Pending"], ["VERIFIED", "Verified"], ["SUSPENDED", "Suspended"]];

function availableActions(user) {
  return [user.isVerified ? "unverify" : "verify", user.isSuspended ? "unsuspend" : "suspend"];
}

const ACTION_LABELS = { verify: "Verify", unverify: "Unverify", suspend: "Suspend", unsuspend: "Reactivate" };

export default function StakeholderDirectory({
  users, total, page, pages, loading, error, search, roleFilter, statusFilter, failures, onDismissFailures,
  onSearch, onRole, onStatus, onPage, onReset, onRetry, onAction, onBulk, busy,
}) {
  const scope = JSON.stringify([search, roleFilter, statusFilter, page]);
  const [selection, setSelection] = useState({ scope: "", ids: [] });
  const ids = selection.scope === scope ? selection.ids : [];
  const selected = users.filter((user) => ids.includes(user.id));
  const toggle = (id) => setSelection({ scope, ids: ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id] });
  const commonActions = selected.length ? Object.keys(ACTION_LABELS).filter((action) => selected.every((user) => availableActions(user).includes(action))) : [];
  const clearSelection = () => setSelection({ scope, ids: [] });
  const bulk = async (action) => {
    if (action === "suspend" && !window.confirm(`Suspend ${selected.length} selected stakeholders?`)) return;
    await onBulk(selected.map((user) => user.id), action);
    clearSelection();
  };
  return <div className="pc-admin-directory">
    <StakeholderFilters roleFilter={roleFilter} onRole={onRole} onReset={onReset} />
    <section className="pc-admin-list" aria-label="Stakeholder directory">
      <div className="pc-admin-list-toolbar">
        <div className="pc-admin-statuses" role="group" aria-label="Filter by status">
          {STATUSES.map(([key, label]) => <button key={key} type="button" aria-pressed={statusFilter === key} onClick={() => onStatus(key)}>{label}</button>)}
        </div>
        <AdminSearch label="Search stakeholders" placeholder="Search name, email or department" value={search} onChange={onSearch} />
      </div>
      {failures.length > 0 && <div className="pc-admin-empty" role="alert">
        <strong>Some actions failed</strong>
        <ul>{failures.map((failure) => <li key={failure}>{failure}</li>)}</ul>
        <button type="button" onClick={onDismissFailures}>Dismiss</button>
      </div>}
      {error && <div className="pc-admin-empty" role="alert">{error}<button type="button" onClick={onRetry}>Retry directory</button></div>}
      <div className="pc-admin-table-scroll" role="region" aria-label="Stakeholder results" tabIndex={0}>
        <table className="pc-admin-table">
          <thead><tr>
            <th scope="col">Stakeholder</th><th scope="col">Persona</th><th scope="col">Department / Unit</th>
            <th scope="col">Status</th><th scope="col">Administrative Actions</th>
          </tr></thead>
          <tbody>
            {users.map((user) => {
              const name = user.profile?.fullName || "Unregistered Profile";
              const standing = user.isSuspended ? "Suspended" : user.isVerified ? "Verified" : "Pending";
              return <tr key={user.id} data-selected={ids.includes(user.id) || undefined}>
                <td><div className="pc-admin-person">
                  <input type="checkbox" aria-label={`Select ${name} (${user.email})`} checked={ids.includes(user.id)} onChange={() => toggle(user.id)} />
                  <Avatar name={name} size="sm" />
                  <span><strong title={name}>{name}</strong><small title={user.email}>{user.email}</small></span>
                </div></td>
                <td>{STAKEHOLDER_ROLES.find(([key]) => key === user.role)?.[1] || user.role}</td>
                <td>{user.profile?.department || "Unassigned"}</td>
                <td><Tag className={`pc-admin-status pc-admin-status-${standing.toLowerCase()}`}>{standing}</Tag></td>
                <td><div className="pc-admin-row-actions">
                  {availableActions(user).map((action) => <Button key={action} size="sm" variant="secondary" disabled={busy} onClick={() => {
                    if (action === "suspend" && !window.confirm(`Suspend ${name}?`)) return;
                    onAction(user.id, action);
                  }}>{ACTION_LABELS[action]}</Button>)}
                </div></td>
              </tr>;
            })}
          </tbody>
        </table>
      </div>
      {loading && <p className="pc-admin-list-note" role="status">Updating directory…</p>}
      {!loading && !error && !users.length && <EmptyResults onReset={onReset} />}
      <div className="pc-admin-pagination">
        <span>{total.toLocaleString()} stakeholders · Page {page} of {pages}</span>
        <div><Button size="sm" variant="secondary" disabled={page <= 1 || loading} onClick={() => onPage(page - 1)}>Previous</Button>
          <Button size="sm" variant="secondary" disabled={page >= pages || loading} onClick={() => onPage(page + 1)}>Next</Button></div>
      </div>
    </section>
    {selected.length > 0 && <div className="pc-admin-bulk" role="group" aria-label="Bulk stakeholder actions">
      <strong>Selected: {selected.length}</strong>
      {commonActions.map((action) => <button key={action} type="button" disabled={busy} onClick={() => bulk(action)}>{ACTION_LABELS[action]}</button>)}
      <button type="button" className="pc-admin-discard" disabled={busy} onClick={clearSelection}>Discard</button>
    </div>}
  </div>;
}
