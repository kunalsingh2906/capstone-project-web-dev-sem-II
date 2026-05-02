import { useState, Suspense, lazy } from "react";
import { useSelector } from "react-redux";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import LoginPage from "./pages/LoginPage";

const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const AirQualityPage = lazy(() => import("./pages/AirQualityPage"));
const TrafficPage = lazy(() => import("./pages/TrafficPage"));
const WaterPage = lazy(() => import("./pages/WaterPage"));
const EnergyPage = lazy(() => import("./pages/EnergyPage"));
const ComplaintsPage = lazy(() => import("./pages/ComplaintsPage"));

const PAGE_MAP = {
  dashboard: DashboardPage,
  air: AirQualityPage,
  traffic: TrafficPage,
  water: WaterPage,
  energy: EnergyPage,
  complaints: ComplaintsPage,
};

function PageLoader() {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
      <div style={{ textAlign: "center" }}>
        <div className="loading-spinner" style={{ marginBottom: "1rem" }} />
        <div style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>Loading...</div>
      </div>
    </div>
  );
}

export default function App() {
  const { isLoggedIn } = useSelector(s => s.auth);
  const { isDark } = useSelector(s => s.theme);
  const [activePage, setActivePage] = useState("dashboard");

  const PageComponent = PAGE_MAP[activePage] || DashboardPage;

  if (!isLoggedIn) {
    return (
      <div className={isDark ? "" : "light"} style={{ background: "var(--bg-primary)", minHeight: "100vh" }}>
        <LoginPage />
      </div>
    );
  }

  return (
    <div className={isDark ? "" : "light"} style={{ background: "var(--bg-primary)", minHeight: "100vh" }}>
      <div className="app-wrapper">
        <Sidebar activePage={activePage} setActivePage={setActivePage} />
        <div className="main-content">
          <Topbar activePage={activePage} />
          <Suspense fallback={<PageLoader />}>
            <PageComponent />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
