import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const JobForm = () => {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    title: '',
    company: user?.companyName || '',
    location: '',
    workMode: 'On-site',
    jobType: 'Full-time',
    experienceLevel: 'Entry Level',
    salaryMin: '',
    salaryMax: '',
    description: '',
    requirements: '',
    skillsRequired: '',
    status: 'Open'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEditMode) return;
    const fetchJob = async () => {
      try {
        const { data } = await API.get(`/jobs/${id}`);
        setFormData({
          title: data.title,
          company: data.company,
          location: data.location,
          workMode: data.workMode,
          jobType: data.jobType,
          experienceLevel: data.experienceLevel,
          salaryMin: data.salaryMin || '',
          salaryMax: data.salaryMax || '',
          description: data.description,
          requirements: (data.requirements || []).join('\n'),
          skillsRequired: (data.skillsRequired || []).join(', '),
          status: data.status
        });
      } catch (err) {
        setError('Unable to load job details.');
      }
    };
    fetchJob();
  }, [id, isEditMode]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isEditMode) {
        await API.put(`/jobs/${id}`, formData);
      } else {
        await API.post('/jobs', formData);
      }
      navigate('/recruiter/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save job posting.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container page-section">
      <div className="card form-card">
        <h2>{isEditMode ? 'Edit Job Posting' : 'Post a New Job Opening'}</h2>
        <p className="subtitle">Provide clear details to attract qualified candidates</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="grid-2">
            <div className="form-group">
              <label>Job Title *</label>
              <input
                type="text"
                name="title"
                required
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. Senior React Developer"
              />
            </div>

            <div className="form-group">
              <label>Company Name *</label>
              <input
                type="text"
                name="company"
                required
                value={formData.company}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="grid-3">
            <div className="form-group">
              <label>Location *</label>
              <input
                type="text"
                name="location"
                required
                value={formData.location}
                onChange={handleChange}
                placeholder="e.g. New York, NY or Remote"
              />
            </div>

            <div className="form-group">
              <label>Work Mode</label>
              <select name="workMode" value={formData.workMode} onChange={handleChange}>
                <option value="On-site">On-site</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            <div className="form-group">
              <label>Job Type</label>
              <select name="jobType" value={formData.jobType} onChange={handleChange}>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
              </select>
            </div>
          </div>

          <div className="grid-3">
            <div className="form-group">
              <label>Experience Level</label>
              <select
                name="experienceLevel"
                value={formData.experienceLevel}
                onChange={handleChange}
              >
                <option value="Entry Level">Entry Level</option>
                <option value="Mid Level">Mid Level</option>
                <option value="Senior Level">Senior Level</option>
                <option value="Lead">Lead</option>
              </select>
            </div>

            <div className="form-group">
              <label>Minimum Salary ($/yr)</label>
              <input
                type="number"
                name="salaryMin"
                value={formData.salaryMin}
                onChange={handleChange}
                placeholder="60000"
              />
            </div>

            <div className="form-group">
              <label>Maximum Salary ($/yr)</label>
              <input
                type="number"
                name="salaryMax"
                value={formData.salaryMax}
                onChange={handleChange}
                placeholder="95000"
              />
            </div>
          </div>

          <div className="form-group">
            <label>Job Description *</label>
            <textarea
              name="description"
              rows={5}
              required
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the role, responsibilities, and team..."
            />
          </div>

          <div className="form-group">
            <label>Key Requirements (one per line)</label>
            <textarea
              name="requirements"
              rows={4}
              value={formData.requirements}
              onChange={handleChange}
              placeholder="Bachelor's degree in Computer Science or equivalent&#10;2+ years of experience with Node.js and React"
            />
          </div>

          <div className="form-group">
            <label>Required Skills (comma-separated)</label>
            <input
              type="text"
              name="skillsRequired"
              value={formData.skillsRequired}
              onChange={handleChange}
              placeholder="React, Node.js, Express, MongoDB, Git"
            />
          </div>

          <div className="form-actions">
            <button
              type="button"
              onClick={() => navigate('/recruiter/dashboard')}
              className="btn btn-outline"
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : isEditMode ? 'Update Job' : 'Publish Job'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default JobForm;
