import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { useMsal } from "@azure/msal-react";
import { ApiError, useApi } from "../api/useApi";

export default function AcceptInvite() {
  const api = useApi();
  const { accounts } = useMsal();
  const token = new URLSearchParams(useLocation().search).get("token");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => sessionStorage.removeItem("inviteToken"), []);

  async function accept() {
    setSaving(true);
    setError(null);
    try {
      await api(`/api/invitations/${encodeURIComponent(token!)}/accept`, {
        method: "POST",
        json: { name: accounts[0].name ?? accounts[0].username },
      });
      window.location.assign("/"); // full reload so FirmGate re-fetches /api/me
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) setError("This invitation is invalid or has expired.");
      else if (err instanceof ApiError && err.status === 409) setError("This account already exists.");
      else setError(err instanceof Error ? err.message : "Something went wrong");
      setSaving(false);
    }
  }

  if (!token) return <p>This invitation link is missing its token.</p>;

  return (
    <div>
      <p>You've been invited to join a firm.</p>
      <button onClick={accept} disabled={saving}>{saving ? "Joining…" : "Accept invitation"}</button>
      {error && <p style={{ color: "red" }}>{error}</p>}
    </div>
  );
}