import { useEffect, useRef, useState } from "react";
import { Avatar, Button } from "@/components/KQBrand";
import { Icon } from "@/components/KQIcons";
import StakeholderFilters, { STAKEHOLDER_ROLES } from "./StakeholderFilters";
import { AdminSearch, EmptyResults } from "./AdminSearch";

const STATUSES = [
  ["ALL", "All"],
  ["UNVERIFIED", "Pending"],
  ["VERIFIED", "Verified"],
  ["SUSPENDED", "Suspended"],
];

const SORT_OPTIONS = [
  ["newest", "Newest first"],
  ["oldest", "Oldest first"],
  ["name", "Name A–Z"],
];

const ACTION_LABELS = {
  verify: "Verify",
  unverify: "Unverify",
  suspend: "Suspend",
  unsuspend: "Reactivate",
};

const ACTION_ICONS = {
  verify: "userCheck",
  unverify: "userX",
  suspend: "shield",
  unsuspend: "check",
};

function availableActions(user) {
  return [user.isVerified ? "unverify" : "verify", user.isSuspended ? "unsuspend" : "suspend"];
}

function roleLabel(role) {
  return STAKEHOLDER_ROLES.find(([key]) => key === role)?.[1] || role;
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
}

function csvCell(value) {
  const str = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replaceAll('"', '""')}"`;
}

function ReadinessMeter({ score = 0 }) {
  const clamped = Math.max(0, Math.min(10, Number(score) || 0));
  const tone = clamped >= 8 ? "high" : clamped >= 5 ? "mid" : "low";
  return (
    <div className="pc-score-meter" title={`Profile readiness: ${clamped}/10 fields completed`}>
      <span className="pc-score-bars" aria-hidden="true">
        {Array.from({ length: 10 }, (_, idx) => (
          <i key={idx} className={idx < clamped ? `filled ${tone}` : ""} />
        ))}
      </span>
      <span className="pc-score-chip">{clamped}/10</span>
    </div>
  );
}

export default function StakeholderDirectory({
  users,
  total,
  page,
  pages,
  loading,
  error,
  search,
  roleFilter,
  statusFilter,
  sortOrder = "newest",
  failures,
  onDismissFailures,
  onSearch,
  onRole,
  onStatus,
  onSort,
  onPage,
  onReset,
  onRetry,
  onAction,
  onBulk,
  onInviteAdmin,
  busy,
}) {
  const scope = JSON.stringify([search, roleFilter, statusFilter, sortOrder, page]);
  const [selection, setSelection] = useState({ scope: "", ids: [] });
  const [viewMode, setViewMode] = useState("table");
  const [detailsUser, setDetailsUser] = useState(null);
  const detailCloseRef = useRef(null);
  const ids = selection.scope === scope ? selection.ids : [];
  const selected = users.filter((user) => ids.includes(user.id));
  const allVisibleSelected = users.length > 0 && users.every((user) => ids.includes(user.id));

  useEffect(() => {
    if (!detailsUser) return undefined;
    detailCloseRef.current?.focus();
    const closeOnEscape = (event) => { if (event.key === "Escape") setDetailsUser(null); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [detailsUser]);

  const toggle = (id) =>
    setSelection({
      scope,
      ids: ids.includes(id) ? ids.filter((item) => item !== id) : [...ids, id],
    });

  const toggleAll = () =>
    setSelection({
      scope,
      ids: allVisibleSelected ? [] : users.map((user) => user.id),
    });

  const commonActions = selected.length
    ? Object.keys(ACTION_LABELS).filter((action) =>
        selected.every((user) => availableActions(user).includes(action))
      )
    : [];

  const clearSelection = () => setSelection({ scope, ids: [] });

  const bulk = async (action) => {
    if (action === "suspend" && !window.confirm(`Suspend ${selected.length} selected stakeholders?`)) return;
    await onBulk(selected.map((user) => user.id), action);
    clearSelection();
  };

  const handleExportCsv = (exportUsers = users) => {
    if (!exportUsers.length) return;
    const headers = ["Name", "Email", "Persona", "Department", "Status", "Readiness", "Joined"];
    const rows = exportUsers.map((user) => {
      const standing = user.isSuspended ? "Suspended" : user.isVerified ? "Verified" : "Pending";
      return [
        user.profile?.fullName || "Unregistered Profile",
        user.email,
        roleLabel(user.role),
        user.profile?.department || "Unassigned",
        standing,
        `${user.readinessScore ?? 0}/10`,
        formatDate(user.createdAt),
      ].map(csvCell).join(",");
    });
    const csv = [headers.map(csvCell).join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `kq-stakeholders-page-${page}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const currentSortLabel = SORT_OPTIONS.find(([key]) => key === sortOrder)?.[1] || "Newest first";

  return (
    <div className="pc-admin-directory">
      <section className="pc-admin-list" aria-label="Stakeholder directory">
        {/* Row 1: Underline Sub-Tabs */}
        <div className="pc-admin-subtabs" role="group" aria-label="Filter by status">
          {STATUSES.map(([key, label]) => (
            <button key={key} type="button" aria-pressed={statusFilter === key} onClick={() => onStatus(key)}>
              {label}
            </button>
          ))}
        </div>

        {/* Row 2: Search, Filter, Sort, View Switch, Export & Primary Action */}
        <div className="pc-admin-list-toolbar">
          <div className="pc-admin-toolbar-left">
            <AdminSearch label="Search stakeholders" placeholder="Search" value={search} onChange={onSearch} />
            <StakeholderFilters roleFilter={roleFilter} onRole={onRole} />
            {onSort && (
              <details className="pc-admin-filter">
                <summary data-active={sortOrder !== "newest" || undefined} title={`Sort: ${currentSortLabel}`}>
                  <Icon name="sort" size={14} />
                  <span className="hidden sm:inline">{sortOrder === "newest" ? "Sort" : currentSortLabel}</span>
                </summary>
                <fieldset>
                  <legend className="sr-only">Sort stakeholders</legend>
                  {SORT_OPTIONS.map(([key, label]) => (
                    <label key={key}>
                      <input
                        type="radio"
                        name="stakeholder-sort"
                        checked={sortOrder === key}
                        onChange={(event) => {
                          onSort(key);
                          event.currentTarget.closest("details").open = false;
                        }}
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </fieldset>
              </details>
            )}
          </div>

          <div className="pc-admin-toolbar-right">
            <div className="pc-admin-view-switch" role="group" aria-label="Switch directory layout">
              <button
                type="button"
                aria-pressed={viewMode === "table"}
                aria-label="Table view"
                title="Table view"
                onClick={() => setViewMode("table")}
              >
                <Icon name="list" size={15} />
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "grid"}
                aria-label="Grid view"
                title="Grid view"
                onClick={() => setViewMode("grid")}
              >
                <Icon name="grid" size={15} />
              </button>
            </div>

            <button
              type="button"
              className="pc-admin-toolbar-btn"
              onClick={handleExportCsv}
              disabled={!users.length}
              title="Export current view as CSV"
            >
              <Icon name="download" size={14} />
              <span>Export</span>
            </button>

            {onInviteAdmin && (
              <button type="button" className="pc-admin-toolbar-cta" onClick={onInviteAdmin}>
                <Icon name="plus" size={14} />
                <span>Invite Admin</span>
              </button>
            )}
          </div>
        </div>

        {failures.length > 0 && (
          <div className="pc-admin-empty pc-admin-alert" role="alert">
            <strong>Some actions failed</strong>
            <ul>{failures.map((failure) => <li key={failure}>{failure}</li>)}</ul>
            <button type="button" onClick={onDismissFailures}>Dismiss</button>
          </div>
        )}

        {error && (
          <div className="pc-admin-empty pc-admin-alert" role="alert">
            <span>{error}</span>
            <button type="button" onClick={onRetry}>Retry directory</button>
          </div>
        )}

        {viewMode === "table" ? (
          <div className="pc-admin-table-scroll" role="region" aria-label="Stakeholder results" tabIndex={0}>
            <table className="pc-admin-table">
              <thead>
                <tr>
                  <th scope="col" className="pc-col-check">
                    <input
                      type="checkbox"
                      aria-label="Select all visible stakeholders"
                      checked={allVisibleSelected}
                      onChange={toggleAll}
                      disabled={!users.length}
                    />
                  </th>
                  <th scope="col">Stakeholder</th>
                  <th scope="col">Department</th>
                  <th scope="col">Email</th>
                  <th scope="col">Status</th>
                  <th scope="col">Persona</th>
                  <th scope="col">Readiness</th>
                  <th scope="col">Joined</th>
                  <th scope="col" className="pc-col-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => {
                  const name = user.profile?.fullName || "Unregistered Profile";
                  const standing = user.isSuspended ? "Suspended" : user.isVerified ? "Verified" : "Pending";
                  const checked = ids.includes(user.id);
                  return (
                    <tr
                      key={user.id}
                      data-selected={checked || undefined}
                      tabIndex={0}
                      aria-label={`Open details for ${name}`}
                      onClick={(event) => {
                        if (event.target.closest("button, input, a, select, textarea")) return;
                        setDetailsUser(user);
                      }}
                      onKeyDown={(event) => {
                        if (event.target === event.currentTarget && (event.key === "Enter" || event.key === " ")) {
                          event.preventDefault();
                          setDetailsUser(user);
                        }
                      }}
                    >
                      <td className="pc-col-check">
                        <input
                          type="checkbox"
                          aria-label={`Select ${name} (${user.email})`}
                          checked={checked}
                          onChange={() => toggle(user.id)}
                        />
                      </td>
                      <td>
                        <div className="pc-admin-person">
                          <Avatar name={name} src={user.profile?.avatarUrl} userId={user.id} role={user.role} size="sm" />
                          <strong title={name}>{name}</strong>
                        </div>
                      </td>
                      <td className="pc-cell-muted" title={user.profile?.department || "Unassigned"}>
                        {user.profile?.department || "Unassigned"}
                      </td>
                      <td className="pc-cell-email" title={user.email}>{user.email}</td>
                      <td>
                        <span className={`pc-admin-status pc-admin-status-${standing.toLowerCase()}`}>
                          {standing}
                        </span>
                      </td>
                      <td className="pc-cell-muted">{roleLabel(user.role)}</td>
                      <td>
                        <ReadinessMeter score={user.readinessScore ?? 0} />
                      </td>
                      <td className="pc-cell-date">{formatDate(user.createdAt)}</td>
                      <td className="pc-col-actions">
                        <div className="pc-admin-row-actions">
                          {availableActions(user).map((action) => (
                            <Button
                              key={action}
                              size="sm"
                              variant="secondary"
                              disabled={busy}
                              onClick={() => {
                                if (action === "suspend" && !window.confirm(`Suspend ${name}?`)) return;
                                onAction(user.id, action);
                              }}
                            >
                              {ACTION_LABELS[action]}
                            </Button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="pc-admin-grid-view" role="region" aria-label="Stakeholder grid">
            {users.map((user) => {
              const name = user.profile?.fullName || "Unregistered Profile";
              const standing = user.isSuspended ? "Suspended" : user.isVerified ? "Verified" : "Pending";
              const checked = ids.includes(user.id);
              return (
                <article key={user.id} className="pc-admin-card" data-selected={checked || undefined}>
                  <div className="pc-admin-card-top">
                    <div className="pc-admin-card-id">
                      <input
                        type="checkbox"
                        aria-label={`Select ${name} (${user.email})`}
                        checked={checked}
                        onChange={() => toggle(user.id)}
                      />
                      <Avatar name={name} src={user.profile?.avatarUrl} userId={user.id} role={user.role} size="sm" />
                      <div className="pc-admin-card-names">
                        <strong title={name}>{name}</strong>
                        <small title={user.email}>{user.email}</small>
                      </div>
                    </div>
                    <span className={`pc-admin-status pc-admin-status-${standing.toLowerCase()}`}>{standing}</span>
                  </div>
                  <div className="pc-admin-card-meta">
                    <span><b>Persona</b>{roleLabel(user.role)}</span>
                    <span><b>Unit</b>{user.profile?.department || "Unassigned"}</span>
                    <span><b>Joined</b>{formatDate(user.createdAt)}</span>
                    <span><b>Readiness</b><ReadinessMeter score={user.readinessScore ?? 0} /></span>
                  </div>
                  <div className="pc-admin-row-actions">
                    {availableActions(user).map((action) => (
                      <Button
                        key={action}
                        size="sm"
                        variant="secondary"
                        disabled={busy}
                        onClick={() => {
                          if (action === "suspend" && !window.confirm(`Suspend ${name}?`)) return;
                          onAction(user.id, action);
                        }}
                      >
                        {ACTION_LABELS[action]}
                      </Button>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {loading && <p className="pc-admin-list-note" role="status">Updating directory…</p>}
        {!loading && !error && !users.length && <EmptyResults onReset={onReset} />}

        <div className="pc-admin-pagination">
          <span>
            {total === 0
              ? "No stakeholders"
              : `Showing ${(page - 1) * 50 + 1}–${Math.min(page * 50, total)} of ${total.toLocaleString()}`}{" "}
            · Page {page} of {pages}
          </span>
          <div>
            <Button size="sm" variant="secondary" disabled={page <= 1 || loading} onClick={() => onPage(page - 1)}>
              Previous
            </Button>
            <Button size="sm" variant="secondary" disabled={page >= pages || loading} onClick={() => onPage(page + 1)}>
              Next
            </Button>
          </div>
        </div>
      </section>

      {detailsUser && (
        <div
          className="pc-admin-detail-backdrop"
          onMouseDown={(event) => { if (event.target === event.currentTarget) setDetailsUser(null); }}
        >
          <aside className="pc-admin-detail-panel" role="dialog" aria-modal="true" aria-label="Stakeholder details">
            <button ref={detailCloseRef} type="button" className="pc-admin-detail-close" aria-label="Close stakeholder details" onClick={() => setDetailsUser(null)}>
              <Icon name="close" size={17} />
            </button>
            <div className="pc-admin-detail-person">
              <Avatar name={detailsUser.profile?.fullName || detailsUser.email} src={detailsUser.profile?.avatarUrl} userId={detailsUser.id} role={detailsUser.role} size="md" />
              <div><h2>{detailsUser.profile?.fullName || "Unregistered Profile"}</h2><p>{roleLabel(detailsUser.role)}</p></div>
            </div>
            <dl className="pc-admin-detail-list">
              <div><dt>Email</dt><dd>{detailsUser.email}<button type="button" onClick={() => navigator.clipboard?.writeText(detailsUser.email)}>Copy</button></dd></div>
              <div><dt>Department / Unit</dt><dd>{detailsUser.profile?.department || "Unassigned"}</dd></div>
              <div><dt>Status</dt><dd>{detailsUser.isSuspended ? "Suspended" : detailsUser.isVerified ? "Verified" : "Pending"}</dd></div>
              <div><dt>Readiness</dt><dd>{detailsUser.readinessScore ?? 0}/10</dd></div>
              <div><dt>Joined</dt><dd>{formatDate(detailsUser.createdAt)}</dd></div>
            </dl>
            <div className="pc-admin-detail-actions">
              {availableActions(detailsUser).map((action) => (
                <Button key={action} size="sm" variant="secondary" disabled={busy} onClick={() => {
                  if (action === "suspend" && !window.confirm(`Suspend ${detailsUser.profile?.fullName || detailsUser.email}?`)) return;
                  onAction(detailsUser.id, action);
                }}>{ACTION_LABELS[action]}</Button>
              ))}
            </div>
          </aside>
        </div>
      )}

      {selected.length > 0 && (
        <div className="pc-admin-bulk" role="group" aria-label="Bulk stakeholder actions">
          <span className="pc-admin-bulk-count">Selected: <strong>{selected.length}</strong></span>
          <span className="pc-admin-bulk-sep" aria-hidden="true" />
          {commonActions.map((action) => (
            <button key={action} type="button" className="pc-admin-bulk-btn" disabled={busy} onClick={() => bulk(action)}>
              <Icon name={ACTION_ICONS[action] || "check"} size={14} />
              <span>{ACTION_LABELS[action]}</span>
            </button>
          ))}
          <button type="button" className="pc-admin-bulk-btn" disabled={busy} onClick={() => handleExportCsv(selected)}>
            <Icon name="download" size={14} /><span>Export</span>
          </button>
          <button type="button" className="pc-admin-discard" disabled={busy} onClick={clearSelection}>
            Discard
          </button>
        </div>
      )}
    </div>
  );
}
