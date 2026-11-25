import { useEffect, useState } from "react";
import { ApiError, useApi } from "../useApi";

type Email = { id: string; from: string; subject: string; date: string; snippet: string };

export function Inbox() {
  const api = useApi();
  const [emails, setEmails] = useState<Email[] | null>(null);
  const [needsConnect, setNeedsConnect] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Email[]>("/api/gmail/messages?max=10")
      .then(setEmails)
      .catch((err) => {
        if (err instanceof ApiError && err.status === 409) setNeedsConnect(true);
        else setError(String(err));
      });
  }, [api]);

  async function connectGmail() {
    const { url } = await api<{ url: string }>("/api/google/connect", { method: "POST" });
    window.location.href = url;
  }

  if (needsConnect) return <button onClick={connectGmail}>Connect Gmail</button>;
  if (error) return <pre>{error}</pre>;
  if (!emails) return <p>Loading…</p>;

  return (
    <ul>
      {emails.map((e) => (
        <li key={e.id}>
          <strong>{e.subject || "(no subject)"}</strong>
          <div>{e.from} · {e.date}</div>
          <div>{e.snippet}</div>
        </li>
      ))}
    </ul>
  );
}