import mongoose from "mongoose";

const experienceSchema = new mongoose.Schema({
  title: {
    type:String,
    required:true,
    trim: true
  },
  company: { type: String, trim: true },
  start: Date,
  end: Date,
  description: String,
});

const projectSchema = new mongoose.Schema({
  name:  { type: String, trim: true },
  start: Date,
  end: Date,
  description: String,
});

const educationSchema = new mongoose.Schema({
  school: { type: String, trim: true },
  degree: { type: String, trim: true },
  field: { type: String, trim: true },
  start: Date,
  end: Date,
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
      // default: "Untitled Resume",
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
        type:String,
        lowercase:true,
      },
      phone: String,
      location: String,
      headline: String,
      website: String,
      linkedin: String,
      skills: [String],
      socials:[String],
      experience: {
        type:[experienceSchema],
        default:[],
      },
      projects: { type: [projectSchema], default: [] },
      education: { type: [educationSchema], default: [] },
      sectionOrder: { type: [String], default: ["summary", "skills", "experience", "projects", "education"] },

      summary: String,
    },

    templateConfig: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    keywords: [String], // for indexing
  },
  { timestamps: true }
);

// 🔥 TEXT INDEX (important for search)
resumeSchema.index({
  "content.skills": "text",
  keywords: "text",
});

export default mongoose.models.Resume ||
  mongoose.model("Resume", resumeSchema);
