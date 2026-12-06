import { Link } from 'react-router-dom';
import { MapPin, Clock, DollarSign, Building2, Bookmark } from 'lucide-react';

const JobCard = ({ job, isSaved, onToggleSave, showSave = false }) => {
  const formatSalary = () => {
    if (!job.salaryMin && !job.salaryMax) return 'Competitive Salary';
    return `$${Number(job.salaryMin).toLocaleString()} - $${Number(job.salaryMax).toLocaleString()}`;
  };

  return (
    <div className="card job-card">
      <div className="job-card-header">
        <div>
          <Link to={`/jobs/${job._id}`} className="job-title">
            {job.title}
          </Link>
          <div className="job-company">
            <Building2 size={15} />
            <span>{job.company}</span>
          </div>
        </div>
        <div className="job-card-badges">
          <span className="tag tag-blue">{job.jobType}</span>
          <span className="tag tag-gray">{job.workMode}</span>
          {showSave && (
            <button
              type="button"
              onClick={() => onToggleSave(job._id)}
              className={`icon-btn ${isSaved ? 'saved' : ''}`}
              title={isSaved ? 'Remove from saved' : 'Save job'}
            >
              <Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} />
            </button>
          )}
        </div>
      </div>

      <div className="job-meta">
        <span>
          <MapPin size={14} /> {job.location}
        </span>
        <span>
          <DollarSign size={14} /> {formatSalary()}
        </span>
        <span>
          <Clock size={14} /> {job.experienceLevel}
        </span>
      </div>

      <p className="job-excerpt">{job.description.slice(0, 145)}...</p>

      <div className="job-card-footer">
        <div className="skills-row">
          {(job.skillsRequired || []).slice(0, 4).map((skill, idx) => (
            <span key={idx} className="skill-pill">
              {skill}
            </span>
          ))}
        </div>
        <Link to={`/jobs/${job._id}`} className="btn btn-primary btn-sm">
          View Details
        </Link>
      </div>
    </div>
  );
};

export default JobCard;
