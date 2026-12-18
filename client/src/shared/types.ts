export type User = { id: number; name: string; email: string; role: string };

export type Employee = {
  id: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  department: string;
  designation: string;
  status: "Active" | "On leave" | "Inactive";
  joiningDate: string;
  reportingManager: string | null;
};

export type ModuleRecord = {
  id: number;
  title: string;
  status: string;
  details: Record<string, string | number | boolean | null>;
  createdAt: string;
};
