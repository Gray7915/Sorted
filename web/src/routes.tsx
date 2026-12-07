import calendarIcon from "./assets/CalendarBlack.svg";
import emailIcon from "./assets/emailIconWhite.svg";
import Dashboard from "./pages/DashboardPage";
import CalendarPage from "./pages/CalendarPage";
import EmailPage from "./pages/EmailPage";
import TeamPage from "./pages/TeamPage";
import MatterPage from "./pages/MatterPage";
import { TaskList } from "./components/TaskDisplay";

export const appRoutes = [
	{ path: "/", element: <Dashboard />, nav: { label: "Dashboard" } },
	{ path: "/calendar", element: <CalendarPage />, nav: { icon: calendarIcon } },
	{ path: "/email", element: <EmailPage />, nav: { icon: emailIcon } },
	{ path: "/tasks", element: <TaskList />, nav: { label: "Tasks" } },
	{ path: "/team", element: <TeamPage />, nav: { label: "Team" }, adminOnly: true },
	{path: "/matters", element: <MatterPage/>, nav: {label: "Matters"}},
];