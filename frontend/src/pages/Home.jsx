import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, Briefcase, Users, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword) params.set('keyword', keyword);
    if (location) params.set('location', location);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div className="home-page">
      <section className="hero">
        <div className="container hero-content">
          <span className="hero-badge">Modern Recruitment Platform</span>
          <h1>Find Your Next Career Opportunity or Ideal Candidate</h1>
          <p>
            Connect directly with top employers, upload your resume in seconds, and track every step
            of your hiring journey in one unified workspace.
          </p>

          <form onSubmit={handleSearch} className="hero-search-bar">
            <div className="search-input-group">
              <Search size={18} />
              <input
                type="text"
                placeholder="Job title, keyword, or skill (e.g. React, Node.js)"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>
            <div className="search-input-group">
              <MapPin size={18} />
              <input
                type="text"
                placeholder="City, state, or Remote"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Search Jobs
            </button>
          </form>

          <div className="hero-cta-row">
            {!user ? (
              <>
                <Link to="/register?role=seeker" className="btn btn-outline">
                  Join as Job Seeker
                </Link>
                <Link to="/register?role=recruiter" className="btn btn-outline">
                  Hire Talent as Recruiter
                </Link>
              </>
            ) : (
              <Link
                to={user.role === 'recruiter' ? '/recruiter/dashboard' : '/jobs'}
                className="btn btn-outline"
              >
                Go to {user.role === 'recruiter' ? 'Recruiter Dashboard' : 'Job Listings'}
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="container features-section">
        <div className="grid-3">
          <div className="card feature-card">
            <Briefcase size={28} className="feature-icon" />
            <h3>Curated Job Listings</h3>
            <p>
              Filter openings by role type, work mode, experience level, and compensation range to
              find the exact match.
            </p>
          </div>
          <div className="card feature-card">
            <CheckCircle size={28} className="feature-icon" />
            <h3>Real-Time Status Tracking</h3>
            <p>
              Stay informed from submission to offer with live status updates: Under Review,
              Shortlisted, Interview Scheduled, and Hired.
            </p>
          </div>
          <div className="card feature-card">
            <Users size={28} className="feature-icon" />
            <h3>Streamlined Recruiter ATS</h3>
            <p>
              Post openings, review uploaded resumes, leave candidate notes, and advance applicants
              through your hiring pipeline.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
