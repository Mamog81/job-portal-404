const Queue = require('bull');
const redis = require('redis');
const { sendVerificationEmail, sendPasswordResetEmail } = require('./email');

const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD
};

// Create queues
const emailQueue = new Queue('email processing', { redis: redisConfig });

// Process email jobs
emailQueue.process('verification', async (job) => {
  const { email, verificationLink } = job.data;
  await sendVerificationEmail(email, verificationLink);
});

emailQueue.process('password-reset', async (job) => {
  const { email, resetLink } = job.data;
  await sendPasswordResetEmail(email, resetLink);
});

// Add jobs to queue
const addVerificationEmailJob = (email, verificationLink) => {
  return emailQueue.add('verification', { email, verificationLink });
};

const addPasswordResetEmailJob = (email, resetLink) => {
  return emailQueue.add('password-reset', { email, resetLink });
};

module.exports = {
  addVerificationEmailJob,
  addPasswordResetEmailJob
};