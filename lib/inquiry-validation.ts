import { z } from "zod";

export const inquirySchema = z.object({
  contact_name: z.string().trim().min(2).max(100),
  organization_name: z.string().trim().min(2).max(160),
  designation: z.string().trim().max(100).optional().default(""),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().min(7).max(30),
  property_type: z.string().trim().min(2).max(80),
  property_location: z.string().trim().min(2).max(200),
  service_type: z.string().trim().min(2).max(100),
  contract_type: z.string().trim().max(80).optional().default(""),
  property_size: z.string().trim().max(80).optional().default(""),
  maintenance_frequency: z.string().trim().max(80).optional().default(""),
  problem_description: z.string().trim().min(10).max(3000),
  preferred_inspection_date: z.union([z.literal(""), z.iso.date()]).optional().default(""),
  website: z.string().max(0).optional().default(""),
});
