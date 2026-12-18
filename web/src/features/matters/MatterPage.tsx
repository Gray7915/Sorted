import { useState } from "react";
import { MatterList } from "./components/MatterList";
import { useMatters } from "../matters/hooks/useMatters";
import "../../index.css";
import { EditMatterPage } from "./EditMatterPage";
import { CreateMatterPage } from "./CreateMatterDialog";

export default function MatterPage() {
    const {
        matters,
        loading: mattersLoading,
        error: mattersError,
        reload: refetchMatters,
    } = useMatters();

    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [creating, setCreating] = useState(false);

    return (
        <div className="flex flex-col flex-1 p-8">
            <div className="flex flex-col items-start gap-4">
                <h1 className="text-3xl font-semibold text-black">Matters</h1>

                <button onClick={() => setCreating(true)} className="task-btn task-btn--primary">
                    Create Matter
                </button>
            </div>

            <MatterList
                matters={matters}
                loading={mattersLoading && matters.length === 0}
                error={mattersError}
                OnSelect={setSelectedId}
            />

            {selectedId && (
                <EditMatterPage
                    key={selectedId}
                    matterId={selectedId}
                    onClose={() => setSelectedId(null)}
                    onSaved={() => {
                        setSelectedId(null);
                        refetchMatters();
                    }}
                />
            )}

            {creating && (
                <CreateMatterPage
                    onClose={() => setCreating(false)}
                    onCreated={refetchMatters}
                />
            )}
        </div>
    );
}