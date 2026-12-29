import { describe, expect, it } from "vitest";
import { inquirySchema } from "@/lib/inquiry-validation";

const validInquiry = {
  contact_name: "Amina Khan",
  organization_name: "North Plaza Facilities",
  email: "amina@example.com",
  phone: "+92 300 1234567",
  property_type: "Shopping mall",
  property_location: "Central district",
  service_type: "Drainage cleaning & maintenance",
  problem_description: "Please assess the loading-area drain and advise on a recurring cleaning schedule.",
  website: "",
};

describe("public inquiry validation", () => {
  it("accepts a complete inquiry and trims values", () => {
    const parsed = inquirySchema.parse({ ...validInquiry, contact_name: "  Amina Khan  " });
    expect(parsed.contact_name).toBe("Amina Khan");
    expect(parsed.designation).toBe("");
  });

  it("rejects invalid email, short phone, and short problem descriptions", () => {
    expect(inquirySchema.safeParse({ ...validInquiry, email: "not-an-email" }).success).toBe(false);
    expect(inquirySchema.safeParse({ ...validInquiry, phone: "123" }).success).toBe(false);
    expect(inquirySchema.safeParse({ ...validInquiry, problem_description: "Too short" }).success).toBe(false);
  });

  it("rejects honeypot submissions and invalid calendar dates", () => {
    expect(inquirySchema.safeParse({ ...validInquiry, website: "https://spam.test" }).success).toBe(false);
    expect(inquirySchema.safeParse({ ...validInquiry, preferred_inspection_date: "2026-99-40" }).success).toBe(false);
  });
});
