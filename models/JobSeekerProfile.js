const mongoose = require('mongoose');

const jobSeekerProfileSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  resume: {
    filename: String,
    path: String,
    mimetype: String,
    size: Number
  },
  profilePicture: {
    filename: String,
    path: String,
    mimetype: String,
    size: Number
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('JobSeekerProfile', jobSeekerProfileSchema);