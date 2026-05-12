import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import {
  ArrowUpTrayIcon,
  BuildingOffice2Icon,
  CheckBadgeIcon,
  DocumentIcon,
  PencilSquareIcon,
  UserCircleIcon,
} from '@heroicons/react/24/outline';

const API_ORIGIN = process.env.REACT_APP_API_ORIGIN || 'http://localhost:5000';

const roleTitles = {
  admin: 'Admin Profile',
  employer: 'Employer Profile',
  jobseeker: 'Job Seeker Profile',
};

function Profile() {
  const [resumeFile, setResumeFile] = useState(null);
  const [portfolioFile, setPortfolioFile] = useState(null);
  const [isUploadingResume, setIsUploadingResume] = useState(false);
  const [isUploadingPortfolio, setIsUploadingPortfolio] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    skills: '',
    educationSummary: '',
    experienceSummary: '',
    companyName: '',
    companyWebsite: '',
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get('/api/users/profile');
        const user = res.data.data;
        setProfileData(user);
        setFormData({
          name: user.name || '',
          email: user.email || '',
          phone: user.profile?.phone || '',
          address: user.profile?.address || '',
          skills: (user.profile?.skills || []).join(', '),
          educationSummary: user.profile?.educationSummary || '',
          experienceSummary: user.profile?.experienceSummary || '',
          companyName: user.profile?.companyName || '',
          companyWebsite: user.profile?.companyWebsite || '',
        });
      } catch (err) {
        toast.error('Failed to load profile');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const getFileUrl = (filePath) => {
    if (!filePath) return '';
    if (/^https?:\/\//i.test(filePath)) return filePath;
    return `${API_ORIGIN}/${String(filePath).replace(/^\/+/, '').replace(/\\/g, '/')}`;
  };

  const handleChange = (event) => {
    setFormData((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleProfileUpdate = async (event) => {
    event.preventDefault();

    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        profile: {
          phone: formData.phone,
          address: formData.address,
          skills: formData.skills
            .split(',')
            .map((skill) => skill.trim())
            .filter(Boolean),
          educationSummary: formData.educationSummary,
          experienceSummary: formData.experienceSummary,
          companyName: formData.companyName,
          companyWebsite: formData.companyWebsite,
        },
      };

      const res = await axios.put('/api/users/profile', payload);
      setProfileData(res.data.user);
      toast.success('Profile updated successfully!');
      setIsEditing(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    }
  };

  const uploadDocument = async (endpoint, fieldName, file, setUploading, successKey) => {
    if (!file) {
      toast.warning('Please select a file');
      return;
    }

    const uploadData = new FormData();
    uploadData.append(fieldName, file);

    setUploading(true);
    try {
      const res = await axios.post(endpoint, uploadData);
      toast.success(res.data.message);

      setProfileData((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          [successKey]: res.data.data[`${successKey}Url`],
        },
      }));

      if (fieldName === 'resume') {
        setResumeFile(null);
      } else {
        setPortfolioFile(null);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="page-shell">
        <div className="content-shell">
          <div className="surface-card-strong loading-pulse p-8">
            <div className="h-5 w-32 rounded-full bg-slate-700" />
            <div className="mt-6 h-12 w-1/2 rounded-full bg-slate-700" />
            <div className="mt-8 h-80 rounded-[28px] bg-slate-700" />
          </div>
        </div>
      </div>
    );
  }

  const role = profileData?.role;
  const skills = profileData?.profile?.skills || [];

  return (
    <div className="page-shell">
      <div className="content-shell space-y-8">
        <section className="surface-card relative overflow-hidden p-6 sm:p-8 lg:p-10">
          <div className="absolute -right-12 top-0 h-52 w-52 rounded-full bg-orange-200/70 blur-3xl" />
          <div className="absolute left-0 top-10 h-40 w-40 rounded-full bg-teal-200/60 blur-3xl" />

          <div className="relative z-10">
            <span className="hero-badge">
              <UserCircleIcon className="h-4 w-4" />
              Profile center
            </span>
            <div className="mt-6 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <h1 className="section-heading">{roleTitles[role] || 'Profile'}</h1>
                <p className="section-copy mt-5 text-base sm:text-lg">
                  Your identity, role-specific details, and supporting documents now live in one clearer workspace.
                </p>
              </div>

              <button onClick={() => setIsEditing((current) => !current)} className="secondary-btn">
                <PencilSquareIcon className="h-5 w-5" />
                {isEditing ? 'Cancel editing' : 'Edit profile'}
              </button>
            </div>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1fr_360px]">
          <div className="surface-card-strong p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <div className="rounded-2xl bg-teal-900/40 p-3 text-teal-300">
                <CheckBadgeIcon className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Profile details</h2>
                <p className="mt-1 text-sm text-slate-400">Keep your account information current so the rest of the workflow stays smooth.</p>
              </div>
            </div>

            {isEditing ? (
              <form onSubmit={handleProfileUpdate} className="mt-6 grid gap-5">
                <div className="grid gap-5 md:grid-cols-2">
                  <div className="field-shell">
                    <label className="field-label" htmlFor="profile-name">
                      Name
                    </label>
                    <input
                      id="profile-name"
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="px-4 py-3"
                      required
                    />
                  </div>

                  <div className="field-shell">
                    <label className="field-label" htmlFor="profile-email">
                      Email
                    </label>
                    <input
                      id="profile-email"
                      type="email"
                      name="email"
                      value={formData.email}
                      readOnly
                      className="bg-slate-800 px-4 py-3"
                      title="Email cannot be changed directly"
                    />
                  </div>

                  <div className="field-shell">
                    <label className="field-label" htmlFor="profile-phone">
                      Phone
                    </label>
                    <input
                      id="profile-phone"
                      type="text"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="px-4 py-3"
                    />
                  </div>

                  <div className="field-shell">
                    <label className="field-label" htmlFor="profile-address">
                      Address
                    </label>
                    <input
                      id="profile-address"
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      className="px-4 py-3"
                    />
                  </div>
                </div>

                {role === 'jobseeker' && (
                  <>
                    <div className="field-shell">
                      <label className="field-label" htmlFor="profile-skills">
                        Skills
                      </label>
                      <textarea
                        id="profile-skills"
                        name="skills"
                        value={formData.skills}
                        onChange={handleChange}
                        rows="3"
                        className="px-4 py-3"
                      />
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                      <div className="field-shell">
                        <label className="field-label" htmlFor="profile-education">
                          Education summary
                        </label>
                        <textarea
                          id="profile-education"
                          name="educationSummary"
                          value={formData.educationSummary}
                          onChange={handleChange}
                          rows="5"
                          className="px-4 py-3"
                        />
                      </div>

                      <div className="field-shell">
                        <label className="field-label" htmlFor="profile-experience">
                          Experience summary
                        </label>
                        <textarea
                          id="profile-experience"
                          name="experienceSummary"
                          value={formData.experienceSummary}
                          onChange={handleChange}
                          rows="5"
                          className="px-4 py-3"
                        />
                      </div>
                    </div>
                  </>
                )}

                {role === 'employer' && (
                  <div className="grid gap-5 md:grid-cols-2">
                    <div className="field-shell">
                      <label className="field-label" htmlFor="profile-company-name">
                        Company name
                      </label>
                      <input
                        id="profile-company-name"
                        type="text"
                        name="companyName"
                        value={formData.companyName}
                        onChange={handleChange}
                        className="px-4 py-3"
                      />
                    </div>

                    <div className="field-shell">
                      <label className="field-label" htmlFor="profile-company-website">
                        Company website
                      </label>
                      <input
                        id="profile-company-website"
                        type="text"
                        name="companyWebsite"
                        value={formData.companyWebsite}
                        onChange={handleChange}
                        className="px-4 py-3"
                      />
                    </div>
                  </div>
                )}

                <button type="submit" className="primary-btn w-full sm:w-auto">
                  Save changes
                </button>
              </form>
            ) : (
              <div className="mt-6 grid gap-5">
                <div className="grid gap-5 md:grid-cols-2">
                  <div className="rounded-[24px] bg-slate-900/60 p-5">
                    <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Name</div>
                    <div className="mt-3 text-lg font-semibold text-slate-100">{profileData?.name}</div>
                  </div>
                  <div className="rounded-[24px] bg-slate-900/60 p-5">
                    <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Email</div>
                    <div className="mt-3 text-lg font-semibold text-slate-100">{profileData?.email}</div>
                  </div>
                  <div className="rounded-[24px] bg-slate-900/60 p-5">
                    <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Phone</div>
                    <div className="mt-3 text-lg font-semibold text-slate-100">{profileData?.profile?.phone || 'N/A'}</div>
                  </div>
                  <div className="rounded-[24px] bg-slate-900/60 p-5">
                    <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Address</div>
                    <div className="mt-3 text-lg font-semibold text-slate-100">{profileData?.profile?.address || 'N/A'}</div>
                  </div>
                </div>

                <div className="rounded-[24px] bg-slate-900/60 p-5">
                  <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Role</div>
                  <div className="mt-3 text-lg font-semibold capitalize text-slate-100">{role}</div>
                </div>

                {role === 'jobseeker' && (
                  <>
                    <div className="rounded-[24px] bg-slate-900/60 p-5">
                      <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Skills</div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {skills.length > 0 ? skills.map((skill) => <span key={skill} className="chip">{skill}</span>) : <span className="chip">No skills added</span>}
                      </div>
                    </div>

                    <div className="grid gap-5 md:grid-cols-2">
                      <div className="rounded-[24px] bg-slate-900/60 p-5">
                        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Education</div>
                        <p className="mt-3 text-sm leading-7 text-slate-300">{profileData?.profile?.educationSummary || 'N/A'}</p>
                      </div>
                      <div className="rounded-[24px] bg-slate-900/60 p-5">
                        <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Experience</div>
                        <p className="mt-3 text-sm leading-7 text-slate-300">{profileData?.profile?.experienceSummary || 'N/A'}</p>
                      </div>
                    </div>
                  </>
                )}

                {role === 'employer' && (
                  <div className="grid gap-5 md:grid-cols-2">
                    <div className="rounded-[24px] bg-slate-900/60 p-5">
                      <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Company</div>
                      <div className="mt-3 text-lg font-semibold text-slate-100">{profileData?.profile?.companyName || 'N/A'}</div>
                    </div>
                    <div className="rounded-[24px] bg-slate-900/60 p-5">
                      <div className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">Website</div>
                      <div className="mt-3 text-lg font-semibold text-slate-100">{profileData?.profile?.companyWebsite || 'N/A'}</div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <aside className="space-y-6">
            {role === 'jobseeker' && (
              <>
                <div className="surface-card-strong p-6">
                  <div className="rounded-2xl bg-orange-900/40 p-3 text-orange-300 w-fit">
                    <DocumentIcon className="h-6 w-6" />
                  </div>
                  <h2 className="mt-5 text-2xl font-bold text-white">Resume</h2>
                  <p className="mt-3 text-sm leading-7 text-slate-400">
                    Keep one current resume ready so applications move faster.
                  </p>
                  <div className="mt-5 space-y-4">
                    {profileData?.profile?.resume ? (
                      <a href={getFileUrl(profileData.profile.resume)} target="_blank" rel="noreferrer" className="secondary-btn w-full">
                        View current resume
                      </a>
                    ) : (
                      <p className="rounded-[20px] bg-orange-900/40 px-4 py-3 text-sm font-medium text-orange-300">
                        No resume uploaded yet.
                      </p>
                    )}

                    <input type="file" onChange={(e) => setResumeFile(e.target.files[0])} className="px-4 py-3" />
                    <button
                      type="button"
                      onClick={() => uploadDocument('/api/users/upload-resume', 'resume', resumeFile, setIsUploadingResume, 'resume')}
                      disabled={isUploadingResume}
                      className="primary-btn w-full"
                    >
                      <ArrowUpTrayIcon className="h-5 w-5" />
                      {isUploadingResume ? 'Uploading...' : 'Upload resume'}
                    </button>
                  </div>
                </div>

                <div className="surface-card-strong p-6">
                  <div className="rounded-2xl bg-teal-900/40 p-3 text-teal-300 w-fit">
                    <ArrowUpTrayIcon className="h-6 w-6" />
                  </div>
                  <h2 className="mt-5 text-2xl font-bold text-white">Portfolio</h2>
                  <p className="mt-3 text-sm leading-7 text-slate-400">
                    Add a portfolio or work sample link to strengthen your application flow.
                  </p>
                  <div className="mt-5 space-y-4">
                    {profileData?.profile?.portfolio ? (
                      <a href={getFileUrl(profileData.profile.portfolio)} target="_blank" rel="noreferrer" className="secondary-btn w-full">
                        View current portfolio
                      </a>
                    ) : (
                      <p className="rounded-[20px] bg-teal-900/40 px-4 py-3 text-sm font-medium text-teal-300">
                        No portfolio uploaded yet.
                      </p>
                    )}

                    <input type="file" onChange={(e) => setPortfolioFile(e.target.files[0])} className="px-4 py-3" />
                    <button
                      type="button"
                      onClick={() => uploadDocument('/api/users/upload-portfolio', 'portfolio', portfolioFile, setIsUploadingPortfolio, 'portfolio')}
                      disabled={isUploadingPortfolio}
                      className="primary-btn w-full"
                    >
                      <ArrowUpTrayIcon className="h-5 w-5" />
                      {isUploadingPortfolio ? 'Uploading...' : 'Upload portfolio'}
                    </button>
                  </div>
                </div>
              </>
            )}

            {role === 'employer' && (
              <div className="surface-card-strong p-6">
                <div className="rounded-2xl bg-orange-900/40 p-3 text-orange-300 w-fit">
                  <BuildingOffice2Icon className="h-6 w-6" />
                </div>
                <h2 className="mt-5 text-2xl font-bold text-white">Employer note</h2>
                <p className="mt-3 text-sm leading-7 text-slate-400">
                  Use this profile as the trust layer behind your job posts. Clear company details help listings feel legitimate and improve candidate confidence.
                </p>
              </div>
            )}

            {role === 'admin' && (
              <div className="surface-card-strong p-6">
                <div className="rounded-2xl bg-slate-800 p-3 text-slate-300 w-fit">
                  <CheckBadgeIcon className="h-6 w-6" />
                </div>
                <h2 className="mt-5 text-2xl font-bold text-white">Admin scope</h2>
                <p className="mt-3 text-sm leading-7 text-slate-400">
                  This account can oversee moderation, employer verification, job monitoring, and reporting across the platform.
                </p>
              </div>
            )}
          </aside>
        </section>
      </div>
    </div>
  );
}

export default Profile;
