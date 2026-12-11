import { NavLink } from "react-router";
import { useMe } from "../auth/FirmGate";
import { appRoutes } from "../routes";
import "./Navbar.css";

export default function Navbar() {
	const me = useMe();

	const navLinks = appRoutes.filter(
		(r) => r.nav && (!r.adminOnly || me.role === "Admin")
	);

	return (
		<aside className="sidebar">
			<nav className="sidebar-nav">
				{navLinks.map(({ path, nav }) => (
					<NavLink
						key={path}
						to={path}
						end={path === "/"}
						className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
					>
						{nav?.icon && <img src={nav.icon} alt={nav.label ?? ""} className="sidebar-icon" />}
						{nav?.label}
					</NavLink>
				))}
			</nav>
		</aside>
	);
}