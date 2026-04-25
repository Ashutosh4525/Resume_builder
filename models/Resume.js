import mongoose from "mongoose";

const experienceSchema = new mongoose.Schema({
  title: {
    type: String,
    trim: true,
  },
  company: { type: String, trim: true },
  start: {
    type: String,
  },
  end: {
    type: String,
  },
  isCurrent: { type: Boolean, default: false },
  description: String,
  points: { type: [String], default: [] },
});

const projectSchema = new mongoose.Schema({
  name: { type: String, trim: true },
  start: String,
  end: String,
  isCurrent: { type: Boolean, default: false },
  description: String,
  points: { type: [String], default: [] },
});

const educationSchema = new mongoose.Schema({
  school: { type: String, trim: true },
  degree: { type: String, trim: true },
  field: { type: String, trim: true },
  start: String,
  end: String,
  isCurrent: { type: Boolean, default: false },
  description: String,
});

const resumeSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      default: "Untitled Resume",
      required: true,
      trim: true,
    },
    templateId: {
      type: String,
      default: "modern-1",
    },
    content: {
      name: String,
      email: {
        type: String,
        lowercase: true,
      },
      phone: String,
      location: String,
      headline: String,
      website: String,
      linkedin: String,
      skills: [String],
      socials: [String],
      experience: {
        type: [experienceSchema],
        default: [],
      },
      projects: {
        type: [projectSchema],
        default: [],
      },
      education: {
        type: [educationSchema],
        default: [],
      },
      sectionOrder: {
        type: [String],
        default: ["summary", "skills", "experience", "projects", "education"],
      },
      summary: String,
    },
    templateConfig: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    keywords: [String],
  },
  { timestamps: true }
);

resumeSchema.index({
  "content.skills": "text",
  keywords: "text",
});

export default mongoose.models.Resume || mongoose.model("Resume", resumeSchema);
