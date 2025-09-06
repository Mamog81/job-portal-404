const express = require("express");
const JobApplication = require("../models/JobApplication");
const Job = require("../models/Job");
const { protect, isSeeker, isEmployer } = require("../middleware/auth");
const { validateApplication } = require("../middleware/validation");
const upload = require("../middleware/upload");
const { paginate } = require("../utils/pagination");
const router = express.Router();

// Get applications (for job seekers)
router.get("/my-applications", protect, isSeeker, async (req, res) => {
  try {
    const filter = { applicant: req.user._id };
    const applications = await paginate(JobApplication, req.query, filter, [
      {
        path: "job",
        select: "title description employer",
        populate: { path: "employer", select: "username firstName lastName" },
      },
      { path: "applicant", select: "username firstName lastName" },
    ]);
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Get applications for employer's jobs
router.get("/received", protect, isEmployer, async (req, res) => {
  try {
    const employerJobs = await Job.find({ employer: req.user._id }).select(
      "_id"
    );
    const jobIds = employerJobs.map((job) => job._id);

    const filter = { job: { $in: jobIds } };
    const applications = await paginate(JobApplication, req.query, filter, [
      { path: "job", select: "title description" },
      { path: "applicant", select: "username firstName lastName" },
    ]);
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Get single application
router.get("/:id", protect, async (req, res) => {
  try {
    const application = await JobApplication.findById(req.params.id)
      .populate("job", "title description employer")
      .populate("applicant", "username firstName lastName");

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Check if user can view this application
    const canView =
      application.applicant._id.toString() === req.user._id.toString() ||
      application.job.employer.toString() === req.user._id.toString();

    if (!canView) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.json(application);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Create application
router.post(
  "/",
  protect,
  isSeeker,
  upload.single("resume"),
  validateApplication,
  async (req, res) => {
    try {
      const { job, coverLetter } = req.body;

      // Check if job exists and is published
      const jobExists = await Job.findOne({
        _id: job,
        isPublished: true,
        status: "approved",
      });
      if (!jobExists) {
        return res
          .status(404)
          .json({ message: "Job not found or not available" });
      }

      // Check if user already applied
      const existingApplication = await JobApplication.findOne({
        job,
        applicant: req.user._id,
      });
      if (existingApplication) {
        return res
          .status(400)
          .json({ message: "You have already applied to this job" });
      }

      let resumeData = null;
      if (req.file) {
        resumeData = {
          filename: req.file.filename,
          path: req.file.path,
          mimetype: req.file.mimetype,
          size: req.file.size,
        };
      }

      const application = await JobApplication.create({
        job,
        applicant: req.user._id,
        coverLetter,
        resume: resumeData,
      });

      await application.populate([
        { path: "job", select: "title description" },
        { path: "applicant", select: "username firstName lastName" },
      ]);

      res.status(201).json(application);
    } catch (error) {
      if (error.code === 11000) {
        return res
          .status(400)
          .json({ message: "You have already applied to this job" });
      }
      res.status(500).json({ message: "Server error" });
    }
  }
);

// Update application status (for employers)
router.patch("/:id/status", protect, isEmployer, async (req, res) => {
  try {
    const { status } = req.body;

    if (!["pending", "accepted", "rejected"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const application = await JobApplication.findById(req.params.id).populate(
      "job",
      "employer"
    );

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Check if user owns the job
    if (application.job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Access denied" });
    }

    application.status = status;
    await application.save();

    await application.populate([
      { path: "job", select: "title description" },
      { path: "applicant", select: "username firstName lastName" },
    ]);

    res.json(application);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Delete application
router.delete("/:id", protect, async (req, res) => {
  try {
    const application = await JobApplication.findById(req.params.id);

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Only applicant can delete their own application
    if (application.applicant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Access denied" });
    }

    await JobApplication.findByIdAndDelete(req.params.id);
    res.json({ message: "Application deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
