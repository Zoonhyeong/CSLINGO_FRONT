import type { ReactNode } from "react";

/** Responsive app container: edge-to-edge on mobile, a centered device-like
 *  card on wider viewports. All screens (auth + main app) render inside this. */
export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="app-shell">
      <div className="app-shell-inner">{children}</div>
    </div>
  );
}
