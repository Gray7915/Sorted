import { useEffect } from "react";
import { Outlet, Route, Routes, useLocation, useNavigate } from "react-router";
import { useIsAuthenticated, useMsal } from "@azure/msal-react";
import { apiScopes } from "./auth/authConfig";
import { AdminOnly, FirmGate } from "./auth/FirmGate";
import Navbar from "./components/Navbar";
import CalendarPage from "./pages/CalendarPage";
import EmailPage from "./pages/EmailPage";
import AcceptInvite from "./pages/AcceptInvitePage";
import Dashboard from "./pages/DashboardPage";
import TeamPage from "./pages/TeamPage";

function Layout() {
  return (
    <div className="app">
      <Navbar />
      <main>
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  const { instance } = useMsal();
  const isAuthenticated = useIsAuthenticated();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  // Remember an invite link across the sign-in redirect
  useEffect(() => {
    if (isAuthenticated || pathname !== "/accept") return;
    const token = new URLSearchParams(search).get("token");
    if (token) sessionStorage.setItem("inviteToken", token);
  }, [isAuthenticated, pathname, search]);

  // ...and send them back to it once signed in
  useEffect(() => {
    if (!isAuthenticated || pathname === "/accept") return;
    const token = sessionStorage.getItem("inviteToken");
    if (token) navigate(`/accept?token=${encodeURIComponent(token)}`, { replace: true });
  }, [isAuthenticated, pathname, navigate]);

  if (!isAuthenticated) {
    return (
      <button onClick={() => instance.loginRedirect({ scopes: ["openid", "profile", ...apiScopes] })}>
        Sign in / Sign up
      </button>
    );
  }

  return (
    <Routes>
      {/* needs sign-in only: the invitee has no firm yet */}
      <Route path="/accept" element={<AcceptInvite />} />

      {/* needs sign-in and a firm */}
      <Route element={<FirmGate><Layout /></FirmGate>}>
        <Route index element={<Dashboard />} />
        <Route path="calendar" element={<CalendarPage />} />
        <Route path="email" element={<EmailPage />} />
        <Route path="team" element={<AdminOnly><TeamPage /></AdminOnly>} />
      </Route>
    </Routes>
  );
}