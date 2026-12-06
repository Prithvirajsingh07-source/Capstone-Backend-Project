import { useState, useEffect } from 'react';
import { FileText, CheckCircle } from 'lucide-react';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user, updateStoredUser } = useAuth();
  const [profile, setProfile] = useState({
    name: '',
    phone: '',
    location: '',
    headline: '',
    skills: '',
    experienceYears: 0,
    companyName: '',
    companyWebsite: '',
    companyDescription: '',
    resumeUrl: ''
  });
  const [resumeFile, setResumeFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data } = await API.get('/auth/profile');
        setProfile({
          name: data.name || '',
          phone: data.phone || '',
          location: data.location || '',
          headline: data.headline || '',
          skills: (data.skills || []).join(', '),
          experienceYears: data.experienceYears || 0,
          companyName: data.companyName || '',
          companyWebsite: data.companyWebsite || '',
          companyDescription: data.companyDescription || '',
          resumeUrl: data.resumeUrl || ''
        });
      } catch (error) {
        console.error('Failed to load profile:', error);
      }
    };
    loadProfile();
  }, []);

  const handleChange = (e) => {
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg('');

    try {
      const formData = new FormData();
      Object.entries(profile).forEach(([key, val]) => {
        if (key !== 'resumeUrl') formData.append(key, val);
      });
      if (resumeFile) {
        formData.append('resume', resumeFile);
      }

      const { data } = await API.put('/auth/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setProfile((prev) => ({ ...prev, resumeUrl: data.resumeUrl }));
      updateStoredUser({
        name: data.name,
        companyName: data.companyName,
        resumeUrl: data.resumeUrl
      });
      setStatusMsg('Profile updated successfully!');
    } catch (error) {
      setStatusMsg(error.response?.data?.message || 'Error updating profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container page-section">
      <div className="card form-card">
        <h2>{user?.role === 'recruiter' ? 'Company & Recruiter Profile' : 'Candidate Profile & Resume'}</h2>
        <p className="subtitle">Keep your details up to date for better visibility</p>

        {statusMsg && (
          <div className="alert alert-success">
            <CheckCircle size={16} /> {statusMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack">
          <div className="grid-2">
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" name="name" value={profile.name} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input type="text" name="phone" value={profile.phone} onChange={handleChange} />
            </div>
          </div>

          <div className="form-group">
            <label>Location</label>
            <input type="text" name="location" value={profile.location} onChange={handleChange} />
          </div>

          {user?.role === 'seeker' ? (
            <>
              <div className="grid-2">
                <div className="form-group">
                  <label>Professional Headline</label>
                  <input
                    type="text"
                    name="headline"
                    value={profile.headline}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>Years of Experience</label>
                  <input
                    type="number"
                    name="experienceYears"
                    min={0}
                    value={profile.experienceYears}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Skills (comma-separated)</label>
                <input
                  type="text"
                  name="skills"
                  value={profile.skills}
                  onChange={handleChange}
                  placeholder="React, Node.js, MongoDB, Python"
                />
              </div>

              <div className="form-group">
                <label>Default Resume (PDF, DOC, DOCX)</label>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setResumeFile(e.target.files[0])}
                />
                {profile.resumeUrl && (
                  <div className="resume-preview">
                    <FileText size={16} />
                    <a href={profile.resumeUrl} target="_blank" rel="noreferrer">
                      View Current Uploaded Resume
                    </a>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="grid-2">
                <div className="form-group">
                  <label>Company Name</label>
                  <input
                    type="text"
                    name="companyName"
                    value={profile.companyName}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label>Company Website</label>
                  <input
                    type="url"
                    name="companyWebsite"
                    value={profile.companyWebsite}
                    onChange={handleChange}
                    placeholder="https://company.com"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Company Description</label>
                <textarea
                  name="companyDescription"
                  rows={4}
                  value={profile.companyDescription}
                  onChange={handleChange}
                />
              </div>
            </>
          )}

          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving Changes...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;
