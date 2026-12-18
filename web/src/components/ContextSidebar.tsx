import type { ReactNode } from "react";
import "./ContextSidebar.css";

interface ContextSidebarProps {
    children: ReactNode;
    title?: string;
}

export function ContextSidebar({
    children,
    title,
}: ContextSidebarProps) {
    return (
        <aside className="context-sidebar">
            {title && (
                <div className="context-sidebar__header">
                    <h3>{title}</h3>
                </div>
            )}

            <div className="context-sidebar__content">
                {children}
            </div>
        </aside>
    );
}