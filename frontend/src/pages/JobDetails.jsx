import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapPin, Briefcase, DollarSign, Clock, Building2, CheckCircle, Upload } from 'lucide-react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const JobDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [resumeFile, setResumeFile] = useState(null);
  const [coverLetter, setCoverLetter] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [alreadyApplied, setAlreadyApplied] = useState(false);

  useEffect(() => {
    const fetchJobAndStatus = async () => {
      try {
        const { data } = await API.get(`/jobs/${id}`);
        setJob(data);

        if (user?.role === 'seeker') {
          const appsRes = await API.get('/applications/my-applications');
          const applied = appsRes.data.some((app) => app.job?._id === id);
          setAlreadyApplied(applied);
        }
      } catch (error) {
        console.error('Error fetching job details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchJobAndStatus();
  }, [id, user]);

  const handleApply = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!resumeFile && !user?.resumeUrl) {
      setMessage({ type: 'error', text: 'Please select a PDF/DOC/DOCX resume file to upload.' });
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      if (resumeFile) {
        formData.append('resume', resumeFile);
      }
      formData.append('coverLetter', coverLetter);

      await API.post(`/applications/apply/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setAlreadyApplied(true);
      setMessage({ type: 'success', text: 'Application submitted successfully!' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to submit application.'
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="container page-section">Loading job details...</div>;
  if (!job) return <div className="container page-section">Job not found.</div>;

  return (
    <div className="container page-section">
      <Link to="/jobs" className="btn-link">
        &larr; Back to all jobs
      </Link>

      <div className="job-details-grid">
        <div className="card job-main-card">
          <div className="job-detail-header">
            <div>
              <h1>{job.title}</h1>
              <div className="job-company-lg">
                <Building2 size={18} />
                <span>{job.company}</span>
              </div>
            </div>
            <span className={`status-pill ${job.status === 'Open' ? 'status-open' : 'status-closed'}`}>
              {job.status}
            </span>
          </div>

          <div className="job-meta-grid">
            <div className="meta-item">
              <MapPin size={16} />
              <span>{job.location} ({job.workMode})</span>
            </div>
            <div className="meta-item">
              <Briefcase size={16} />
              <span>{job.jobType}</span>
            </div>
            <div className="meta-item">
              <Clock size={16} />
              <span>{job.experienceLevel}</span>
            </div>
            <div className="meta-item">
              <DollarSign size={16} />
              <span>
                {job.salaryMin || job.salaryMax
                  ? `$${Number(job.salaryMin).toLocaleString()} - $${Number(job.salaryMax).toLocaleString()}`
                  : 'Competitive Salary'}
              </span>
            </div>
          </div>

          <hr className="divider" />

          <section className="detail-section">
            <h3>Job Description</h3>
            <p className="whitespace-pre">{job.description}</p>
          </section>

          {job.requirements?.length > 0 && (
            <section className="detail-section">
              <h3>Key Requirements</h3>
              <ul className="styled-list">
                {job.requirements.map((req, idx) => (
                  <li key={idx}>{req}</li>
                ))}
              </ul>
            </section>
          )}

          {job.skillsRequired?.length > 0 && (
            <section className="detail-section">
              <h3>Required Skills</h3>
              <div className="skills-row">
                {job.skillsRequired.map((skill, idx) => (
                  <span key={idx} className="skill-pill">
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="card apply-sidebar">
          <h3>Apply for this Role</h3>

          {!user ? (
            <div className="stack-sm">
              <p className="subtitle">Sign in as a Job Seeker to upload your resume and apply.</p>
              <button onClick={() => navigate('/login')} className="btn btn-primary btn-block">
                Log In to Apply
              </button>
            </div>
          ) : user.role === 'recruiter' ? (
            <p className="subtitle">
              You are logged in as a Recruiter. Switch to a Job Seeker account to submit applications.
            </p>
          ) : alreadyApplied ? (
            <div className="applied-box">
              <CheckCircle size={32} />
              <h4>Application Submitted</h4>
              <p>You have already applied for this role. Track progress in your dashboard.</p>
              <Link to="/seeker/applications" className="btn btn-outline btn-block">
                Track My Applications
              </Link>
            </div>
          ) : job.status !== 'Open' ? (
            <div className="alert alert-error">This job opening is currently closed.</div>
          ) : (
            <form onSubmit={handleApply} className="form-stack">
              {message.text && (
                <div className={`alert ${message.type === 'error' ? 'alert-error' : 'alert-success'}`}>
                  {message.text}
                </div>
              )}

              <div className="form-group">
                <label>
                  <Upload size={15} /> Upload Resume (PDF, DOC, DOCX)
                </label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setResumeFile(e.target.files[0])}
                />
                {user.resumeUrl && !resumeFile && (
                  <small className="helper-text">
                    Saved profile resume will be used unless you upload a new file.
                  </small>
                )}
              </div>

              <div className="form-group">
                <label>Cover Letter / Note to Recruiter</label>
                <textarea
                  rows={5}
                  placeholder="Briefly highlight why you are a great fit for this position..."
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
                {submitting ? 'Submitting Application...' : 'Submit Application'}
              </button>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
};

export default JobDetails;
