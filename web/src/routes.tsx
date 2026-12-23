import calendarIcon from "./assets/CalendarBlack.svg";
import emailIcon from "./assets/emailIconBlack.svg";
import Dashboard from "./features/dashboard/DashboardPage";
import CalendarPage from "./features/calendar/CalendarPage";
import EmailPage from "./features/email/EmailPage";
import TeamPage from "./features/team/TeamPage";
import MatterPage from "./features/matters/MatterPage";
import { TasksPage } from "./features/tasks/TasksPage";
export const appRoutes = [
	{ path: "/", element: <Dashboard />, nav: { label: "Dashboard" } },
	{ path: "/calendar", element: <CalendarPage />, nav: { icon: calendarIcon } },
	{ path: "/email", element: <EmailPage />, nav: { icon: emailIcon } },
	{ path: "/tasks", element: <TasksPage />, nav: { label: "Tasks" } },
	{ path: "/tasks/templates", element: <TasksPage /> },
	{ path: "/matters", element: <MatterPage />, nav: { label: "Matters" } },
	{ path: "/team", element: <TeamPage />, nav: { label: "Team" }, adminOnly: true },
];

export const taskLinks = [
    { path: "/tasks", label: "All Tasks", end: true },
    { path: "/tasks/templates", label: "Templates" },
];