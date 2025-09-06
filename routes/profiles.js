const express = require('express');
const JobSeekerProfile = require('../models/JobSeekerProfile');
const EmployerProfile = require('../models/EmployerProfile');
const { protect, isSeeker, isEmployer } = require('../middleware/auth');
const upload = require('../middleware/upload');
const router = express.Router();

// Job Seeker Profile Routes
router.get('/jobseeker', protect, isSeeker, async (req, res) => {
  try {
    let profile = await JobSeekerProfile.findOne({ user: req.user._id })
      .populate('user', 'username firstName lastName email');
    
    if (!profile) {
      // Create empty profile if doesn't exist
      profile = await JobSeekerProfile.create({ user: req.user._id });
      await profile.populate('user', 'username firstName lastName email');
    }
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/jobseeker', protect, isSeeker, upload.fields([
  { name: 'resume', maxCount: 1 },
  { name: 'profilePicture', maxCount: 1 }
]), async (req, res) => {
  try {
    let profileData = {};

    if (req.files) {
      if (req.files.resume) {
        const file = req.files.resume[0];
        profileData.resume = {
          filename: file.filename,
          path: file.path,
          mimetype: file.mimetype,
          size: file.size
        };
      }
      
      if (req.files.profilePicture) {
        const file = req.files.profilePicture[0];
        profileData.profilePicture = {
          filename: file.filename,
          path: file.path,
          mimetype: file.mimetype,
          size: file.size
        };
      }
    }

    const profile = await JobSeekerProfile.findOneAndUpdate(
      { user: req.user._id },
      profileData,
      { new: true, upsert: true, runValidators: true }
    ).populate('user', 'username firstName lastName email');

    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/jobseeker', protect, isSeeker, upload.fields([
  { name: 'resume', maxCount: 1 },
  { name: 'profilePicture', maxCount: 1 }
]), async (req, res) => {
  try {
    let updateData = {};

    if (req.files) {
      if (req.files.resume) {
        const file = req.files.resume[0];
        updateData.resume = {
          filename: file.filename,
          path: file.path,
          mimetype: file.mimetype,
          size: file.size
        };
      }
      
      if (req.files.profilePicture) {
        const file = req.files.profilePicture[0];
        updateData.profilePicture = {
          filename: file.filename,
          path: file.path,
          mimetype: file.mimetype,
          size: file.size
        };
      }
    }

    const profile = await JobSeekerProfile.findOneAndUpdate(
      { user: req.user._id },
      updateData,
      { new: true, runValidators: true }
    ).populate('user', 'username firstName lastName email');

    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Employer Profile Routes
router.get('/employer', protect, isEmployer, async (req, res) => {
  try {
    let profile = await EmployerProfile.findOne({ user: req.user._id })
      .populate('user', 'username firstName lastName email');
    
    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }
    
    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/employer', protect, isEmployer, upload.single('companyLogo'), async (req, res) => {
  try {
    const { companyName } = req.body;

    if (!companyName) {
      return res.status(400).json({ message: 'Company name is required' });
    }

    let profileData = {
      user: req.user._id,
      companyName
    };

    if (req.file) {
      profileData.companyLogo = {
        filename: req.file.filename,
        path: req.file.path,
        mimetype: req.file.mimetype,
        size: req.file.size
      };
    }

    const profile = await EmployerProfile.create(profileData);
    await profile.populate('user', 'username firstName lastName email');

    res.status(201).json(profile);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'Profile already exists' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/employer', protect, isEmployer, upload.single('companyLogo'), async (req, res) => {
  try {
    const { companyName } = req.body;
    let updateData = {};

    if (companyName) {
      updateData.companyName = companyName;
    }

    if (req.file) {
      updateData.companyLogo = {
        filename: req.file.filename,
        path: req.file.path,
        mimetype: req.file.mimetype,
        size: req.file.size
      };
    }

    const profile = await EmployerProfile.findOneAndUpdate(
      { user: req.user._id },
      updateData,
      { new: true, runValidators: true }
    ).populate('user', 'username firstName lastName email');

    if (!profile) {
      return res.status(404).json({ message: 'Profile not found' });
    }

    res.json(profile);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;