const express = require("express");
const router = express.Router();

const JobRequest = require("../models/JobRequest");
const authMiddleware = require("../middleware/authMiddleware");

// ==========================
// GET ALL JOBS + SEARCH
// ==========================
router.get("/jobs", async (req, res) => {
  try {
    const keyword = req.query.search || "";

    const jobs = await JobRequest.find({
      $or: [
        { title: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
      ],
    }).sort({ createdAt: -1 });

    res.json(jobs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================
// GET SINGLE JOB (FIXED)
// ==========================
router.get("/jobs/:id", async (req, res) => {
  try {
    const job = await JobRequest.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.json(job);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================
// CREATE JOB (PROTECTED)
// ==========================
router.post("/jobs", authMiddleware, async (req, res) => {
  try {
    const job = new JobRequest({
      title: req.body.title,
      description: req.body.description,
      category: req.body.category,
      location: req.body.location,
      contactName: req.body.contactName,
      contactEmail: req.body.contactEmail,
      status: "Open",
      userId: req.user.id,
    });

    await job.save();

    res.status(201).json(job);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================
// UPDATE JOB STATUS (FIXED)
// ==========================
router.patch("/jobs/:id", authMiddleware, async (req, res) => {
  try {
    const job = await JobRequest.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    // OWNER CHECK (SAFE FIX)
    if (job.userId.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not allowed" });
    }

    job.status = req.body.status || job.status;

    await job.save();

    res.json(job);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==========================
// DELETE JOB (FIXED)
// ==========================
router.delete("/jobs/:id", authMiddleware, async (req, res) => {
  try {
    const job = await JobRequest.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    if (job.userId.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You can only delete your own job",
      });
    }

    await job.deleteOne();

    res.json({ message: "Job deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;