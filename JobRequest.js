const mongoose = require("mongoose");

const jobRequestSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: String,
    location: String,
    contactName: String,
    contactEmail: String,

    status: {
      type: String,
      enum: ["Open", "In Progress", "Closed"],
      default: "Open",
    },

    // ✅ OWNER FIELD (for JWT + delete protection)
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("JobRequest", jobRequestSchema);