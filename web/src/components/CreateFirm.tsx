import { useState } from "react";
import { useGetToken } from "../useGetToken";

const API = import.meta.env.VITE_API_BASE_URL as string;
const ROUNDING_OPTIONS = [1, 5, 6, 10, 15, 30];

export function CreateFirm({ onDone }: { onDone: () => void }) {
  const getToken = useGetToken();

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
      const response = await fetch(`${API}/api/signup`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${await getToken()}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firmName,
          license: license || null,
          roundingMinutes,
          aiEnabled,
        }),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null);

        if (body?.errors) {
            setFieldErrors(body.errors);
            // also surface anything that has no matching input
            const all = Object.values(body.errors).flat().join(" ");
            setError(all);
            return;
        }
        throw new Error(body?.error ?? body?.detail ?? body?.title ?? `Request failed: ${response.status}`);
        }
      if (response.status === 409) throw new Error("This account already exists.");
      if (!response.ok) throw new Error(`Request failed: ${response.status}`);

      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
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