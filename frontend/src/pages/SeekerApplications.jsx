import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, ExternalLink, Trash2 } from 'lucide-react';
import API from '../api/axios';

const STATUS_COLORS = {
  Applied: 'badge-blue',
  'Under Review': 'badge-amber',
  Shortlisted: 'badge-purple',
  'Interview Scheduled': 'badge-indigo',
  Rejected: 'badge-red',
  Hired: 'badge-green'
};

const SeekerApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchApplications = async () => {
    try {
      const { data } = await API.get('/applications/my-applications');
      setApplications(data);
    } catch (error) {
      console.error('Failed to fetch applications:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleWithdraw = async (id) => {
    if (!window.confirm('Are you sure you want to withdraw this application?')) return;
    try {
      await API.delete(`/applications/${id}`);
      setApplications(applications.filter((app) => app._id !== id));
    } catch (error) {
      alert(error.response?.data?.message || 'Could not withdraw application');
    }
  };

  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <h1>My Job Applications</h1>
          <p className="subtitle">Track the real-time hiring status of every role you applied to</p>
        </div>
        <Link to="/jobs" className="btn btn-primary">
          Find More Jobs
        </Link>
      </div>

      {loading ? (
        <div className="card empty-state">Loading your applications...</div>
      ) : applications.length === 0 ? (
        <div className="card empty-state">
          <h3>No applications yet</h3>
          <p>Browse available positions and submit your resume to get started.</p>
          <Link to="/jobs" className="btn btn-primary">
            Browse Jobs
          </Link>
        </div>
      ) : (
        <div className="card table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Job Role</th>
                <th>Company</th>
                <th>Location</th>
                <th>Applied Date</th>
                <th>Resume</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app) => (
                <tr key={app._id}>
                  <td>
                    <Link to={`/jobs/${app.job?._id}`} className="table-link">
                      {app.job?.title || 'Deleted Job'}
                    </Link>
                  </td>
                  <td>{app.job?.company}</td>
                  <td>{app.job?.location}</td>
                  <td>{new Date(app.createdAt).toLocaleDateString()}</td>
                  <td>
                    <a
                      href={app.resumeUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-link"
                    >
                      <FileText size={14} /> View <ExternalLink size={12} />
                    </a>
                  </td>
                  <td>
                    <span className={`status-badge ${STATUS_COLORS[app.status] || 'badge-blue'}`}>
                      {app.status}
                    </span>
                  </td>
                  <td>
                    <button
                      onClick={() => handleWithdraw(app._id)}
                      className="btn btn-danger btn-sm"
                      title="Withdraw Application"
                    >
                      <Trash2 size={14} /> Withdraw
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

export default SeekerApplications;
