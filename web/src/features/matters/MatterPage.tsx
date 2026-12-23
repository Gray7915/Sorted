import { useState } from "react";
import { MatterList } from "./components/MatterList";
import { useMatters } from "../matters/hooks/useMatters";
import "../../index.css";
import "../tasks/Tasks.css";
import { EditMatterPage } from "./EditMatterPage";
import { CreateMatterPage } from "./CreateMatterDialog";
import { ContextSidebar } from "../../components/ContextSidebar";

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
        <div className="tasks-page">
            <div className="tasks-page__header">
                <h1 className="title tasks-page__title">Matters</h1>
            </div>

            <div className="tasks-page__body">
                <ContextSidebar title="">
                    <button type="button" onClick={() => setCreating(true)} className="task-btn task-btn--primary">
                        Create Matter
                    </button>
                </ContextSidebar>

                <div className="tasks-page__scroll">
                    <MatterList
                        matters={matters}
                        loading={mattersLoading && matters.length === 0}
                        error={mattersError}
                        OnSelect={setSelectedId}
                    />
                </div>
            </div>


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