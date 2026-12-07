import { ViewTransition } from "react";

const windByType = {
  "nav-forward": "wind-forward",
  "nav-back": "wind-back",
  default: "none",
};

// Pages blow away like snow in a gust of wind (animations in globals.css).
// Links opt in with transitionTypes={["nav-forward"]} or ["nav-back"].
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter={windByType} exit={windByType} default="none">
      <div className="flex flex-1 flex-col">{children}</div>
    </ViewTransition>
  );
}
