import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Eye,
  FileText,
  Plus,
  Settings,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { extractApiError, reportService } from '../services/api.js';
import './DashboardPage.css';

export default function DashboardPage() {
  const { user, updateProfile } = useAuth();
  const [activeTab, setActiveTab] = useState('reports');
  const [reports, setReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(true);
  const [reportsError, setReportsError] = useState('');
  const [deletingId, setDeletingId] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState('');

  // Profile Settings State
  const [profileForm, setProfileForm] = useState({
    name: '',
    dateOfBirth: '',
    timeOfBirth: '',
    birthplace: '',
    timezone: 5.5,
    currentPassword: '',
    newPassword: '',
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    if (user) {
      setProfileForm((prev) => ({
        ...prev,
        name: user.name || '',
        dateOfBirth: user.defaultBirthInfo?.dateOfBirth || '',
        timeOfBirth: user.defaultBirthInfo?.timeOfBirth || '',
        birthplace: user.defaultBirthInfo?.birthplace || '',
        timezone: user.defaultBirthInfo?.timezone ?? 5.5,
      }));
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    async function loadReports() {
      setLoadingReports(true);
      setReportsError('');
      try {
        const data = await reportService.getReports();
        if (active) setReports(data.reports || []);
      } catch (err) {
        if (active) {
          setReportsError(extractApiError(err, 'Unable to load your saved reports.').message);
        }
      } finally {
        if (active) setLoadingReports(false);
      }
    }
    loadReports();
    return () => {
      active = false;
    };
  }, []);

  const handleDelete = async (id) => {
    setDeletingId(id);
    setReportsError('');
    try {
      await reportService.deleteReport(id);
      setReports((prev) => prev.filter((item) => item._id !== id));
      setConfirmDeleteId('');
    } catch (err) {
      setReportsError(extractApiError(err, 'Unable to delete report.').message);
    } finally {
      setDeletingId('');
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileMessage('');
    setProfileError('');

    if (profileForm.name.trim().length < 2) {
      setProfileError('Name must be at least 2 characters.');
      return;
    }

    setProfileSaving(true);
    try {
      await updateProfile({
        name: profileForm.name.trim(),
        defaultBirthInfo: {
          dateOfBirth: profileForm.dateOfBirth,
          timeOfBirth: profileForm.timeOfBirth,
          birthplace: profileForm.birthplace,
          timezone: Number(profileForm.timezone),
        },
        ...(profileForm.newPassword
          ? {
              currentPassword: profileForm.currentPassword,
              newPassword: profileForm.newPassword,
            }
          : {}),
      });
      setProfileForm((prev) => ({ ...prev, currentPassword: '', newPassword: '' }));
      setProfileMessage('Your profile settings have been saved.');
    } catch (err) {
      setProfileError(extractApiError(err, 'Failed to update profile settings.').message);
    } finally {
      setProfileSaving(false);
    }
  };

  return (
    <div className="dashboard-page">
      <div className="container">
        {/* Welcome Header */}
        <header className="glass-panel dashboard-hero animate-fade-up">
          <div>
            <span className="eyebrow">
              <Sparkles size={14} />
              <span>Your Celestia Sanctuary</span>
            </span>
            <h1 className="dashboard-welcome">Welcome back, {user?.name}</h1>
            <p className="dashboard-sub">
              Revisit your personal astrology &amp; business consultation archive or commission a
              fresh reading for a new venture.
            </p>
          </div>
          <Link to="/consultation/new" className="btn btn-primary">
            <Plus size={18} />
            <span>Generate New Reading</span>
          </Link>
        </header>

        {/* Tabs */}
        <div className="dashboard-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'reports'}
            className={`dash-tab-btn ${activeTab === 'reports' ? 'active' : ''}`}
            onClick={() => setActiveTab('reports')}
          >
            <FileText size={16} />
            <span>Previous Reports ({reports.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'profile'}
            className={`dash-tab-btn ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <Settings size={16} />
            <span>Profile Settings</span>
          </button>
        </div>

        {/* REPORTS TAB */}
        {activeTab === 'reports' && (
          <section className="dashboard-reports-section">
            {reportsError && (
              <div className="alert alert-error" style={{ marginBottom: '20px' }}>
                <AlertCircle size={18} />
                <span>{reportsError}</span>
              </div>
            )}

            {loadingReports ? (
              <div className="glass-panel dash-empty-state">
                <p>Loading your consultation archive...</p>
              </div>
            ) : reports.length === 0 ? (
              <div className="glass-panel dash-empty-state">
                <Sparkles size={34} style={{ color: 'var(--gold-400)', marginBottom: '12px' }} />
                <h2>No Consultations Yet</h2>
                <p>
                  Start your first Celestia consultation to receive a personalized six-part written
                  reading on your chart, brand numerology, and business question.
                </p>
                <Link to="/consultation/new" className="btn btn-primary" style={{ marginTop: '18px' }}>
                  <Plus size={17} />
                  <span>Generate Your First Reading</span>
                </Link>
              </div>
            ) : (
              <div className="reports-grid">
                {reports.map((report) => {
                  const createdLabel = new Date(report.createdAt).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  });

                  return (
                    <article key={report._id} className="glass-panel report-summary-card">
                      <div className="report-card-top">
                        <span className="report-date-pill">
                          <Calendar size={13} />
                          <span>{createdLabel}</span>
                        </span>
                        <span className="report-category-tag">
                          {report.businessInfo?.businessCategory}
                        </span>
                      </div>

                      <h3 className="report-card-brand">{report.businessInfo?.brandName}</h3>
                      <p className="report-card-product">
                        Product: <strong>{report.businessInfo?.productName}</strong>
                      </p>

                      <p className="report-card-question">
                        “{report.businessInfo?.mainQuestion}”
                      </p>

                      <div className="report-card-meta">
                        <span>For {report.personalInfo?.ownerName}</span>
                        {report.numerology?.brandNameAnalysis?.rootNumber && (
                          <span>Brand Root #{report.numerology.brandNameAnalysis.rootNumber}</span>
                        )}
                      </div>

                      <div className="report-card-actions">
                        <Link to={`/reports/${report._id}`} className="btn btn-primary btn-sm">
                          <Eye size={15} />
                          <span>View Report</span>
                        </Link>

                        {confirmDeleteId === report._id ? (
                          <div className="confirm-delete-row">
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDelete(report._id)}
                              disabled={deletingId === report._id}
                            >
                              {deletingId === report._id ? 'Deleting...' : 'Confirm'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => setConfirmDeleteId('')}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            onClick={() => setConfirmDeleteId(report._id)}
                            aria-label={`Delete report for ${report.businessInfo?.brandName}`}
                          >
                            <Trash2 size={15} />
                            <span>Delete</span>
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* PROFILE SETTINGS TAB */}
        {activeTab === 'profile' && (
          <section className="glass-panel profile-settings-card">
            <h2>Account &amp; Default Birth Preferences</h2>
            <p className="profile-sub">
              Save your birth particulars so future consultations pre-fill automatically.
            </p>

            {profileError && (
              <div className="alert alert-error" style={{ marginBottom: '18px' }}>
                <AlertCircle size={18} />
                <span>{profileError}</span>
              </div>
            )}

            {profileMessage && (
              <div className="alert alert-success" style={{ marginBottom: '18px' }}>
                <CheckCircle2 size={18} />
                <span>{profileMessage}</span>
              </div>
            )}

            <form className="profile-form" onSubmit={handleProfileSave}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="prof-name">
                    Full Name
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    className="form-input"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="prof-email">
                    Email Address
                  </label>
                  <input
                    id="prof-email"
                    type="email"
                    className="form-input"
                    value={user?.email || ''}
                    disabled
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="prof-dob">
                    Default Date of Birth
                  </label>
                  <input
                    id="prof-dob"
                    type="date"
                    className="form-input"
                    value={profileForm.dateOfBirth}
                    onChange={(e) => setProfileForm((p) => ({ ...p, dateOfBirth: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="prof-tob">
                    Default Time of Birth
                  </label>
                  <input
                    id="prof-tob"
                    type="time"
                    className="form-input"
                    value={profileForm.timeOfBirth}
                    onChange={(e) => setProfileForm((p) => ({ ...p, timeOfBirth: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="prof-place">
                    Default Birthplace
                  </label>
                  <input
                    id="prof-place"
                    type="text"
                    className="form-input"
                    placeholder="e.g., Mumbai, India"
                    value={profileForm.birthplace}
                    onChange={(e) => setProfileForm((p) => ({ ...p, birthplace: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="prof-tz">
                    Default Timezone (UTC Offset)
                  </label>
                  <input
                    id="prof-tz"
                    type="number"
                    step="0.25"
                    className="form-input"
                    value={profileForm.timezone}
                    onChange={(e) => setProfileForm((p) => ({ ...p, timezone: e.target.value }))}
                  />
                </div>
              </div>

              <div className="celestial-divider">
                <Sparkles size={14} />
              </div>

              <h3 style={{ fontSize: '1.3rem', marginBottom: '12px' }}>Change Password (Optional)</h3>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="prof-cur-pw">
                    Current Password
                  </label>
                  <input
                    id="prof-cur-pw"
                    type="password"
                    className="form-input"
                    placeholder="Required only when changing password"
                    value={profileForm.currentPassword}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, currentPassword: e.target.value }))
                    }
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="prof-new-pw">
                    New Password
                  </label>
                  <input
                    id="prof-new-pw"
                    type="password"
                    className="form-input"
                    placeholder="Minimum 8 characters"
                    value={profileForm.newPassword}
                    onChange={(e) => setProfileForm((p) => ({ ...p, newPassword: e.target.value }))}
                  />
                </div>
              </div>

              <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary" disabled={profileSaving}>
                  {profileSaving ? 'Saving Settings...' : 'Save Profile Settings'}
                </button>
              </div>
            </form>
          </section>
        )}
      </div>
    </div>
  );
}
