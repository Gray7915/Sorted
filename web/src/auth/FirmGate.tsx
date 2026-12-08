import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { Navigate } from "react-router";
import { InteractionRequiredAuthError } from "@azure/msal-browser";
import { ApiError, useApi } from "../api/useApi";
import { CreateFirm } from "../features/firm/components/CreateFirm";

export type Me = { id: string; name: string; email: string; role: "Admin" | "Member" };

const MeContext = createContext<Me | null>(null);

export function useMe() {
  const me = useContext(MeContext);
  if (!me) throw new Error("useMe must be used inside <FirmGate>");
  return me;
}

export function AdminOnly({ children }: { children: ReactNode }) {
  const me = useMe();
  return me.role === "Admin" ? <>{children}</> : <Navigate to="/" replace />;
}

type State =
  | { status: "loading" }
  | { status: "no_firm" }
  | { status: "error"; message: string }
  | { status: "ready"; me: Me };

export function FirmGate({ children }: { children: ReactNode }) {
  const api = useApi();
  const [state, setState] = useState<State>({ status: "loading" });

  const loadMe = useCallback(async () => {
    try {
      setState({ status: "ready", me: await api<Me>("/api/me") });
    } catch (err) {
      if (err instanceof InteractionRequiredAuthError) return; // page is redirecting
      if (err instanceof ApiError && err.code === "no_invitation") {
        setState({ status: "no_firm" });
      } else {
        setState({ status: "error", message: String(err) });
      }
    }
  }, [api]);

  useEffect(() => {
    loadMe();
  }, [loadMe]);

  switch (state.status) {
    case "loading":
      return <p>Loading…</p>;
    case "error":
      return <pre>{state.message}</pre>;
    case "no_firm": {
      const saved = sessionStorage.getItem("inviteToken");
      if (saved) return <Navigate to={`/accept?token=${encodeURIComponent(saved)}`} replace />;
      return <CreateFirm onDone={loadMe} />;
    }
    case "ready":
      return <MeContext.Provider value={state.me}>{children}</MeContext.Provider>;
  }
}