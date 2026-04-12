import mongoose from "mongoose";

const experienceSchema = new mongoose.Schema({
  title: {
    type:String,
    required:true,
},
  company: String,
  description: String,
});

const projectSchema = new mongoose.Schema({
  name: String,
  description: String,
});

const resumeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      default: "Untitled Resume",
    },

    templateId: {
      type: String,
      default: "modern-1",
    },

    content: {
      name: String,
      email: String,
      phone: String,
      skills: [String],

      experience: [experienceSchema],
      projects: [projectSchema],

      summary: String,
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