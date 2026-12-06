import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, RotateCcw } from 'lucide-react';
import API from '../api/axios';
import JobCard from '../components/JobCard';
import { useAuth } from '../context/AuthContext';

const Jobs = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const [filters, setFilters] = useState({
    keyword: searchParams.get('keyword') || '',
    location: searchParams.get('location') || '',
    jobType: 'All',
    workMode: 'All',
    experienceLevel: 'All',
    minSalary: ''
  });

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.keyword) params.keyword = filters.keyword;
      if (filters.location) params.location = filters.location;
      if (filters.jobType !== 'All') params.jobType = filters.jobType;
      if (filters.workMode !== 'All') params.workMode = filters.workMode;
      if (filters.experienceLevel !== 'All') params.experienceLevel = filters.experienceLevel;
      if (filters.minSalary) params.minSalary = filters.minSalary;

      const { data } = await API.get('/jobs', { params });
      setJobs(data.jobs);
      setTotal(data.total);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSavedJobs = async () => {
    if (user?.role !== 'seeker') return;
    try {
      const { data } = await API.get('/auth/profile');
      setSavedIds((data.savedJobs || []).map((j) => (typeof j === 'string' ? j : j._id)));
    } catch (error) {
      console.error('Error loading saved jobs:', error);
    }
  };

  useEffect(() => {
    fetchJobs();
    fetchSavedJobs();
  }, []);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    setSearchParams({
      ...(filters.keyword ? { keyword: filters.keyword } : {}),
      ...(filters.location ? { location: filters.location } : {})
    });
    fetchJobs();
  };

  const handleReset = () => {
    const cleared = {
      keyword: '',
      location: '',
      jobType: 'All',
      workMode: 'All',
      experienceLevel: 'All',
      minSalary: ''
    };
    setFilters(cleared);
    setSearchParams({});
    setTimeout(() => {
      API.get('/jobs').then(({ data }) => {
        setJobs(data.jobs);
        setTotal(data.total);
      });
    }, 0);
  };

  const handleToggleSave = async (jobId) => {
    try {
      const { data } = await API.post(`/auth/save-job/${jobId}`);
      setSavedIds(data.savedJobs);
    } catch (error) {
      console.error('Failed to toggle saved job:', error);
    }
  };

  return (
    <div className="container page-section">
      <div className="page-header">
        <div>
          <h1>Explore Open Positions</h1>
          <p className="subtitle">Showing {total} active job opportunities</p>
        </div>
      </div>

      <div className="jobs-layout">
        <aside className="card filter-sidebar">
          <div className="filter-header">
            <h3>
              <Filter size={18} /> Filter Jobs
            </h3>
            <button type="button" onClick={handleReset} className="btn-link">
              <RotateCcw size={14} /> Reset
            </button>
          </div>

          <form onSubmit={handleFilterSubmit} className="form-stack">
            <div className="form-group">
              <label>Keyword / Skill</label>
              <input
                type="text"
                placeholder="Title, company, skill..."
                value={filters.keyword}
                onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Location</label>
              <input
                type="text"
                placeholder="City or Remote"
                value={filters.location}
                onChange={(e) => setFilters({ ...filters, location: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Job Type</label>
              <select
                value={filters.jobType}
                onChange={(e) => setFilters({ ...filters, jobType: e.target.value })}
              >
                <option value="All">All Types</option>
                <option value="Full-time">Full-time</option>
                <option value="Part-time">Part-time</option>
                <option value="Contract">Contract</option>
                <option value="Internship">Internship</option>
              </select>
            </div>

            <div className="form-group">
              <label>Work Mode</label>
              <select
                value={filters.workMode}
                onChange={(e) => setFilters({ ...filters, workMode: e.target.value })}
              >
                <option value="All">All Modes</option>
                <option value="On-site">On-site</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>
            </div>

            <div className="form-group">
              <label>Experience Level</label>
              <select
                value={filters.experienceLevel}
                onChange={(e) => setFilters({ ...filters, experienceLevel: e.target.value })}
              >
                <option value="All">All Levels</option>
                <option value="Entry Level">Entry Level</option>
                <option value="Mid Level">Mid Level</option>
                <option value="Senior Level">Senior Level</option>
                <option value="Lead">Lead</option>
              </select>
            </div>

            <div className="form-group">
              <label>Minimum Salary ($)</label>
              <input
                type="number"
                placeholder="e.g. 80000"
                value={filters.minSalary}
                onChange={(e) => setFilters({ ...filters, minSalary: e.target.value })}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-block">
              <Search size={16} /> Apply Filters
            </button>
          </form>
        </aside>

        <main className="jobs-list">
          {loading ? (
            <div className="card empty-state">Loading opportunities...</div>
          ) : jobs.length === 0 ? (
            <div className="card empty-state">
              <h3>No matching jobs found</h3>
              <p>Try adjusting your search keywords or resetting filters.</p>
            </div>
          ) : (
            jobs.map((job) => (
              <JobCard
                key={job._id}
                job={job}
                showSave={user?.role === 'seeker'}
                isSaved={savedIds.includes(job._id)}
                onToggleSave={handleToggleSave}
              />
            ))
          )}
        </main>
      </div>
    </div>
  );
};

export default Jobs;
