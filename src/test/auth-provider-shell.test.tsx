import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { RootShell } from "@/routes/__root";

function MarketingContentProbe() {
  return <span>Static marketing content</span>;
}

describe("public root shell", () => {
  it("renders marketing content without requiring an auth provider", async () => {
    const rootRoute = createRootRoute({
      shellComponent: RootShell,
      component: () => <Outlet />,
    });
    const authRoute = createRoute({
      getParentRoute: () => rootRoute,
      path: "/",
      component: MarketingContentProbe,
    });
    const router = createRouter({ routeTree: rootRoute.addChildren([authRoute]) });

    await router.load();

    expect(renderToString(<RouterProvider router={router} />)).toContain(
      "Static marketing content",
    );
  });
});
