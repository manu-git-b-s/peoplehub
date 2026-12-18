import { useEffect, useState, type FormEvent } from "react";
import { BriefcaseBusiness, Eye, Pencil, Plus, Trash2, X } from "lucide-react";
import { api } from "../../shared/api/client";
import type { ModuleRecord } from "../../shared/types";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { PageHeader } from "../../components/ui/PageHeader";
import { Status } from "../../components/ui/StatusBadge";

type RecordDialog =
  | { kind: "create" }
  | { kind: "details" | "edit" | "delete"; record: ModuleRecord }
  | null;

const moduleFields: Record<string, string[]> = {
  Departments: ["Department head"],
  "Organization chart": ["Reporting level", "Parent department"],
  Attendance: ["Employee", "Date", "Clock in", "Clock out"],
  "Leave requests": [
    "Employee",
    "Leave type",
    "Start date",
    "End date",
    "Reason",
  ],
  Onboarding: ["Employee", "Template", "Due date"],
  Documents: ["Employee", "Category", "Document name", "Expiry date"],
  Performance: ["Employee", "Review cycle", "Rating"],
  Announcements: ["Audience", "Publish date", "Expiry date", "Message"],
  Reports: ["Report type", "Date from", "Date to", "Department"],
  Users: ["Full name", "Email", "Role"],
  "Roles & permissions": ["Role name", "Permission"],
  "Audit logs": ["Actor", "Action", "Resource"],
  Settings: ["Setting name", "Value"],
};
export function WorkingModule({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) {
  const [records, setRecords] = useState<ModuleRecord[]>([]);
  const [dialog, setDialog] = useState<RecordDialog>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const fields = moduleFields[title] ?? ["Description"];

  async function load() {
    setLoading(true);
    setError("");
    try {
      const response = await api<ModuleRecord[]>(
        `/api/v1/records/${encodeURIComponent(slug)}`,
      );
      setRecords(response.data);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load records");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, [slug]);

  async function saveRecord(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const titleValue = String(form.get("title") ?? "").trim();
    const details = Object.fromEntries(
      fields.map((field) => [field, String(form.get(field) ?? "")]),
    );
    const recordId =
      dialog && "record" in dialog ? dialog.record.id : undefined;
    setSaving(true);
    setError("");
    try {
      await api(
        recordId
          ? `/api/v1/records/${encodeURIComponent(slug)}/${recordId}`
          : `/api/v1/records/${encodeURIComponent(slug)}`,
        {
          method: recordId ? "PATCH" : "POST",
          body: JSON.stringify({
            title: titleValue,
            status: String(form.get("status") ?? "Active"),
            details,
          }),
        },
      );
      setDialog(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save record");
    } finally {
      setSaving(false);
    }
  }

  async function removeRecord() {
    if (dialog?.kind !== "delete") return;
    setSaving(true);
    setError("");
    try {
      await api(
        `/api/v1/records/${encodeURIComponent(slug)}/${dialog.record.id}`,
        { method: "DELETE" },
      );
      setDialog(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete record");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={
          <button
            className="primary"
            onClick={() => setDialog({ kind: "create" })}
          >
            <Plus size={16} />
            Add {title.replace(/s$/, "").toLowerCase()}
          </button>
        }
      />
      {error && <div className="alert error">{error}</div>}
      <section className="card">
        {loading ? (
          <div className="loading">Loading {title.toLowerCase()}...</div>
        ) : records.length === 0 ? (
          <div className="empty-card">
            <div className="empty-icon">
              <BriefcaseBusiness size={28} />
            </div>
            <h2>No {title.toLowerCase()} records</h2>
            <p>Create the first record using the button above.</p>
            <button
              className="primary"
              onClick={() => setDialog({ kind: "create" })}
            >
              <Plus size={16} />
              Add record
            </button>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Status</th>
                  {fields.slice(0, 3).map((field) => (
                    <th key={field}>{field}</th>
                  ))}
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => (
                  <tr key={record.id}>
                    <td>
                      <strong>{record.title}</strong>
                    </td>
                    <td>
                      <Status value={record.status} />
                    </td>
                    {fields.slice(0, 3).map((field) => (
                      <td key={field}>
                        {String(record.details[field] ?? "-")}
                      </td>
                    ))}
                    <td>
                      <div className="row-actions">
                        <button
                          className="icon-button"
                          aria-label={`View ${record.title}`}
                          title="View details"
                          onClick={() => setDialog({ kind: "details", record })}
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          className="icon-button"
                          aria-label={`Edit ${record.title}`}
                          title="Edit record"
                          onClick={() => setDialog({ kind: "edit", record })}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          className="icon-button danger-icon"
                          aria-label={`Delete ${record.title}`}
                          title="Delete record"
                          onClick={() => setDialog({ kind: "delete", record })}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {(dialog?.kind === "create" || dialog?.kind === "edit") && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving)
              setDialog(null);
          }}
        >
          <form
            className="modal"
            key={dialog.kind === "edit" ? dialog.record.id : "new"}
            onSubmit={saveRecord}
          >
            <div className="modal-header">
              <div>
                <h2>
                  {dialog.kind === "edit"
                    ? `Edit ${title.replace(/s$/, "").toLowerCase()}`
                    : `Add ${title.replace(/s$/, "").toLowerCase()}`}
                </h2>
                <p>
                  {dialog.kind === "edit"
                    ? "Update this record's details"
                    : "Create a database-backed record"}
                </p>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Close"
                onClick={() => setDialog(null)}
                disabled={saving}
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-body form-grid">
              <label>
                Name / title
                <input
                  name="title"
                  required
                  minLength={2}
                  defaultValue={
                    dialog.kind === "edit" ? dialog.record.title : ""
                  }
                  placeholder={`Enter ${title.toLowerCase()} name`}
                />
              </label>
              <label>
                Status
                <select
                  name="status"
                  defaultValue={
                    dialog.kind === "edit" ? dialog.record.status : "Active"
                  }
                >
                  <option>Active</option>
                  <option>Draft</option>
                  <option>Pending</option>
                  <option>Completed</option>
                  <option>Inactive</option>
                </select>
              </label>
              {fields.map((field) => (
                <label key={field}>
                  {field}
                  <input
                    name={field}
                    type={/date/i.test(field) ? "date" : "text"}
                    required={field !== "Message" && field !== "Reason"}
                    defaultValue={
                      dialog.kind === "edit"
                        ? String(dialog.record.details[field] ?? "")
                        : ""
                    }
                  />
                </label>
              ))}
            </div>
            <div className="modal-footer">
              <button
                type="button"
                onClick={() => setDialog(null)}
                disabled={saving}
              >
                Cancel
              </button>
              <button className="primary" type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : dialog.kind === "edit"
                    ? "Save changes"
                    : "Create record"}
              </button>
            </div>
          </form>
        </div>
      )}
      {dialog?.kind === "details" && (
        <div
          className="modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDialog(null);
          }}
        >
          <section
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="record-details-title"
          >
            <div className="modal-header">
              <div>
                <h2 id="record-details-title">{dialog.record.title}</h2>
                <p>{title} details</p>
              </div>
              <button
                type="button"
                className="icon-button"
                aria-label="Close"
                onClick={() => setDialog(null)}
              >
                <X size={18} />
              </button>
            </div>
            <dl className="detail-grid">
              <div>
                <dt>Status</dt>
                <dd>
                  <Status value={dialog.record.status} />
                </dd>
              </div>
              {fields.map((field) => (
                <div key={field}>
                  <dt>{field}</dt>
                  <dd>{String(dialog.record.details[field] ?? "—")}</dd>
                </div>
              ))}
              <div>
                <dt>Created</dt>
                <dd>
                  {new Date(dialog.record.createdAt).toLocaleDateString()}
                </dd>
              </div>
            </dl>
            <div className="modal-footer">
              <button type="button" onClick={() => setDialog(null)}>
                Close
              </button>
              <button
                type="button"
                className="primary"
                onClick={() =>
                  setDialog({ kind: "edit", record: dialog.record })
                }
              >
                <Pencil size={16} />
                Edit details
              </button>
            </div>
          </section>
        </div>
      )}
      {dialog?.kind === "delete" && (
        <ConfirmDialog
          title="Delete record?"
          message={`"${dialog.record.title}" will be permanently deleted.`}
          confirmLabel="Delete record"
          busy={saving}
          onCancel={() => setDialog(null)}
          onConfirm={removeRecord}
        />
      )}
    </>
  );
}
