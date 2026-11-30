import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AdminPage } from "@/components/member-pages";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

vi.mock("@tanstack/react-router", () => ({
  Link: () => null,
}));
vi.mock("@/components/auth-required", () => ({
  AuthRequired: ({ children }: { children: import("react").ReactNode }) => children,
}));
vi.mock("@/components/site-header", () => ({ SiteHeader: () => null }));
vi.mock("@/components/site-footer", () => ({ SiteFooter: () => null }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: vi.fn() },
}));

type Testimonial = Tables<"testimonials">;

const review: Testimonial = {
  id: "review-id",
  user_id: "member-id",
  display_name: "Patient One",
  service_name: null,
  story: "A positive experience at the clinic.",
  rating: 5,
  display_consent: true,
  status: "pending",
  created_at: "2026-01-02T00:00:00.000Z",
  updated_at: "2026-01-02T00:00:00.000Z",
};

let mutationResult: { id: string; status?: string } | null;
let capturedAction: "update" | "delete" | null;

function configureSupabaseMock() {
  vi.mocked(supabase.from).mockImplementation((tableName) => {
    const query = {
      select: vi.fn(() => query),
      update: vi.fn(() => {
        capturedAction = "update";
        return query;
      }),
      delete: vi.fn(() => {
        capturedAction = "delete";
        return query;
      }),
      eq: vi.fn(() => query),
      maybeSingle: vi.fn(async () => ({ data: mutationResult, error: null })),
      order: vi.fn(() => query),
      limit: vi.fn(async () => ({ data: [], error: null })),
      then: (
        resolve: (value: { data: Testimonial[]; error: null }) => unknown,
        reject: (reason: unknown) => unknown,
      ) =>
        Promise.resolve({
          data: tableName === "testimonials" ? [review] : [],
          error: null,
        }).then(resolve, reject),
    };
    return query as never;
  });
}

describe("admin review management", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mutationResult = { id: "review-id", status: "approved" };
    capturedAction = null;
    configureSupabaseMock();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("confirms an approval before refreshing the review list", async () => {
    render(<AdminPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Approve for display" }));

    await waitFor(() => expect(capturedAction).toBe("update"));
    expect(await screen.findByText(/pending · public consent/i)).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("reports when review approval affects no row", async () => {
    mutationResult = null;
    render(<AdminPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Approve for display" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't confirm that the review was updated.",
    );
  });

  it("reports when review deletion affects no row", async () => {
    mutationResult = null;
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<AdminPage />);
    fireEvent.click(await screen.findByRole("button", { name: "Delete" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "We couldn't confirm that the review was deleted.",
    );
    expect(capturedAction).toBe("delete");
  });
});
