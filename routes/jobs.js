const express = require('express');
const Job = require('../models/Job');
const { protect, isEmployer, isOwnerOrAdmin } = require('../middleware/auth');
const { validateJob } = require('../middleware/validation');
const { paginate } = require('../utils/pagination');
const router = express.Router();

// Get all jobs (with pagination and filtering)
router.get('/', async (req, res) => {
  try {
    const filter = { isPublished: true, status: 'approved' };
    const jobs = await paginate(Job, req.query, filter, { path: 'employer', select: 'username firstName lastName' });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get jobs for employer (my jobs)
router.get('/my-jobs', protect, isEmployer, async (req, res) => {
  try {
    const filter = { employer: req.user._id };
    const jobs = await paginate(Job, req.query, filter, { path: 'employer', select: 'username firstName lastName' });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single job
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('employer', 'username firstName lastName');
    
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }



    res.json(job);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create job
router.post('/', protect, isEmployer, validateJob, async (req, res) => {
  try {
    const job = await Job.create({
      ...req.body,
      employer: req.user._id
    });

    await job.populate('employer', 'username firstName lastName');
    res.status(201).json(job);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update job
router.put('/:id', protect, isEmployer, isOwnerOrAdmin(Job), validateJob, async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { ...req.body, employer: req.user._id },
      { new: true, runValidators: true }
    ).populate('employer', 'username firstName lastName');

    res.json(job);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete job
router.delete('/:id', protect, isEmployer, isOwnerOrAdmin(Job), async (req, res) => {
  try {
    await Job.findByIdAndDelete(req.params.id);
    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
