import mongoose from "mongoose";

const ExperienceSchema = new mongoose.Schema({
  studentName: { type: String, required: true, trim: true },
  studentType: { type: String, default: "Current Student" },   // Alumni / Final Year ...
  companyName: { type: String, required: true, trim: true },
  role: { type: String, required: true },
  domain: { type: String, default: "Other" },
  duration: { type: String, default: "" },
  stipend: { type: String, default: "" },
  rating: { type: Number, required: true, min: 1, max: 5 },
  outcome: { type: String, enum: ["Selected", "Completed", "Not selected", "Ongoing"], required: true },
  selectionProcess: { type: String, default: "" },
  interviewQuestions: { type: String, default: "" },
  seniorAdvice: { type: String, default: "" },
  feedback: { type: String, default: "" },                     // older entries only
  helpfulCount: { type: Number, default: 0 },
  verified: { type: Boolean, default: false },                 // set by reviewer
  internshipId: { type: mongoose.Schema.Types.ObjectId, ref: "Internship", default: null }
}, { timestamps: true });

export default mongoose.models.Experience || mongoose.model("Experience", ExperienceSchema)
