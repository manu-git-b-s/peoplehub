import type { Employee } from "../../shared/types";

export function EmployeeFormFields({ employee }: { employee?: Employee }) {
  return (
    <div className="modal-body form-grid">
      <label>
        Employee code
        <input
          name="employeeCode"
          defaultValue={employee?.employeeCode ?? ""}
          required
          minLength={3}
        />
      </label>
      <label>
        First name
        <input
          name="firstName"
          defaultValue={employee?.firstName ?? ""}
          required
        />
      </label>
      <label>
        Last name
        <input
          name="lastName"
          defaultValue={employee?.lastName ?? ""}
          required
        />
      </label>
      <label>
        Email
        <input
          name="email"
          type="email"
          defaultValue={employee?.email ?? ""}
          required
        />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={employee?.phone ?? ""} />
      </label>
      <label>
        Department
        <input
          name="department"
          defaultValue={employee?.department ?? ""}
          required
        />
      </label>
      <label>
        Designation
        <input
          name="designation"
          defaultValue={employee?.designation ?? ""}
          required
        />
      </label>
      <label>
        Status
        <select name="status" defaultValue={employee?.status ?? "Active"}>
          <option>Active</option>
          <option>On leave</option>
          <option>Inactive</option>
        </select>
      </label>
      <label>
        Joining date
        <input
          name="joiningDate"
          type="date"
          defaultValue={employee?.joiningDate ?? ""}
          required
        />
      </label>
      <label>
        Reporting manager
        <input
          name="reportingManager"
          defaultValue={employee?.reportingManager ?? ""}
        />
      </label>
    </div>
  );
}
