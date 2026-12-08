import { useState } from "react";
import { InteractionRequiredAuthError } from "@azure/msal-browser";
import { ApiError, useApi } from "../../../api/useApi";

const ROUNDING_OPTIONS = [1, 5, 6, 10, 15, 30];

export function CreateFirm({ onDone }: { onDone: () => void }) {
	const api = useApi();

	const [firmName, setFirmName] = useState("");
	const [license, setLicense] = useState("");
	const [roundingMinutes, setRoundingMinutes] = useState(6);
	const [aiEnabled, setAiEnabled] = useState(false);

	const [saving, setSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

	async function submit() {
		setSaving(true);
		setError(null);
		setFieldErrors({});
		try {
			await api("/api/signup", {
				method: "POST",
				json: {
					firmName,
					license: license || null,
					roundingMinutes,
					aiEnabled,
				},
			});

			onDone();
		} catch (err) {
			// A redirect to Microsoft login is in progress, so don't flash an error
			if (err instanceof InteractionRequiredAuthError) return;

			if (err instanceof ApiError) {
				if (err.status === 409) {
					setError("This account already exists.");
				} else if (Object.keys(err.fieldErrors).length > 0) {
					setFieldErrors(err.fieldErrors);
					// also surface anything that has no matching input
					setError(Object.values(err.fieldErrors).flat().join(" "));
				} else {
					setError(err.message);
				}
			} else {
				setError(err instanceof Error ? err.message : "Something went wrong");
			}
		} finally {
			setSaving(false);
		}
	}

	return (
		<div style={{ display: "grid", gap: 12, maxWidth: 360 }}>
			<label>
				Firm name
				<input value={firmName} onChange={(e) => setFirmName(e.target.value)} />
				{fieldErrors.firmName && <span style={{ color: "red" }}>{fieldErrors.firmName[0]}</span>}
			</label>

			<label>
				License (optional)
				<input value={license} onChange={(e) => setLicense(e.target.value)} />
			</label>

			<label>
				Rounding (minutes)
				<select
					value={roundingMinutes}
					onChange={(e) => setRoundingMinutes(Number(e.target.value))}
				>
					{ROUNDING_OPTIONS.map((m) => (
						<option key={m} value={m}>{m}</option>
					))}
				</select>
				{fieldErrors.roundingMinutes && (
					<span style={{ color: "red" }}>{fieldErrors.roundingMinutes[0]}</span>
				)}
			</label>

			<label>
				<input
					type="checkbox"
					checked={aiEnabled}
					onChange={(e) => setAiEnabled(e.target.checked)}
				/>
				AI enabled
			</label>

			<button onClick={submit} disabled={saving}>
				{saving ? "Saving..." : "Create firm"}
			</button>

			{error && <p style={{ color: "red" }}>{error}</p>}
		</div>
	);
}