import { useEffect, useRef, useState } from "react";
import { useIsAuthenticated, useMsal } from "@azure/msal-react";
import { InteractionRequiredAuthError } from "@azure/msal-browser";
import { apiScopes } from "./authConfig";

const API = import.meta.env.VITE_API_BASE_URL as string;

export default function App() {
  const { instance, accounts } = useMsal();
  const isAuthenticated = useIsAuthenticated();
  const [me, setMe] = useState<unknown>(null);
  const [err, setErr] = useState<string | null>(null);
  const called = useRef(false);

  useEffect(() => {
    if (!isAuthenticated || called.current) return;
    called.current = true;

    (async () => {
      try {
        let accessToken: string;
        try {
          ({ accessToken } = await instance.acquireTokenSilent({
            scopes: apiScopes,
            account: accounts[0],
          }));
        } catch (e) {
          if (e instanceof InteractionRequiredAuthError) {
            await instance.acquireTokenRedirect({ scopes: apiScopes, account: accounts[0] });
            return;
          }
          throw e;
        }

        const res = await fetch(`${API}/api/me`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        if (!res.ok) throw new Error(`API ${res.status}`);
        setMe(await res.json());
      } catch (e) {
        setErr(String(e));
      }
    })();
  }, [isAuthenticated, instance, accounts]);

  if (!isAuthenticated) {
    return (
      <button onClick={() => instance.loginRedirect({ scopes: ["openid", "profile", ...apiScopes] })}>
        Sign in
      </button>
    );
  }

  return (
    <>
      <p>Signed in as {accounts[0].name ?? accounts[0].username}</p>
      {err && <pre>{err}</pre>}
      <pre>{JSON.stringify(me, null, 2)}</pre>
      <button onClick={() => instance.logoutRedirect()}>Sign out</button>
    </>
  );
}