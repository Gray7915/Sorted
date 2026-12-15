import { useNavigate } from "react-router";
import { MatterList } from "./components/MatterList";
import { useApi } from "../../api/useApi";
import { useMatters } from "../matters/hooks/useMatters";
import "../../index.css"
import { useState } from "react";
import { EditMatterPage } from "./EditMatterPage";


export default function MatterPage() {
	const navigate = useNavigate();
	const { matters, loading: mattersLoading, error: mattersError } = useMatters();
	const api = useApi();

	const [showEditMatter, setShowEditMatter] = useState(false);
	const [selectedId, setSelectedId] = useState<string | null>(null);

	return (
		<div className="flex flex-col flex-1 p-8">
			<div className="flex flex-col items-start gap-4">

				<h1 className="text-3xl font-semibold text-black">
					Matters
				</h1>

				<button onClick={() => navigate("/matters/create")} className="task-btn task-btn--primary">
					Create Matter
				</button>
			</div>

			<MatterList
				matters={matters}
				loading={mattersLoading}
				error={mattersError}
				OnSelect={setSelectedId}
			/>

			{selectedId && (
				<EditMatterPage
					key={selectedId}
					matterId={selectedId}
					onClose={() => setSelectedId(null)}
					onSaved={() => setSelectedId(null)}
				/>
			)}

		</div>
	);
}