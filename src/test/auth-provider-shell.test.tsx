import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { useAuth } from "@/contexts/use-auth";
import { RootShell } from "@/routes/__root";

function AuthContextProbe() {
  useAuth();
  return <span>Auth context is available</span>;
}

describe("root auth provider", () => {
  it("provides auth context to route content rendered by the SSR shell", async () => {
    const rootRoute = createRootRoute({
      shellComponent: RootShell,
      component: () => <Outlet />,
    });
    const authRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: "/",
      component: AuthContextProbe,
    });
    const router = createRouter({ routeTree: rootRoute.addChildren([authRoute]) });

    await router.load();

    expect(renderToString(<RouterProvider router={router} />)).toContain(
      "Auth context is available",
    );
  });
});
