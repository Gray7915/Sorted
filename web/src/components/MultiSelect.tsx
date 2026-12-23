import "./MultiSelect.css";

interface MultiSelectProps {
    legend: string;
    options: { id: string; name: string }[];
    loading: boolean;
    error: string | null;
    selected: string[];
    onChange: (ids: string[]) => void;
    disabled: boolean;
}

export function MultiSelect({ legend, options, loading, error, selected, onChange, disabled }: MultiSelectProps) {
    const chosen = options.filter((o) => selected.includes(o.id));
    const available = options.filter((o) => !selected.includes(o.id));

    return (
        <fieldset className="multi-select" disabled={disabled}>
            <legend>{legend} <span className="create-task__optional">(optional)</span></legend>

            <div className="multi-select__bar">
                {chosen.map((o) => (
                    <span key={o.id} className="multi-select__chip">
                        {o.name}
                        <button
                            type="button"
                            className="multi-select__clear"
                            aria-label={`Clear ${legend}`}
                            onClick={() => onChange([])}
                        >
                            <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                                <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                            </svg>
                        </button>
                    </span>
                ))}

                <select
                    aria-label={`Add to ${legend}`}
                    value=""
                    onChange={(e) => onChange([...selected, e.target.value])}
                    disabled={loading || available.length === 0}
                >
                    <option value="" disabled>
                        {loading ? "Loading…" : available.length === 0 ? "Nothing left to add" : "Add…"}
                    </option>
                    {available.map((o) => (
                        <option key={o.id} value={o.id}>{o.name}</option>
                    ))}
                </select>

                {chosen.length > 0 && (
                    <button
                        type="button"
                        className="multi-select__clear"
                        aria-label={`Clear ${legend}`}
                        onClick={() => onChange([])}
                    >
                        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                            <path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                    </button>
                )}
            </div>
            {error && <span className="create-task__hint create-task__hint--error">{error}</span>}
        </fieldset>
    );
}