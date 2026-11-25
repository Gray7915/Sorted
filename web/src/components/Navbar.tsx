import { NavLink } from 'react-router'
import emailIcon from "../assets/emailIconWhite.svg"
import calendarIcon from "../assets/CalendarBlack.svg"
import "./Navbar.css"
import { useMe } from "../auth/FirmGate";


export default function Navbar() {
const me = useMe();
const navLinks = [
  { name: "", path: "/" },
  { name: "", path: "/calendar", icon: calendarIcon },
  { name: "", path: "/email", icon: emailIcon },
  ...(me.role === "Admin" ? [{ name: "Team", path: "/team" }] : []),
];

  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        {navLinks.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end={link.path === "/"}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            {link.icon && (
              <img src={link.icon} alt="" className="sidebar-icon" />
            )}
            {link.name}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}