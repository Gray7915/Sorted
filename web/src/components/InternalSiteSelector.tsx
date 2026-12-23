import type { ReactNode } from "react";
import { NavLink } from "react-router";
import "./InternalSiteSelector.css";

export function InternalSiteSelector({ children }: { children: ReactNode }) {
    return <nav className="InternalSiteSelector">{children}</nav>;
}

export function SelectorLink({ to, end, children }: {
    to: string;
    end?: boolean;
    children: ReactNode;
}) {
    return (
        <NavLink to={to} end={end} className="InternalSiteSelector__link">
            {children}
        </NavLink>
    );
}