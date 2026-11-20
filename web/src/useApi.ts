import { useCallback } from "react";
import { useMsal } from "@azure/msal-react";
import { InteractionRequiredAuthError } from "@azure/msal-browser";
import { apiScopes } from "./authConfig";

const API_BASE = import.meta.env.VITE_API_BASE_URL as string;

export function useApi() {
  const { instance, accounts } = useMsal();

  return useCallback(
    async <T,>(path: string, init: RequestInit = {}): Promise<T> => {
      const account = accounts[0];
      if (!account) throw new Error("Not signed in");

      let accessToken: string;
      try {
        ({ accessToken } = await instance.acquireTokenSilent({
          scopes: apiScopes,
          account,
        }));
      } catch (err) {
        if (err instanceof InteractionRequiredAuthError) {
          await instance.acquireTokenRedirect({ scopes: apiScopes, account });
          throw err; // page will redirect
        }
        throw err;
      }

      const res = await fetch(`${API_BASE}${path}`, {
        ...init,
        headers: {
          ...init.headers,
          Authorization: `Bearer ${accessToken}`,
        },
      });
      if (!res.ok) throw new Error(`API error ${res.status}`);
      return res.json() as Promise<T>;
    },
    [instance, accounts]
  );
}