import { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import BackButton from '../components/BackButton';

function Profile() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [profileError, setProfileError] = useState('');

  const [officeName, setOfficeName] = useState('');
  const [office, setOffice] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [officeError, setOfficeError] = useState('');
  const [logoError, setLogoError] = useState('');

  const backTo =
    user?.role === 'super_admin'? '/super-admin-dashboard': '/dashboard';

  const inputClass =
    'w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500';

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('/profile');

        setName(response.data.name);
        setEmail(response.data.email);
      } catch (err) {
        setProfileError('Failed to load profile');
      }
    };

    fetchProfile();

    if (user?.role === 'office_admin') {
      const fetchOffice = async () => {
        try {
          const response = await api.get('/offices/me');

          setOffice(response.data);
          setOfficeName(response.data.name);
        } catch (err) {
          setOfficeError('Failed to load office');
        }
      };

      fetchOffice();
    }
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    setProfileError('');

    try {
      await api.put('/profile', {
        name,
        email,
        currentPassword,
        newPassword,
      });

      setCurrentPassword('');
      setNewPassword('');

      showToast('Profile updated successfully');
    } catch (err) {
      setProfileError(
        err.response?.data?.message ||
          'Failed to update profile'
      );
    }
  };

  const handleOfficeNameSubmit = async (e) => {
    e.preventDefault();

    setOfficeError('');

    try {
      const response = await api.put('/offices/me', {
        name: officeName,
      });

      setOffice(response.data);

      showToast('Office name updated');
    } catch (err) {
      setOfficeError(
        err.response?.data?.message ||
          'Failed to update office'
      );
    }
  };

  const handleLogoUpload = async (e) => {
    e.preventDefault();

    if (!logoFile) {
      setLogoError('Please choose a logo image first');
      return;
    }

    setLogoError('');

    const formData = new FormData();

    formData.append('logo', logoFile);

    try {
      const response = await api.post(
        '/offices/me/logo',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      setOffice(response.data);
      setLogoFile(null);

      const fileInput =
        document.getElementById('office-logo');

      if (fileInput) {
        fileInput.value = '';
      }

      showToast('Logo updated');
    } catch (err) {
      setLogoError(
        err.response?.data?.message ||
          'Failed to upload logo'
      );
    }
  };

  return (
    <div className="w-full max-w-lg">

      {/* Back Button */}
      <BackButton to={backTo} />

      {/* Header */}
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-800 sm:text-2xl">
          My Profile
        </h2>

        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
          Manage your account and office information
        </p>
      </div>

      {/* Account Details */}
      <form
        onSubmit={handleProfileSubmit}
        className="mb-6 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
      >
        <h4 className="font-semibold text-slate-700">
          Account Details
        </h4>

        {/* Name */}
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-600">
            Full Name
          </label>

          <input
            value={name}
            onChange={(e) =>
              setName(e.target.value)
            }
            required
            className={inputClass}
          />
        </div>

        {/* Email */}
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-600">
            Email
          </label>

          <input
            type="email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            required
            className={inputClass}
          />
        </div>

        {/* Current Password */}
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-600">
            Current Password
          </label>

          <input
            type="password"
            placeholder="Required to change password"
            value={currentPassword}
            onChange={(e) =>
              setCurrentPassword(e.target.value)
            }
            className={inputClass}
          />
        </div>

        {/* New Password */}
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-600">
            New Password
          </label>

          <input
            type="password"
            placeholder="Leave blank to keep current"
            value={newPassword}
            onChange={(e) =>
              setNewPassword(e.target.value)
            }
            className={inputClass}
          />
        </div>

        {/* Error */}
        {profileError && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
            {profileError}
          </p>
        )}

        {/* Save */}
        <button
          type="submit"
          className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          Save Changes
        </button>
      </form>

      {/* Office Admin Section */}
      {user?.role === 'office_admin' && (
        <>

          {/* Office Name */}
          <form
            onSubmit={handleOfficeNameSubmit}
            className="mb-6 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
          >
            <h4 className="font-semibold text-slate-700">
              Office Name
            </h4>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600">
                Office Name
              </label>

              <input
                value={officeName}
                onChange={(e) =>
                  setOfficeName(e.target.value)
                }
                required
                className={inputClass}
              />
            </div>

            {officeError && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                {officeError}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
            >
              Update Office Name
            </button>
          </form>

          {/* Office Logo */}
          <form
            onSubmit={handleLogoUpload}
            className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6"
          >
            <h4 className="font-semibold text-slate-700">
              Office Logo
            </h4>

            {/* Current Logo */}
            {office?.logoKey && (
              <div className="flex justify-center sm:justify-start">
                <img
                  src={`http://localhost:5000/logos/${office.logoKey}`}
                  alt="Office Logo"
                  className="h-auto max-w-[150px] rounded-lg border border-slate-200 object-contain"
                />
              </div>
            )}

            {/* Logo File */}
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-600">
                Choose Logo
              </label>

              <input
                id="office-logo"
                type="file"
                accept=".png,.jpg,.jpeg,.svg"
                onChange={(e) =>
                  setLogoFile(
                    e.target.files?.[0] || null
                  )
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-blue-50 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-blue-700"
              />
            </div>

            {/* Logo Error */}
            {logoError && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                {logoError}
              </p>
            )}

            {/* Upload */}
            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
            >
              Upload Logo
            </button>
          </form>

        </>
      )}

    </div>
  );
}

export default Profile;