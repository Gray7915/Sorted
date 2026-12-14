import type { MatterDto } from "../types";
import "../../tasks/Tasks.css";

interface MatterItemProps {
  matter: MatterDto;
  OnSelect?: (id: string) => void;
}

export function MatterItem({ matter, OnSelect }: MatterItemProps) {
  const clickable = Boolean(OnSelect);

  return (
    <li
      className={[
        "task-item",
        clickable ? "task-item--clickable" : "",
        matter.isArchived ? "task-item--archived" : "",
      ].join(" ")}
      onClick={() => OnSelect?.(matter.id)}
      onKeyDown={(e) => {
        if (clickable && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          OnSelect?.(matter.id);
        }
      }}
      tabIndex={clickable ? 0 : undefined}
      role={clickable ? "button" : undefined}
    >
      <div className="task-item__main">
        <span className="task-item__title">
          {matter.matterReference}: {matter.name}
        </span>
      </div>
    </li>
  );
}