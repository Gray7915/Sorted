import { useEffect, useState } from "react";

type Email = { id: string; from: string; subject: string; date: string; snippet: string };

export function Inbox({ getToken }: { getToken: () => Promise<string> }) {
  const [emails, setEmails] = useState<Email[] | null>(null);
  const [needsConnect, setNeedsConnect] = useState(false);

  useEffect(() => {
    (async () => {
      const res = await fetch("/api/gmail/messages?max=10", {
        headers: { Authorization: `Bearer ${await getToken()}` },
      });
      if (res.status === 409) return setNeedsConnect(true);
      setEmails(await res.json());
    })();
  }, [getToken]);

  if (needsConnect) return <p>Gmail isn't connected. Use the Connect Gmail button.</p>;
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