import calendarIcon from "./assets/CalendarBlack.svg";
import emailIcon from "./assets/emailIconBlack.svg";
import Dashboard from "./features/dashboard/DashboardPage";
import CalendarPage from "./features/calendar/CalendarPage";
import EmailPage from "./features/email/EmailPage";
import TeamPage from "./features/team/TeamPage";
import MatterPage from "./features/matters/MatterPage";
import { CreateMatterPage } from "./features/matters/CreateMatterPage";
import { TasksPage } from "./features/tasks/TasksPage";
import { CreateTaskPage } from "./features/tasks/CreateTaskPage";

export const appRoutes = [
	{ path: "/", element: <Dashboard />, nav: { label: "Dashboard" } },
	{ path: "/calendar", element: <CalendarPage />, nav: { icon: calendarIcon } },
	{ path: "/email", element: <EmailPage />, nav: { icon: emailIcon } },
	{ path: "/tasks", element: <TasksPage />, nav: { label: "Tasks" } },
	{ path: "/tasks/create", element: <CreateTaskPage /> },
	{ path: "/team", element: <TeamPage />, nav: { label: "Team" }, adminOnly: true },
	{ path: "/matters", element: <MatterPage />, nav: { label: "Matters" } },
	{ path: "/matters/create", element: <CreateMatterPage /> },
];