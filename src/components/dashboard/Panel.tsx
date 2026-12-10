import type { ReactNode } from "react";

type PanelProps = {
  title: string;
  subtitle?: string;
  children: ReactNode;
  className?: string;
};

export default function Panel({
  title,
  subtitle,
  children,
  className = "",
}: PanelProps) {
  return (
    <section className={`dashboard-panel ${className}`}>
      <header className="dashboard-panel-header">
        <h2>{title}</h2>
        {subtitle && (
          <p>{subtitle}</p>
        )}
      </header>
      <div className="dashboard-panel-content">{children}</div>
    </section>
  );
}
