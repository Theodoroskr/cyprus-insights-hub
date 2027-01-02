import { beforeEach, describe, expect, it, vi } from "vitest";
import { giveEmployerAccess } from "@/lib/jobActions";

const mocks = vi.hoisted(() => ({ upsert: vi.fn(), from: vi.fn(), invoke: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  from: mocks.from,
  functions: { invoke: mocks.invoke },
} }));

describe("employer access", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.from.mockReturnValue({ upsert: mocks.upsert });
    mocks.upsert.mockResolvedValue({ error: null });
  });

  it("ignores an existing employer/email pair instead of raising a duplicate-key error", async () => {
    await giveEmployerAccess("employer-1", "person@example.com");
    await giveEmployerAccess("employer-1", "person@example.com");

    expect(mocks.from).toHaveBeenCalledWith("job_employer_users");
    expect(mocks.upsert).toHaveBeenCalledTimes(2);
    expect(mocks.upsert).toHaveBeenCalledWith(
      { employer_id: "employer-1", email: "person@example.com" },
      { onConflict: "employer_id,email", ignoreDuplicates: true },
    );
  });
});
