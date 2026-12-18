import { useEffect, useState, type FormEvent } from "react";
import { Download, Eye, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { api } from "../../shared/api/client";
import type { Employee } from "../../shared/types";
import { ConfirmDialog } from "../../components/ui/ConfirmDialog";
import { PageHeader } from "../../components/ui/PageHeader";
import { Status } from "../../components/ui/StatusBadge";
import { EmployeeFormFields } from "./EmployeeFormFields";

type EmployeeDialog =
  | { kind: "create" }
  | { kind: "details" | "edit" | "delete"; employee: Employee }
  | null;

export function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState("");
  const [dialog, setDialog] = useState<EmployeeDialog>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  async function load() {
    setLoading(true);
    setError("");
    try {
      const response = await api<Employee[]>(
        `/api/v1/employees?limit=100&search=${encodeURIComponent(search)}&department=${encodeURIComponent(department)}`,
      );
      setEmployees(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load employees");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    load();
  }, [search, department]);
  async function saveEmployee(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const employeeId =
      dialog && "employee" in dialog ? dialog.employee.id : undefined;
    const body = {
      employeeCode: String(form.get("employeeCode") ?? "").trim(),
      firstName: String(form.get("firstName") ?? "").trim(),
      lastName: String(form.get("lastName") ?? "").trim(),
      email: String(form.get("email") ?? "").trim(),
      phone: String(form.get("phone") ?? "").trim(),
      department: String(form.get("department") ?? "").trim(),
      designation: String(form.get("designation") ?? "").trim(),
      joiningDate: String(form.get("joiningDate") ?? ""),
      reportingManager: String(form.get("reportingManager") ?? "").trim(),
      status: String(form.get("status") ?? "Active"),
    };
    setSaving(true);
    setError("");
    try {
      await api(
        employeeId ? `/api/v1/employees/${employeeId}` : "/api/v1/employees",
        {
          method: employeeId ? "PATCH" : "POST",
          body: JSON.stringify(body),
        },
      );
      setDialog(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save employee");
    } finally {
      setSaving(false);
    }
  }
  async function deactivateEmployee() {
    if (dialog?.kind !== "delete") return;
    setSaving(true);
    setError("");
    try {
      await api(`/api/v1/employees/${dialog.employee.id}`, {
        method: "DELETE",
      });
      setDialog(null);
      await load();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not deactivate employee",
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <>
      <PageHeader
        title="Employees"
        subtitle="Manage employee profiles and employment information"
        actions={
          <>
            <button>
              <Download size={16} />
              Export
            </button>
            <button
              className="primary"
              onClick={() => setDialog({ kind: "create" })}
            >
              <Plus size={16} />
              Add employee
            </button>
          </>
        }
      />
      {error && <div className="alert error">{error}</div>}
      <section className="card">
        <div className="table-toolbar">
          <label className="search-box">
            <Search size={16} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employees..."
            />
          </label>
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          >
            <option value="">All departments</option>
            {[
              "Engineering",
              "Human Resources",
              "Product",
              "Design",
              "Finance",
              "Operations",
            ].map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </div>
        {loading ? (
          <div className="loading">Loading employees...</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Employee code</th>
                  <th>Department</th>
                  <th>Designation</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {employees.map((employee) => (
                  <tr key={employee.id}>
                    <td>
                      <div className="person">
                        <span className="avatar">
                          {employee.firstName[0]}
                          {employee.lastName[0]}
                        </span>
                        <div>
                          <strong>
                            {employee.firstName} {employee.lastName}
                          </strong>
                          <small>{employee.email}</small>
                        </div>
                      </div>
                    </td>
                    <td>{employee.employeeCode}</td>
                    <td>{employee.department}</td>
                    <td>{employee.designation}</td>
                    <td>
                      <Status value={employee.status} />
                    </td>
                    <td>
                      <div className="row-actions">
                        <button
                          className="icon-button"
                          aria-label={`View ${employee.firstName} ${employee.lastName}`}
                          title="View details"
                          onClick={() =>
                            setDialog({ kind: "details", employee })
                          }
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          className="icon-button"
                          aria-label={`Edit ${employee.firstName} ${employee.lastName}`}
                          title="Edit employee"
                          onClick={() => setDialog({ kind: "edit", employee })}
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          className="icon-button danger-icon"
                          aria-label={`Deactivate ${employee.firstName} ${employee.lastName}`}
                          title="Deactivate employee"
                          onClick={() =>
                            setDialog({ kind: "delete", employee })
                          }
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
        <div className="pagination">
          <span>{employees.length} records</span>
          <div>
            <button disabled>Previous</button>
            <button>Next</button>
          </div>
        </div>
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
            key={dialog.kind === "edit" ? dialog.employee.id : "new"}
            onSubmit={saveEmployee}
          >
            <div className="modal-header">
              <div>
                <h2>
                  {dialog.kind === "edit" ? "Edit employee" : "Add employee"}
                </h2>
                <p>
                  {dialog.kind === "edit"
                    ? "Update employee profile details"
                    : "Create a new employee record"}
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
            <EmployeeFormFields
              employee={dialog.kind === "edit" ? dialog.employee : undefined}
            />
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
                    : "Create employee"}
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
            aria-labelledby="employee-details-title"
          >
            <div className="modal-header">
              <div>
                <h2 id="employee-details-title">
                  {dialog.employee.firstName} {dialog.employee.lastName}
                </h2>
                <p>Employee profile details</p>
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
                <dt>Employee code</dt>
                <dd>{dialog.employee.employeeCode}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{dialog.employee.email}</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>{dialog.employee.phone || "—"}</dd>
              </div>
              <div>
                <dt>Department</dt>
                <dd>{dialog.employee.department}</dd>
              </div>
              <div>
                <dt>Designation</dt>
                <dd>{dialog.employee.designation}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>
                  <Status value={dialog.employee.status} />
                </dd>
              </div>
              <div>
                <dt>Joining date</dt>
                <dd>{dialog.employee.joiningDate}</dd>
              </div>
              <div>
                <dt>Reporting manager</dt>
                <dd>{dialog.employee.reportingManager || "—"}</dd>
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
                  setDialog({ kind: "edit", employee: dialog.employee })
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
          title="Deactivate employee?"
          message={`${dialog.employee.firstName} ${dialog.employee.lastName} will be removed from the active employee list.`}
          confirmLabel="Deactivate employee"
          busyLabel="Deactivating..."
          busy={saving}
          onCancel={() => setDialog(null)}
          onConfirm={deactivateEmployee}
        />
      )}
    </>
  );
}
