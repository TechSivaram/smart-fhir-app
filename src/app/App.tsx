import { Navigate, Route, Routes } from "react-router-dom";
import AppShell from "../components/layout/AppShell";
import OverviewPage from "../pages/OverviewPage";
import PatientPage from "../pages/PatientPage";
import ObservationsPage from "../pages/ObservationsPage";
import ReportsPage from "../pages/ReportsPage";
import CallbackPlaceholderPage from "../pages/CallbackPlaceholderPage";
import LaunchPage from "../pages/LaunchPage";
import SystemPage from "../pages/SystemPage";

export default function App() {
  return (
    <Routes>
      <Route path="launch" element={<LaunchPage />} />
      <Route element={<AppShell />}>
        <Route index element={<OverviewPage />} />
        <Route path="patient" element={<PatientPage />} />
        <Route path="patient/:patientId" element={<PatientPage />} />
        <Route path="observations" element={<ObservationsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="system" element={<SystemPage />} />
        <Route path="smart/callback" element={<CallbackPlaceholderPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}