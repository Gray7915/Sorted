import { useMsal } from "@azure/msal-react";
import { useMe } from "../../auth/FirmGate";

export default function Dashboard() {
  const { instance } = useMsal();
  const me = useMe();
  return (
    <>
      <p>Signed in as {me.name} ({me.role})</p>
      <button onClick={() => instance.logoutRedirect()}>Sign out</button>
    </>
  );
}