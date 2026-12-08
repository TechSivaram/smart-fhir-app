import { Activity, FileText, LayoutDashboard, UserRound, HeartPulse, ShieldCheck } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";

const navigation = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/patient", label: "Patient", icon: UserRound },
  { to: "/observations", label: "Observations", icon: Activity },
  { to: "/reports", label: "Reports", icon: FileText },
];

export default function AppShell() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><HeartPulse size={22} /></div>
          <div><strong>CareView</strong><span>SMART on FHIR</span></div>
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav className="nav-list" aria-label="Main navigation">
          {navigation.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}>
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="security-note"><ShieldCheck size={17} /><span>Secure clinical workspace</span></div>
          <span className="version">Foundation · Batch 1</span>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-context"><span className="status-dot" /> Development environment</div>
          <div className="topbar-right">AroConnex integration</div>
        </header>
        <div className="page-content"><Outlet /></div>
      </main>
    </div>
  );
}