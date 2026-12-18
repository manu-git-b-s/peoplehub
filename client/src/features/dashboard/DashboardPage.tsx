import { useEffect, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Download,
  Users,
} from "lucide-react";
import { api } from "../../shared/api/client";
import { CardHeader, PageHeader } from "../../components/ui/PageHeader";

export function DashboardPage() {
  const [data, setData] = useState<{
    metrics: Record<string, number>;
    departments: { name: string; count: number }[];
  } | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api<{
      metrics: Record<string, number>;
      departments: { name: string; count: number }[];
    }>("/api/v1/dashboard")
      .then((r) => setData(r.data))
      .catch((e) => setError(e.message));
  }, []);
  if (error) return <div className="alert error">{error}</div>;
  if (!data) return <div className="loading">Loading dashboard...</div>;
  const metrics = [
    [
      "Total employees",
      data.metrics.totalEmployees,
      "All employment records",
      Users,
    ],
    [
      "Active employees",
      data.metrics.activeEmployees,
      "Currently active",
      CheckCircle2,
    ],
    ["On leave today", data.metrics.onLeave, "Approved leave", CalendarDays],
    ["Pending requests", data.metrics.pendingLeaves, "Needs review", Clock3],
  ] as const;
  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Your people operations at a glance"
        actions={
          <button className="primary">
            <Download size={16} />
            Export report
          </button>
        }
      />
      <div className="metric-grid">
        {metrics.map(([label, value, detail, Icon]) => (
          <article className="metric-card" key={label}>
            <div className="metric-top">
              <span>{label}</span>
              <span className="metric-icon">
                <Icon size={18} />
              </span>
            </div>
            <strong>{value}</strong>
            <small>{detail}</small>
          </article>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="card chart-card">
          <CardHeader
            title="Department distribution"
            subtitle="Employees by department"
          />
          <div className="bars">
            {data.departments.map((department, index) => (
              <div className="bar-column" key={department.name}>
                <div className="bar-track">
                  <div
                    className="bar-fill"
                    style={{
                      height: `${Math.max(18, department.count * 12)}%`,
                    }}
                  />
                </div>
                <span>
                  {department.name.length > 12
                    ? department.name.slice(0, 11)
                    : department.name}
                </span>
              </div>
            ))}
          </div>
        </section>
        <section className="card">
          <CardHeader
            title="Recent activity"
            subtitle="Latest organization updates"
          />
          <div className="activity-list">
            {[
              "New employee added",
              "Leave request submitted",
              "Attendance reviewed",
              "Policy updated",
            ].map((item, i) => (
              <div className="activity" key={item}>
                <span className={`activity-dot dot-${i}`} />
                <div>
                  <strong>{item}</strong>
                  <small>
                    {i + 1} hour{i ? "s" : ""} ago
                  </small>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
