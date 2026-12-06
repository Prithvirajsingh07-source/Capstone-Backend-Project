const Application = require('../models/Application');
const Job = require('../models/Job');

const applyForJob = async (req, res) => {
  try {
    const { jobId } = req.params;
    const { coverLetter } = req.body;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.status !== 'Open') {
      return res.status(400).json({ message: 'This job is no longer accepting applications' });
    }

    const existingApplication = await Application.findOne({
      job: jobId,
      applicant: req.user._id
    });

    if (existingApplication) {
      return res.status(400).json({ message: 'You have already applied for this position' });
    }

    let resumeUrl = req.user.resumeUrl;
    let resumeOriginalName = 'Profile_Resume.pdf';

    if (req.file) {
      resumeUrl = `/uploads/resumes/${req.file.filename}`;
      resumeOriginalName = req.file.originalname;
    }

    if (!resumeUrl) {
      return res.status(400).json({ message: 'Please upload a resume to apply' });
    }

    const application = await Application.create({
      job: job._id,
      applicant: req.user._id,
      recruiter: job.recruiter,
      resumeUrl,
      resumeOriginalName,
      coverLetter: coverLetter || ''
    });

    job.applicantsCount += 1;
    await job.save();

    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({ applicant: req.user._id })
      .populate('job', 'title company location jobType workMode salaryMin salaryMax currency status')
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getJobApplications = async (req, res) => {
  try {
    const { jobId } = req.params;
    const job = await Job.findById(jobId);

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to view applications for this job' });
    }

    const applications = await Application.find({ job: jobId })
      .populate('applicant', 'name email phone location headline skills experienceYears')
      .sort({ createdAt: -1 });

    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getRecruiterDashboardStats = async (req, res) => {
  try {
    const jobs = await Job.find({ recruiter: req.user._id });
    const applications = await Application.find({ recruiter: req.user._id })
      .populate('job', 'title company')
      .populate('applicant', 'name email headline skills experienceYears')
      .sort({ createdAt: -1 });

    const stats = {
      totalJobs: jobs.length,
      openJobs: jobs.filter((j) => j.status === 'Open').length,
      closedJobs: jobs.filter((j) => j.status === 'Closed').length,
      totalApplications: applications.length,
      byStatus: {
        Applied: 0,
        'Under Review': 0,
        Shortlisted: 0,
        'Interview Scheduled': 0,
        Rejected: 0,
        Hired: 0
      }
    };

    applications.forEach((app) => {
      if (stats.byStatus[app.status] !== undefined) {
        stats.byStatus[app.status] += 1;
      }
    });

    res.json({ stats, recentApplications: applications });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateApplicationStatus = async (req, res) => {
  try {
    const { status, recruiterNotes } = req.body;
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    if (application.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this application' });
    }

    if (status) application.status = status;
    if (recruiterNotes !== undefined) application.recruiterNotes = recruiterNotes;

    await application.save();

    const populated = await Application.findById(application._id)
      .populate('job', 'title company')
      .populate('applicant', 'name email phone location headline skills experienceYears');

    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const withdrawApplication = async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    if (application.applicant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to withdraw this application' });
    }

    await Job.findByIdAndUpdate(application.job, { $inc: { applicantsCount: -1 } });
    await application.deleteOne();

    res.json({ message: 'Application withdrawn successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  applyForJob,
  getMyApplications,
  getJobApplications,
  getRecruiterDashboardStats,
  updateApplicationStatus,
  withdrawApplication
};
