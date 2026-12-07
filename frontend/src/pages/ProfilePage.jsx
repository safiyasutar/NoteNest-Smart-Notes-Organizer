import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, Lock, LogOut, Save, Sun, Moon, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { profileApi } from '../services/api';
import { formatDate, getInitials } from '../utils/formatters';

export default function ProfilePage() {
  const { user, setUser, logout } = useAuth();
  const { isDark, setSpecificTheme } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [studyMajor, setStudyMajor] = useState(user?.study_major || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatar_url || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      showToast('Please select an image smaller than 1.5 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAvatarUrl(String(reader.result));
    };
    reader.readAsDataURL(file);
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await profileApi.update({
        name,
        email,
        study_major: studyMajor,
        bio,
        avatar_url: avatarUrl
      });
      setUser(res.user);
      showToast('Profile updated!');
    } catch (err) {
      showToast(err.message || 'Failed to update profile', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      showToast('New password must be at least 6 characters.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    setSavingPassword(true);
    try {
      await profileApi.changePassword({ currentPassword, newPassword, confirmPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      showToast('Password updated successfully!');
    } catch (err) {
      showToast(err.message || 'Could not change password', 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
          My Profile
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage your student identity, avatar, password, and theme preferences.
        </p>
      </div>

      {/* Profile Header Card */}
      <div className="glass-card p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
        <div className="relative">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={user?.name}
              className="h-24 w-24 rounded-3xl object-cover ring-4 ring-lavender-200 dark:ring-lavender-800/60"
            />
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gradient-to-br from-lavender-500 to-purple-600 font-display text-2xl font-bold text-white shadow-lg">
              {getInitials(user?.name)}
            </div>
          )}

          <label className="absolute -bottom-2 -right-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-white text-lavender-700 shadow-md ring-1 ring-lavender-200 transition hover:bg-lavender-50 dark:bg-[#231a36] dark:text-lavender-300 dark:ring-lavender-700">
            <Camera className="h-4 w-4" />
            <input type="file" accept="image/*" onChange={handleAvatarUpload} className="hidden" />
          </label>
        </div>

        <div className="text-center sm:text-left flex-1">
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">{user?.name}</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
          <div className="mt-2 flex flex-wrap justify-center sm:justify-start gap-2 text-xs">
            <span className="rounded-full bg-lavender-100 px-3 py-1 font-semibold text-lavender-700 dark:bg-lavender-900/50 dark:text-lavender-300">
              Member since {formatDate(user?.created_at)}
            </span>
            {avatarUrl && (
              <button
                type="button"
                onClick={() => setAvatarUrl('')}
                className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-600 hover:bg-rose-50 hover:text-rose-600 dark:bg-slate-800 dark:text-slate-300"
              >
                Remove Picture
              </button>
            )}
          </div>
        </div>

        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-800/50 dark:bg-rose-950/40 dark:text-rose-300"
        >
          <LogOut className="h-4 w-4" />
          Logout
        </button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Account Details Form */}
        <form onSubmit={handleProfileSave} className="glass-card p-6 space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <UserIcon className="h-5 w-5 text-lavender-600 dark:text-lavender-400" />
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Account Details
            </h3>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Degree / Major
            </label>
            <input
              type="text"
              value={studyMajor}
              onChange={(e) => setStudyMajor(e.target.value)}
              placeholder="e.g., B.Tech Computer Science"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Study Bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Goals for this semester..."
              className="input-field resize-none"
            />
          </div>

          <button type="submit" disabled={savingProfile} className="btn-primary w-full">
            <Save className="h-4 w-4" />
            {savingProfile ? 'Saving...' : 'Save Account Details'}
          </button>
        </form>

        {/* Password & Theme */}
        <div className="space-y-6">
          <form onSubmit={handlePasswordChange} className="glass-card p-6 space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <Lock className="h-5 w-5 text-lavender-600 dark:text-lavender-400" />
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Change Password
              </h3>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Current Password
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                New Password
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="input-field"
                required
              />
            </div>

            <button type="submit" disabled={savingPassword} className="btn-secondary w-full">
              {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </form>

          <div className="glass-card p-6 space-y-3">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Theme Preferences
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSpecificTheme('light')}
                className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition ${
                  !isDark
                    ? 'border-lavender-600 bg-lavender-50 text-lavender-800 ring-2 ring-lavender-500/20'
                    : 'border-lavender-800/40 text-slate-400 hover:bg-lavender-950/40'
                }`}
              >
                <Sun className="h-4 w-4" />
                Light Mode
              </button>
              <button
                type="button"
                onClick={() => setSpecificTheme('dark')}
                className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition ${
                  isDark
                    ? 'border-lavender-500 bg-lavender-900/50 text-lavender-100 ring-2 ring-lavender-500/30'
                    : 'border-lavender-200 text-slate-600 hover:bg-lavender-50'
                }`}
              >
                <Moon className="h-4 w-4" />
                Dark Mode
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
