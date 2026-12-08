import { ViewTransition, type ReactNode } from "react";

/**
 * Soft cross-fade between routes (React <ViewTransition>, triggered by
 * <Link> navigations). The `.page` class is styled in globals.css; reduced
 * motion keeps a short fade without movement. Browsers without the View
 * Transitions API simply swap pages instantly.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      {children}
    </ViewTransition>
  );
}
