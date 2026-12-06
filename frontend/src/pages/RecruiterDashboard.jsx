import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  Users,
  CheckCircle,
  PlusCircle,
  Edit,
  Trash2,
  FileText,
  ExternalLink
} from 'lucide-react';
import API from '../api/axios';

const PIPELINE_STATUSES = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Rejected',
  'Hired'
];

const RecruiterDashboard = () => {
  const [stats, setStats] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [selectedJobFilter, setSelectedJobFilter] = useState('All');
  const [activeTab, setActiveTab] = useState('applications');
  const [loading, setLoading] = useState(true);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [dashRes, jobsRes] = await Promise.all([
        API.get('/applications/recruiter/dashboard'),
        API.get('/jobs/recruiter/my-jobs')
      ]);
      setStats(dashRes.data.stats);
      setApplications(dashRes.data.recentApplications);
      setJobs(jobsRes.data);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      const { data } = await API.put(`/applications/${applicationId}/status`, {
        status: newStatus
      });
      setApplications((prev) => prev.map((app) => (app._id === applicationId ? data : app)));
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to update status');
    }
  };

  const handleToggleJobStatus = async (job) => {
    const nextStatus = job.status === 'Open' ? 'Closed' : 'Open';
    try {
      const { data } = await API.put(`/jobs/${job._id}`, { status: nextStatus });
      setJobs((prev) => prev.map((j) => (j._id === job._id ? data : j)));
    } catch (error) {
      alert('Failed to update job status');
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Delete this job and all associated applications?')) return;
    try {
      await API.delete(`/jobs/${jobId}`);
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
      setApplications((prev) => prev.filter((a) => a.job?._id !== jobId));
    } catch (error) {
      alert('Failed to delete job');
    }
  };

  const filteredApplications =
    selectedJobFilter === 'All'
      ? applications
      : applications.filter((app) => app.job?._id === selectedJobFilter);

  if (loading) return <div className="container page-section">Loading recruiter dashboard...</div>;

  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <h1>Recruiter Dashboard</h1>
          <p className="subtitle">Manage job openings, review resumes, and update candidate stages</p>
        </div>
        <Link to="/recruiter/post-job" className="btn btn-primary">
          <PlusCircle size={17} /> Post New Job
        </Link>
      </div>

      {stats && (
        <div className="stats-grid">
          <div className="card stat-card">
            <Briefcase size={24} className="stat-icon blue" />
            <div>
              <span className="stat-label">Total Jobs Posted</span>
              <h2 className="stat-value">{stats.totalJobs}</h2>
            </div>
          </div>
          <div className="card stat-card">
            <CheckCircle size={24} className="stat-icon green" />
            <div>
              <span className="stat-label">Active Open Roles</span>
              <h2 className="stat-value">{stats.openJobs}</h2>
            </div>
          </div>
          <div className="card stat-card">
            <Users size={24} className="stat-icon purple" />
            <div>
              <span className="stat-label">Total Applicants</span>
              <h2 className="stat-value">{stats.totalApplications}</h2>
            </div>
          </div>
          <div className="card stat-card">
            <Users size={24} className="stat-icon amber" />
            <div>
              <span className="stat-label">Shortlisted / Interview</span>
              <h2 className="stat-value">
                {(stats.byStatus?.Shortlisted || 0) + (stats.byStatus?.['Interview Scheduled'] || 0)}
              </h2>
            </div>
          </div>
        </div>
      )}

      <div className="tabs-bar">
        <button
          className={`tab-btn ${activeTab === 'applications' ? 'active' : ''}`}
          onClick={() => setActiveTab('applications')}
        >
          Candidate Applications ({applications.length})
        </button>
        <button
          className={`tab-btn ${activeTab === 'jobs' ? 'active' : ''}`}
          onClick={() => setActiveTab('jobs')}
        >
          My Job Postings ({jobs.length})
        </button>
      </div>

      {activeTab === 'applications' ? (
        <div className="card">
          <div className="table-toolbar">
            <h3>Applicant Pipeline</h3>
            <select
              value={selectedJobFilter}
              onChange={(e) => setSelectedJobFilter(e.target.value)}
              className="compact-select"
            >
              <option value="All">All Job Openings</option>
              {jobs.map((j) => (
                <option key={j._id} value={j._id}>
                  {j.title}
                </option>
              ))}
            </select>
          </div>

          {filteredApplications.length === 0 ? (
            <div className="empty-state">No applications found for the selected filter.</div>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Candidate</th>
                    <th>Applied For</th>
                    <th>Skills & Exp</th>
                    <th>Resume</th>
                    <th>Cover Letter</th>
                    <th>Pipeline Stage</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApplications.map((app) => (
                    <tr key={app._id}>
                      <td>
                        <strong>{app.applicant?.name}</strong>
                        <div className="text-muted">{app.applicant?.email}</div>
                      </td>
                      <td>{app.job?.title}</td>
                      <td>
                        <div>{app.applicant?.experienceYears || 0} yrs exp</div>
                        <div className="text-muted">
                          {(app.applicant?.skills || []).slice(0, 3).join(', ')}
                        </div>
                      </td>
                      <td>
                        <a
                          href={app.resumeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-link"
                        >
                          <FileText size={14} /> Resume <ExternalLink size={12} />
                        </a>
                      </td>
                      <td className="cover-cell">
                        {app.coverLetter ? app.coverLetter.slice(0, 80) : '—'}
                      </td>
                      <td>
                        <select
                          value={app.status}
                          onChange={(e) => handleStatusChange(app._id, e.target.value)}
                          className="status-select"
                        >
                          {PIPELINE_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="card table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Location</th>
                <th>Type</th>
                <th>Applicants</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job._id}>
                  <td>
                    <Link to={`/jobs/${job._id}`} className="table-link">
                      {job.title}
                    </Link>
                  </td>
                  <td>{job.location}</td>
                  <td>{job.jobType}</td>
                  <td>{job.applicantsCount}</td>
                  <td>
                    <button
                      onClick={() => handleToggleJobStatus(job)}
                      className={`status-pill ${job.status === 'Open' ? 'status-open' : 'status-closed'}`}
                    >
                      {job.status} (Click to toggle)
                    </button>
                  </td>
                  <td className="actions-cell">
                    <Link to={`/recruiter/edit-job/${job._id}`} className="btn btn-outline btn-sm">
                      <Edit size={14} /> Edit
                    </Link>
                    <button
                      onClick={() => handleDeleteJob(job._id)}
                      className="btn btn-danger btn-sm"
                    >
                      <Trash2 size={14} /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default RecruiterDashboard;
