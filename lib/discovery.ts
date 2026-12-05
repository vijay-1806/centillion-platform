import { z } from "zod";
import { labels as l } from "./content";

export const industries: readonly string[] = [...l.tabs, l.other];
export const environments = [
  "SAP S/4HANA",
  "Pharma / GxP",
  "BFSI Core",
  "Existing Palantir Foundry",
] as const;

export const schema = z.object({
  name: z.string().trim().min(1, l.errors[0]).max(120),
  email: z.string().trim().email(l.errors[1]).max(254),
  company: z.string().trim().min(1, l.errors[2]).max(160),
  industry: z.string().refine((v) => industries.includes(v), l.errors[3]),
  environment: z.enum(environments).optional(),
  decision: z.string().trim().min(10, l.errors[4]).max(4000),
  website: z.string().max(0).optional(),
});

export type RequestData = z.infer<typeof schema>;
