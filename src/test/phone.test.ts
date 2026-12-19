import { describe, expect, it } from "vitest";

import { normalizeEgyptianPhone } from "@/lib/phone";

describe("Egyptian student phone numbers", () => {
  it("normalizes an Egyptian mobile number to international format", () => {
    expect(normalizeEgyptianPhone("01012345678")).toBe("+201012345678");
  });

  it("rejects a phone number that is not an Egyptian mobile number", () => {
    expect(normalizeEgyptianPhone("0112345678")).toBeNull();
  });
});