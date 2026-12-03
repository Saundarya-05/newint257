import { z } from "zod";
import { DOMAINS, WORK_MODES, DURATIONS, OUTCOMES, STUDENT_TYPES } from "./constants";

// "React, Next.js, Node" (string from the form) -> ["React", "Next.js", "Node"]
const skillsField = z.preprocess(
  (value) => typeof value === "string" ? value.split(",").map((s) => s.trim()).filter(Boolean) : value,
  z.array(z.string().min(1)).min(1, "Add at least one required skill").max(15, "Add at most 15 skills")
);

const choice = (list, message) => z.enum(list, { errorMap: () => ({ message }) });

export const internshipSchema = z.object({
  role: z.string().trim().min(2, "Internship title is required"),
  companyName: z.string().trim().min(2, "Company name is required"),
  companyWebsite: z.union([z.string().trim().url("Enter a valid website URL"), z.literal("")]).optional().default(""),
  contactEmail: z.union([z.string().trim().email("Enter a valid email"), z.literal("")]).optional().default(""),
  domain: choice(DOMAINS, "Choose a domain"),
  workMode: choice(WORK_MODES, "Choose a work mode"),
  duration: choice(DURATIONS, "Choose a duration"),
  stipend: z.string().trim().min(1, "Stipend label is required (e.g. ₹20,000 / month or Unpaid)"),
  monthlyAmount: z.coerce.number({ invalid_type_error: "Enter numbers only" }).min(0, "Cannot be negative").max(1000000, "Amount is too large").optional().default(0),
  location: z.string().trim().min(2, "Location is required"),
  applicationLink: z.string().trim().url("Enter a valid application URL"),
  skills: skillsField,
  description: z.string().trim().min(10, "Description must contain at least 10 characters"),
  registrationFee: z.boolean().optional().default(false)
});

export const experienceSchema = z.object({
  studentName: z.string().trim().min(2, "Name is required"),
  studentType: choice(STUDENT_TYPES, "Choose who you are"),
  companyName: z.string().trim().min(2, "Company name is required"),
  role: z.string().trim().min(2, "Internship title is required"),
  domain: choice(DOMAINS, "Choose a domain"),
  duration: choice(DURATIONS, "Choose a duration"),
  stipend: z.string().trim().optional().default(""),
  rating: z.coerce.number().min(1, "Rating must be 1 to 5").max(5, "Rating must be 1 to 5"),
  outcome: choice(OUTCOMES, "Choose an outcome"),
  selectionProcess: z.string().trim().min(10, "Describe the selection process (at least 10 characters)"),
  interviewQuestions: z.string().trim().min(10, "Write the interview questions (at least 10 characters)"),
  seniorAdvice: z.string().trim().min(10, "Give some advice (at least 10 characters)"),
  internshipId: z.string().optional().nullable()
});
