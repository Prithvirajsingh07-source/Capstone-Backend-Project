const Job = require('../models/Job');
const Application = require('../models/Application');

const createJob = async (req, res) => {
  try {
    const {
      title,
      company,
      location,
      workMode,
      jobType,
      experienceLevel,
      salaryMin,
      salaryMax,
      currency,
      description,
      requirements,
      skillsRequired,
      deadline
    } = req.body;

    const job = await Job.create({
      title,
      company: company || req.user.companyName,
      location,
      workMode,
      jobType,
      experienceLevel,
      salaryMin: Number(salaryMin) || 0,
      salaryMax: Number(salaryMax) || 0,
      currency: currency || 'USD',
      description,
      requirements: Array.isArray(requirements)
        ? requirements
        : String(requirements || '')
            .split('\n')
            .map((r) => r.trim())
            .filter(Boolean),
      skillsRequired: Array.isArray(skillsRequired)
        ? skillsRequired
        : String(skillsRequired || '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
      deadline: deadline || null,
      recruiter: req.user._id
    });

    res.status(201).json(job);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const getJobs = async (req, res) => {
  try {
    const {
      keyword,
      location,
      jobType,
      workMode,
      experienceLevel,
      minSalary,
      status,
      page = 1,
      limit = 10
    } = req.query;

    const query = {};

    if (status && status !== 'All') {
      query.status = status;
    } else if (!status) {
      query.status = 'Open';
    }

    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: 'i' } },
        { company: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } },
        { skillsRequired: { $regex: keyword, $options: 'i' } }
      ];
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    if (jobType && jobType !== 'All') {
      query.jobType = jobType;
    }

    if (workMode && workMode !== 'All') {
      query.workMode = workMode;
    }

    if (experienceLevel && experienceLevel !== 'All') {
      query.experienceLevel = experienceLevel;
    }

    if (minSalary) {
      query.salaryMax = { $gte: Number(minSalary) };
    }

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Job.countDocuments(query);
    const jobs = await Job.find(query)
      .populate('recruiter', 'name email companyName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      jobs,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getJobById = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate(
      'recruiter',
      'name email companyName companyWebsite companyDescription'
    );
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getRecruiterJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ recruiter: req.user._id }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this job' });
    }

    const updates = { ...req.body };

    if (updates.requirements && !Array.isArray(updates.requirements)) {
      updates.requirements = String(updates.requirements)
        .split('\n')
        .map((r) => r.trim())
        .filter(Boolean);
    }

    if (updates.skillsRequired && !Array.isArray(updates.skillsRequired)) {
      updates.skillsRequired = String(updates.skillsRequired)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    }

    const updatedJob = await Job.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    res.json(updatedJob);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this job' });
    }

    await Application.deleteMany({ job: job._id });
    await job.deleteOne();

    res.json({ message: 'Job and associated applications deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createJob,
  getJobs,
  getJobById,
  getRecruiterJobs,
  updateJob,
  deleteJob
};
