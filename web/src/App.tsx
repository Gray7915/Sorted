import { useEffect } from "react";
import { Outlet, Route, Routes, useLocation, useNavigate } from "react-router";
import { useIsAuthenticated, useMsal } from "@azure/msal-react";
import Navbar from "./components/Navbar";
import { apiScopes } from "./auth/authConfig";
import AcceptInvite from "./features/firm/AcceptInvitePage";
import { AdminOnly, FirmGate } from "./auth/FirmGate";
import { appRoutes } from "./routes";
import { TimeTracker } from "./components/Timer"

function Layout() {
	return (
		<div className="app-layout">
			<Navbar />
			<TimeTracker
				onStop={(totalSeconds) => console.log(`Tracked ${totalSeconds} seconds`)}
			/>
			<main className="app-main">
				<div className="page-container">
					<Outlet />
				</div>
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
			<Route path="/accept" element={<AcceptInvite />} />

			<Route element={<FirmGate><Layout /></FirmGate>}>
				{appRoutes.map(({ path, element, adminOnly }) => (
					<Route
						key={path}
						index={path === "/"}
						path={path === "/" ? undefined : path}
						element={adminOnly ? <AdminOnly>{element}</AdminOnly> : element}
					/>
				))}
			</Route>
		</Routes>
	);
}