import React, { useState, useRef } from "react";

/* --- Icons --- */
const UserIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
  </svg>
);
const LockIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);
const CameraIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
    <circle cx="12" cy="13" r="4" />
  </svg>
);
const TrashIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <polyline points="3 6 5 6 21 6"></polyline>
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
  </svg>
);

export default function SettingsView({ token, currentUser, updateUserContext, showToast }) {
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' or 'security'

  // --- Profile State ---
  const [email, setEmail] = useState(currentUser?.email || '');
  const [role, setRole] = useState(currentUser?.role || 'Dispatcher');
  const [profileFile, setProfileFile] = useState(null);
  const [previewImage, setPreviewImage] = useState(currentUser?.profileImage ? (currentUser.profileImage.startsWith('http') || currentUser.profileImage.startsWith('data:') ? currentUser.profileImage : `${currentUser.profileImage}`) : null);
  const [deleteImage, setDeleteImage] = useState(false);
  const [isProfileLoading, setIsProfileLoading] = useState(false);
  const fileInputRef = useRef(null);

  // --- Security State ---
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSecurityLoading, setIsSecurityLoading] = useState(false);

  // Helper for generating initials
  const getInitials = (name = '') => name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);

  // ── Handle File Select ──
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        showToast('Please select a valid image file.', 'danger');
        return;
      }
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        showToast('Image size should be less than 5MB.', 'danger');
        return;
      }
      setProfileFile(file);
      setPreviewImage(URL.createObjectURL(file));
      setDeleteImage(false);
    }
  };

  // ── Handle Profile Update ──
  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    if (!email) return showToast('Email is required.', 'danger');

    setIsProfileLoading(true);
    try {
      const formData = new FormData();
      formData.append('email', email);
      formData.append('role', role);
      if (profileFile) {
        formData.append('profileImage', profileFile);
      }
      if (deleteImage) {
        formData.append('deleteImage', 'true');
      }

      const res = await fetch('/api/auth/profile', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await res.json();
      if (!res.ok) {
        showToast(data.message || 'Error updating profile', 'danger');
        return;
      }

      updateUserContext(data.user, data.token);
      showToast('Profile updated successfully!', 'success');
      setProfileFile(null); // Reset file input state
      setDeleteImage(false);
    } catch (err) {
      showToast('Connection error.', 'danger');
    } finally {
      setIsProfileLoading(false);
    }
  };

  // ── Handle Password Update ──
  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (!oldPassword || !newPassword || !confirmPassword) return showToast('All fields are required.', 'danger');
    if (newPassword.length < 6) return showToast('New password must be at least 6 characters.', 'danger');
    if (newPassword !== confirmPassword) return showToast('New passwords do not match.', 'danger');

    setIsSecurityLoading(true);
    try {
      const res = await fetch('/api/auth/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ oldPassword, newPassword })
      });

      const data = await res.json();
      if (!res.ok) {
        showToast(data.message || 'Error updating password', 'danger');
        return;
      }

      showToast('Password changed successfully!', 'success');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      showToast('Connection error.', 'danger');
    } finally {
      setIsSecurityLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Settings Header */}
      <div>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-1)' }}>Settings</h2>
        <p style={{ fontSize: 13, color: 'var(--text-3)', marginTop: 4 }}>Manage your account preferences and security.</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', borderBottom: '1px solid var(--border)', gap: 30 }}>
        <div
          onClick={() => setActiveTab('profile')}
          style={{
            padding: '12px 0', cursor: 'pointer', fontWeight: 600, fontSize: 13.5,
            color: activeTab === 'profile' ? 'var(--primary)' : 'var(--text-2)',
            borderBottom: activeTab === 'profile' ? '2px solid var(--primary)' : '2px solid transparent',
            display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.2s'
          }}
        >
          <UserIcon style={{ width: 16, height: 16 }} />
          Profile Settings
        </div>
        <div
          onClick={() => setActiveTab('security')}
          style={{
            padding: '12px 0', cursor: 'pointer', fontWeight: 600, fontSize: 13.5,
            color: activeTab === 'security' ? 'var(--primary)' : 'var(--text-2)',
            borderBottom: activeTab === 'security' ? '2px solid var(--primary)' : '2px solid transparent',
            display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.2s'
          }}
        >
          <LockIcon style={{ width: 16, height: 16 }} />
          Security
        </div>
      </div>

      {/* Tab Content */}
      <div className="glass-card" style={{ padding: '30px' }}>
        {activeTab === 'profile' && (
          <form onSubmit={handleProfileUpdate} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Avatar Upload */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <div 
                style={{ 
                  width: 80, height: 80, borderRadius: '50%', backgroundColor: 'var(--bg-card-hover)',
                  border: '1px dashed var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                  overflow: 'hidden', flexShrink: 0, position: 'relative'
                }}
              >
                {previewImage ? (
                  <img src={previewImage} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <span style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-3)' }}>{getInitials(currentUser?.name)}</span>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-1)' }}>Profile Picture</div>
                <div style={{ fontSize: 12, color: 'var(--text-3)' }}>PNG, JPG or GIF. Max size 5MB.</div>
                <input 
                  type="file" 
                  accept="image/*" 
                  ref={fileInputRef} 
                  style={{ display: 'none' }} 
                  onChange={handleFileChange}
                />
                <div style={{ display: 'flex', gap: 10 }}>
                  <button 
                    type="button" 
                    className="btn btn-secondary" 
                    style={{ alignSelf: 'flex-start', padding: '6px 12px', fontSize: 11, display: 'flex', alignItems: 'center', gap: 6 }}
                    onClick={() => fileInputRef.current.click()}
                  >
                    <CameraIcon style={{ width: 14, height: 14 }} />
                    Change Image
                  </button>
                  {previewImage && (
                    <button 
                      type="button" 
                      className="btn btn-secondary" 
                      style={{ alignSelf: 'flex-start', padding: '6px 12px', fontSize: 11, display: 'flex', alignItems: 'center', gap: 6, color: '#ef4444', borderColor: 'transparent' }}
                      onClick={() => {
                        setDeleteImage(true);
                        setPreviewImage(null);
                        setProfileFile(null);
                      }}
                    >
                      <TrashIcon style={{ width: 14, height: 14 }} />
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div style={{ height: 1, backgroundColor: 'var(--border)' }}></div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" className="form-control" value={currentUser?.name || ''} disabled style={{ opacity: 0.6 }} title="Name changes must be requested through HR." />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input type="email" className="form-control" value={email} onChange={e => setEmail(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Preferred Role</label>
                <select className="form-control" value={role} onChange={e => setRole(e.target.value)}>
                  <option value="Fleet Manager">Fleet Manager</option>
                  <option value="Dispatcher">Dispatcher</option>
                  <option value="Safety Officer">Safety Officer</option>
                  <option value="Financial Analyst">Financial Analyst</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
              <button type="submit" className="btn btn-primary" disabled={isProfileLoading}>
                {isProfileLoading ? 'Saving...' : 'Save Profile Settings'}
              </button>
            </div>
          </form>
        )}

        {activeTab === 'security' && (
          <form onSubmit={handlePasswordUpdate} style={{ display: 'flex', flexDirection: 'column', gap: 20, maxWidth: 400 }}>
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-1)', marginBottom: 4 }}>Change Password</div>
              <div style={{ fontSize: 12, color: 'var(--text-3)' }}>Ensure your account is using a long, random password to stay secure.</div>
            </div>
            
            <div className="form-group">
              <label>Current Password</label>
              <input type="password" className="form-control" value={oldPassword} onChange={e => setOldPassword(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>New Password</label>
              <input type="password" className="form-control" value={newPassword} onChange={e => setNewPassword(e.target.value)} required minLength={6} />
            </div>
            <div className="form-group">
              <label>Confirm New Password</label>
              <input type="password" className="form-control" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required minLength={6} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-start', marginTop: 10 }}>
              <button type="submit" className="btn btn-primary" disabled={isSecurityLoading} style={{ backgroundColor: '#ef4444', borderColor: '#ef4444' }}>
                {isSecurityLoading ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
