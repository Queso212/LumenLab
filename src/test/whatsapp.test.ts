import { describe, expect, it } from "vitest";
import { contactPhones, whatsappUrl } from "../lib/whatsapp";

describe("WhatsApp contact destinations", () => {
  it("opens the first provided Mexican number", () => {
    expect(new URL(whatsappUrl(contactPhones[0])).pathname).toBe("/529542420039");
  });
  it("opens the second provided Mexican number", () => {
    expect(new URL(whatsappUrl(contactPhones[1])).pathname).toBe("/522381640461");
  });
  it("includes a nonempty editable message", () => {
    expect(new URL(whatsappUrl(contactPhones[0])).searchParams.get("text")).toContain("Lumen Lab");
  });
});