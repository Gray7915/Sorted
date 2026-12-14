import { MatterItem } from "./MatterItem";
import type { MatterDto } from "../types";
import "../../tasks/Tasks.css";

interface MatterListProps {
	matters: MatterDto[];
	loading?: boolean;
	error?: string | null;
	OnSelect?: (id: string) => void;
}

export function MatterList({
	matters,
	loading = false,
	error = null,
	OnSelect,
}: MatterListProps) {
	if (error) return <p className="task-message task-message--error">{error}</p>;
	if (loading && matters.length === 0) return <p className="task-message">Loading…</p>;
	if (!loading && matters.length === 0) return <p className="task-message">No matters found.</p>;

	return (
		<ul className="task-list">
			{matters.map((matter) => (
				<MatterItem key={matter.id} matter={matter} OnSelect={OnSelect} />
			))}
		</ul>
	);
}