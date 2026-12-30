import type { Application } from "../types/application";

type DashboardStatsProps = {
  applications: Application[];
};

function DashboardStats({
  applications
}: DashboardStatsProps) {
  const total = applications.length;

  // derived value (calculated from existing state)
  const applied = applications.filter(
    application => application.status === "Applied"
  ).length;

  const interviews = applications.filter(
    application => application.status === "Interview"
  ).length;

  const saved = applications.filter(
    application => application.status === "Saved"
  ).length;

  const offer = applications.filter(
    application => application.status === "Offer"
  ).length;

  const rejected = applications.filter(
    application => application.status === "Rejected"
  ).length;

  const stats = [
    { label: "Total Applications", value: total, color: "total" },
    { label: "Saved", value: saved, color: "saved" },
    { label: "Applied", value: applied, color: "applied" },
    { label: "Interviews", value: interviews, color: "interview" },
    { label: "Offers", value: offer, color: "offer" },
    { label: "Rejected", value: rejected, color: "rejected" }
  ];

return (
  <section className="overview">
    <h2>Application Overview</h2>

    <div className="stats-grid">
      {stats.map(stat => (
        <div className={`stat-card stat-${stat.color}`} key={stat.label}>
          <span className="stat-label">
            {stat.label}
          </span>

          <strong className="stat-value">
            {stat.value}
          </strong>
        </div>
      ))}
    </div>
  </section>
);
}

export default DashboardStats;