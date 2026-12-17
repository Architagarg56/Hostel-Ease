import { describe, expect, it } from "vitest";

describe("HostelEase test environment", () => {
  it("supports browser storage used by the demo", () => {
    localStorage.setItem("hostelEase-test", "ready");
    expect(localStorage.getItem("hostelEase-test")).toBe("ready");
  });
});
