import { useEffect, useState } from "react";
import { useApi } from "../../api/useApi";
import { SendInvite } from "../firm/components/InviteUserForm";

type TeamUser = { id: string; name: string; email: string; role: string; isActive: boolean };

export default function TeamPage() {
  const api = useApi();
  const [users, setUsers] = useState<TeamUser[]>([]);

  useEffect(() => {
    api<TeamUser[]>("/api/users").then(setUsers).catch(console.error);
  }, [api]);

  return (
    <>
      <h2>Team</h2>
      <ul>
        {users.map((u) => (
          <li key={u.id}>{u.name} · {u.email} · {u.role}{u.isActive ? "" : " (inactive)"}</li>
        ))}
      </ul>
      <h3>Invite someone</h3>
      <SendInvite />
    </>
  );
}