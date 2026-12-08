import { useState } from "react";
import { useGetToken } from "../../../auth/useGetToken";
import { ApiError, useApi } from "../../../api/useApi";

const API = import.meta.env.VITE_API_BASE_URL as string;

type Role = "Admin" | "Member";   // match your UserRole enum names
const ROLES: Role[] = ["Member", "Admin"];

type InvitationCreated = {
  id: string;
  email: string;
  role: Role;
  expiresUtc: string;
  token: string;
};

export function SendInvite() {
	const api = useApi();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("Member");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [created, setCreated] = useState<InvitationCreated | null>(null);

  async function submit() {
    setSaving(true);
    setError(null);
    setFieldErrors({});
    setCreated(null);
    try {
			// const invitation because we get something back from the api
			// This is passed to setCreated() below 
       const invitation = await api<InvitationCreated>("/api/users/invitations", {
        method: "POST",
        json: { email, role },
      });

      setCreated(invitation);
      setEmail("");
      setRole("Member");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSaving(false);
    }
  }

  // Link the invitee opens. Your app needs an /accept route that reads ?token=
  const inviteLink = created
    ? `${window.location.origin}/accept?token=${encodeURIComponent(created.token)}`
    : null;

  return (
    <div style={{ display: "grid", gap: 12, maxWidth: 360 }}>
      <label>
        Email
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {fieldErrors.email && <span style={{ color: "red" }}>{fieldErrors.email[0]}</span>}
      </label>

      <label>
        Role
        <select value={role} onChange={(e) => setRole(e.target.value as Role)}>
          {ROLES.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </label>

      <button onClick={submit} disabled={saving || !email}>
        {saving ? "Sending..." : "Send invitation"}
      </button>

      {error && <p style={{ color: "red" }}>{error}</p>}

      {created && inviteLink && (
        <div>
          <p style={{ color: "green" }}>Invitation created for {created.email}.</p>
          <p>Share this link (shown once):</p>
          <input readOnly value={inviteLink} style={{ width: "100%" }} onFocus={(e) => e.target.select()} />
          <button onClick={() => navigator.clipboard.writeText(inviteLink)}>Copy link</button>
        </div>
      )}
    </div>
  );
}