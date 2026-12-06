import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Briefcase, LogOut, User, LayoutDashboard, FileText, PlusCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <Briefcase size={24} />
          <span>HireFlow</span>
        </Link>

        <nav className="nav-links">
          <NavLink to="/jobs" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            Browse Jobs
          </NavLink>

          {user?.role === 'seeker' && (
            <>
              <NavLink
                to="/seeker/applications"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                <FileText size={16} /> My Applications
              </NavLink>
              <NavLink
                to="/profile"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                <User size={16} /> Profile & Resume
              </NavLink>
            </>
          )}

          {user?.role === 'recruiter' && (
            <>
              <NavLink
                to="/recruiter/dashboard"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                <LayoutDashboard size={16} /> Dashboard
              </NavLink>
              <NavLink
                to="/recruiter/post-job"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                <PlusCircle size={16} /> Post a Job
              </NavLink>
              <NavLink
                to="/profile"
                className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
              >
                <User size={16} /> Company Profile
              </NavLink>
            </>
          )}
        </nav>

        <div className="nav-actions">
          {user ? (
            <div className="user-menu">
              <span className="badge-role">{user.role === 'recruiter' ? 'Recruiter' : 'Job Seeker'}</span>
              <span className="user-name">{user.name}</span>
              <button onClick={handleLogout} className="btn btn-outline btn-sm">
                <LogOut size={15} /> Logout
              </button>
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-outline btn-sm">
                Log In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
