import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AccountPage } from "@/components/member-pages";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

vi.mock("@/components/auth-required", () => ({
  AuthRequired: ({ children }: { children: import("react").ReactNode }) => children,
}));
vi.mock("@/components/site-header", () => ({ SiteHeader: () => null }));
vi.mock("@/components/site-footer", () => ({ SiteFooter: () => null }));
vi.mock("@/contexts/use-auth", () => ({
  useAuth: () => ({ user: { id: "member-id", email: "member@example.test" } }),
}));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { from: vi.fn(), rpc: vi.fn() },
}));

type Profile = Tables<"profiles">;
type Testimonial = Tables<"testimonials">;

const initialProfile: Profile = {
  id: "member-id",
  email: "member@example.test",
  display_name: "Old Name",
  phone: null,
  newsletter_opt_in: false,
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
};

const insertedReview: Testimonial = {
  id: "review-id",
  user_id: "member-id",
  display_name: "Old Name",
  service_name: null,
  story: "A positive experience at the clinic.",
  rating: 5,
  display_consent: true,
  status: "pending",
  created_at: "2026-01-02T00:00:00.000Z",
  updated_at: "2026-01-02T00:00:00.000Z",
};

let profileAfterUpdate: Profile | null;
let profileForLoad: Profile;
let capturedUpdate: Record<string, unknown> | null;
let capturedInsert: Record<string, unknown> | null;
let profileSelectColumns: string[];

function configureSupabaseMock() {
  vi.mocked(supabase.from).mockImplementation((tableName) => {
    let updateRequested = false;
    let insertRequested = false;
    const query = {
      select: vi.fn((columns?: string) => {
        if (tableName === "profiles") profileSelectColumns.push(columns ?? "");
        return query;
      }),
      update: vi.fn((values: Record<string, unknown>) => {
        updateRequested = true;
        capturedUpdate = values;
        return query;
      }),
      insert: vi.fn((values: Record<string, unknown>) => {
        insertRequested = true;
        capturedInsert = values;
        return query;
      }),
      eq: vi.fn(() => query),
      maybeSingle: vi.fn(async () => {
        if (tableName === "profiles" && updateRequested && profileAfterUpdate) {
          profileForLoad = profileAfterUpdate;
        }
        return {
          data:
            tableName === "profiles"
              ? updateRequested
                ? profileAfterUpdate
                : profileForLoad
              : tableName === "testimonials" && insertRequested
                ? insertedReview
                : null,
          error: null,
        };
      }),
      order: vi.fn(async () => ({ data: [], error: null })),
    };
    return query as never;
  });
}

describe("member profile editing", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    profileAfterUpdate = { ...initialProfile, display_name: "Updated Name" };
    profileForLoad = initialProfile;
    capturedUpdate = null;
    capturedInsert = null;
    profileSelectColumns = [];
    vi.mocked(supabase.rpc).mockResolvedValue({ data: false, error: null });
    configureSupabaseMock();
  });

  afterEach(() => {
    cleanup();
  });

  it("verifies and displays the profile row returned after saving", async () => {
    render(<AccountPage />);
    const input = await screen.findByDisplayValue("Old Name");
    fireEvent.change(input, { target: { value: "  Updated Name  " } });
    fireEvent.click(screen.getByRole("button", { name: "Save profile" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Your profile has been updated.");
    expect(capturedUpdate).toEqual({
      display_name: "Updated Name",
      phone: null,
      newsletter_opt_in: false,
    });
    expect(profileSelectColumns).toEqual(["*", "*"]);
    expect(input).toHaveValue("Updated Name");
    expect(screen.getByText(/Signed in as Updated Name/)).toBeInTheDocument();
  });

  it("loads the saved display name again after a page refresh", async () => {
    const firstView = render(<AccountPage />);
    fireEvent.change(await screen.findByDisplayValue("Old Name"), {
      target: { value: "Updated Name" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save profile" }));
    await screen.findByText(/Signed in as Updated Name/);

    firstView.unmount();
    render(<AccountPage />);

    expect(await screen.findByDisplayValue("Updated Name")).toBeInTheDocument();
    expect(screen.getByText(/Signed in as Updated Name/)).toBeInTheDocument();
  });

  it("restores the database value if the returned display name differs", async () => {
    profileAfterUpdate = { ...initialProfile, display_name: "Database Name" };
    render(<AccountPage />);
    fireEvent.change(await screen.findByDisplayValue("Old Name"), {
      target: { value: "Requested Name" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save profile" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "The database returned a different display name.",
    );
    expect(screen.getByLabelText("Display name")).toHaveValue("Database Name");
    expect(screen.getByText(/Signed in as Database Name/)).toBeInTheDocument();
  });

  it("does not claim success when no profile row was updated", async () => {
    profileAfterUpdate = null;
    render(<AccountPage />);
    fireEvent.change(await screen.findByDisplayValue("Old Name"), {
      target: { value: "Updated Name" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save profile" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "We couldn't confirm that your profile was updated.",
    );
    expect(screen.queryByText("Your profile has been updated.")).not.toBeInTheDocument();
  });

  it("rejects a blank display name instead of saving it", async () => {
    render(<AccountPage />);
    fireEvent.change(await screen.findByDisplayValue("Old Name"), {
      target: { value: "   " },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save profile" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Display name must be between 2 and 100 characters.",
    );
    expect(capturedUpdate).toBeNull();
  });

  it("uses the chosen profile name and confirms the inserted review", async () => {
    render(<AccountPage />);
    fireEvent.change(await screen.findByLabelText("Rating"), {
      target: { value: "5" },
    });
    fireEvent.change(screen.getByLabelText("Your review"), {
      target: { value: insertedReview.story },
    });
    fireEvent.click(
      screen.getByRole("checkbox", {
        name: /I consent to the clinic displaying this review/i,
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Submit for review" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Thank you. Your review is pending approval.",
    );
    expect(capturedInsert).toEqual({
      user_id: "member-id",
      display_name: "Old Name",
      service_name: null,
      story: insertedReview.story,
      rating: 5,
      display_consent: true,
    });
    expect(screen.getByText(insertedReview.story)).toBeInTheDocument();
  });

  it("does not use the account email as a public display-name fallback", async () => {
    profileForLoad = { ...initialProfile, display_name: " " };
    render(<AccountPage />);
    fireEvent.change(await screen.findByLabelText("Rating"), {
      target: { value: "5" },
    });
    fireEvent.change(screen.getByLabelText("Your review"), {
      target: { value: insertedReview.story },
    });
    fireEvent.click(
      screen.getByRole("checkbox", {
        name: /I consent to the clinic displaying this review/i,
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Submit for review" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Add a display name in your profile before submitting a review.",
    );
    expect(capturedInsert).toBeNull();
  });
});
