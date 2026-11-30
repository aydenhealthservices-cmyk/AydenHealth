import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { supabase } from "@/integrations/supabase/client";
import { PatientReviews } from "@/components/patient-reviews";

vi.mock("@/contexts/use-auth", () => ({
  useAuth: () => ({ user: null, loading: false }),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: vi.fn() },
}));

type ReviewResult = {
  data: Array<{
    id: string;
    display_name: string;
    service_name: string | null;
    story: string;
    created_at: string;
    rating: number | null;
  }> | null;
  error: { message: string } | null;
};

function mockReviewResults(results: ReviewResult[]) {
  vi.mocked(supabase.from).mockImplementation(() => {
    const queryResult = results.shift();
    const query = {
      select: vi.fn(),
      eq: vi.fn(),
      order: vi.fn(),
      limit: vi.fn().mockResolvedValue(queryResult),
    };
    query.select.mockReturnValue(query);
    query.eq.mockReturnValue(query);
    query.order.mockReturnValue(query);
    return query as never;
  });
}

function review(...stories: string[]): ReviewResult {
  return {
    data: stories.map((story) => ({
      id: story,
      display_name: "Ayden Patient",
      service_name: null,
      story,
      created_at: "2026-01-01T00:00:00.000Z",
      rating: 5,
    })),
    error: null,
  };
}

describe("PatientReviews", () => {
  beforeEach(() => {
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "visible",
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("shows a failed-load message even when no review cards are available", async () => {
    mockReviewResults([{ data: null, error: { message: "Request failed" } }]);
    vi.spyOn(console, "error").mockImplementation(() => {});

    render(<PatientReviews />);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Patient experiences couldn't be loaded. Please try again shortly.",
    );
  });

  it("refreshes public reviews when the document becomes visible", async () => {
    mockReviewResults([review("First patient story"), review("Updated patient story")]);

    render(<PatientReviews />);
    expect(await screen.findByText(/First patient story/)).toBeInTheDocument();

    document.dispatchEvent(new Event("visibilitychange"));

    await waitFor(() => {
      expect(screen.getByText(/Updated patient story/)).toBeInTheDocument();
    });
  });

  it("rotates through the newest reviews every few seconds", async () => {
    mockReviewResults([
      review(
        "Newest patient story",
        "Second patient story",
        "Third patient story",
        "Fourth patient story",
      ),
    ]);
    vi.useFakeTimers();

    await act(async () => {
      render(<PatientReviews />);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(screen.getByText(/Newest patient story/)).toBeInTheDocument();
    expect(screen.queryByText(/Fourth patient story/)).not.toBeInTheDocument();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(5_000);
    });

    expect(screen.getByText(/Fourth patient story/)).toBeInTheDocument();
  });

  it("does not auto-rotate when reduced motion is requested", async () => {
    mockReviewResults([
      review("Newest patient story", "Second patient story", "Third patient story"),
    ]);
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({
        matches: true,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
    vi.useFakeTimers();

    await act(async () => {
      render(<PatientReviews />);
      await Promise.resolve();
      await Promise.resolve();
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(5_000);
    });

    expect(screen.getByText(/Newest patient story/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /automatic review rotation/i })).toBeNull();
  });

  it("refreshes the newest approved and consented reviews periodically", async () => {
    mockReviewResults([review("Newest patient story"), review("Latest approved patient story")]);
    vi.useFakeTimers();

    await act(async () => {
      render(<PatientReviews />);
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(screen.getByText(/Newest patient story/)).toBeInTheDocument();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(30_000);
    });

    expect(screen.getByText(/Latest approved patient story/)).toBeInTheDocument();
  });
});
