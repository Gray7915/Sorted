/*
This file centralises five responsibilities
1. Authenticate API requests using Microsoft access tokens
2. Send HTTP requests to the backend
3. Handle JSON request and responde data
4. Handle API errors consistently
5. Provide a reusable function that other reaction components can call.

*/
import { useCallback } from "react";
import { useMsal } from "@azure/msal-react";
import { InteractionRequiredAuthError } from "@azure/msal-browser";
import { apiScopes } from "../auth/authConfig";

const API_BASE = import.meta.env.VITE_API_BASE_URL as string;

export class ApiError extends Error {
  status: number;
  body: any; // parsed JSON, or null

  constructor(status: number, body: any) {
    super(body?.error ?? body?.title ?? body?.detail ?? `API error ${status}`);
    this.status = status;
    this.body = body;
  }

  /** ValidationProblem errors, e.g. { firmName: ["Firm name is required."] } */
  get fieldErrors(): Record<string, string[]> {
    return this.body?.errors ?? {};
  }

  /** Custom error code, e.g. "no_invitation" */
  get code(): string | undefined {
    return typeof this.body?.error === "string" ? this.body.error : undefined;
  }
}

export function useApi() {
  const { instance, accounts } = useMsal();
  const account = accounts[0];
  const accountId = account?.homeAccountId;

  return useCallback(
    async <T = void>(
      path: string,
      init: Omit<RequestInit, "body"> & { json?: unknown } = {}
    ): Promise<T> => {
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
        }
        throw err; // after a redirect starts, this just stops the caller
      }

      const { json, headers, ...rest } = init;
      const h = new Headers(headers);
      h.set("Authorization", `Bearer ${accessToken}`);
      if (json !== undefined) h.set("Content-Type", "application/json");

      const res = await fetch(`${API_BASE}${path}`, {
        ...rest,
        headers: h,
        body: json !== undefined ? JSON.stringify(json) : undefined,
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new ApiError(res.status, body);
      }

      if (res.status === 204) return undefined as T;
      return (await res.json()) as T;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [instance, accountId]
  );
}