import React, { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  ArrowUpTrayIcon,
  DocumentTextIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../context/AuthContext';

const API_ORIGIN = process.env.REACT_APP_API_ORIGIN || 'http://localhost:5000';

function ApplyJob() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { updateProfile } = useAuth();
  const hasFetchedRef = useRef(false);

  const [resume, setResume] = useState(null);
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    skills: '',
    educationSummary: '',
    experienceSummary: '',
    portfolio: '',
    coverLetter: '',
  });

  useEffect(() => {
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;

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
          portfolio: user.profile?.portfolio || '',
          coverLetter: '',
        });
      } catch (error) {
        toast.error(error.response?.data?.message || 'Failed to load profile details');
      } finally {
        setLoadingProfile(false);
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
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleApply = async (event) => {
    event.preventDefault();

    const hasResumeOnProfile = Boolean(profileData?.profile?.resume);
    if (!resume && !hasResumeOnProfile) {
      toast.error('Please upload a resume or save one in your profile first');
      return;
    }

    try {
      setLoading(true);

      const profilePayload = {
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
          portfolio: formData.portfolio,
        },
      };

      const profileResponse = await updateProfile(profilePayload);
      const updatedUser = profileResponse.user;
      setProfileData(updatedUser);

      if (resume) {
        const uploadData = new FormData();
        uploadData.append('resume', resume);
        const uploadResponse = await axios.post('/api/users/upload-resume', uploadData);
        setProfileData((current) => ({
          ...current,
          profile: {
            ...current.profile,
            resume: uploadResponse.data.data.resumeUrl,
          },
        }));
      }

      const applicationData = new FormData();
      applicationData.append('coverLetter', formData.coverLetter);

      await axios.post(`/api/applications/${id}`, applicationData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      toast.success('Applied Successfully!');
      navigate('/jobseeker/applications');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Apply failed');
    } finally {
      setLoading(false);
    }
  };

  if (loadingProfile) {
    return (
      <div className="page-shell">
        <div className="content-shell">
          <div className="surface-card-strong loading-pulse p-8">
            <div className="h-5 w-28 rounded-full bg-slate-700" />
            <div className="mt-6 h-12 w-1/2 rounded-full bg-slate-700" />
            <div className="mt-8 h-96 rounded-[28px] bg-slate-700" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <div className="content-shell space-y-8">
        <section className="surface-card relative overflow-hidden p-6 sm:p-8 lg:p-10">
          <div className="absolute -right-12 top-0 h-52 w-52 rounded-full bg-orange-200/70 blur-3xl" />
          <div className="absolute left-0 top-10 h-40 w-40 rounded-full bg-teal-200/60 blur-3xl" />

          <div className="relative z-10">
            <span className="hero-badge">
              <SparklesIcon className="h-4 w-4" />
              Application flow
            </span>
            <h1 className="section-heading mt-6">Submit with a cleaner, profile-aware application form.</h1>
            <p className="section-copy mt-5 max-w-3xl text-base sm:text-lg">
              Your saved profile is prefilled here, so you can focus on polishing the details that matter for this application.
            </p>
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-[1fr_320px]">
          <form onSubmit={handleApply} className="surface-card-strong grid gap-6 p-6 sm:p-8">
            <div className="grid gap-5 md:grid-cols-2">
              <div className="field-shell">
                <label className="field-label" htmlFor="apply-name">
                  Full name
                </label>
                <input id="apply-name" type="text" name="name" value={formData.name} onChange={handleChange} className="px-4 py-3" required />
              </div>
              <div className="field-shell">
                <label className="field-label" htmlFor="apply-email">
                  Email
                </label>
                <input id="apply-email" type="email" name="email" value={formData.email} readOnly className="bg-slate-800 px-4 py-3" />
              </div>
              <div className="field-shell">
                <label className="field-label" htmlFor="apply-phone">
                  Phone
                </label>
                <input id="apply-phone" type="text" name="phone" value={formData.phone} onChange={handleChange} className="px-4 py-3" placeholder="Enter phone number" />
              </div>
              <div className="field-shell">
                <label className="field-label" htmlFor="apply-address">
                  Address
                </label>
                <input id="apply-address" type="text" name="address" value={formData.address} onChange={handleChange} className="px-4 py-3" placeholder="Enter address" />
              </div>
            </div>

            <div className="field-shell">
              <label className="field-label" htmlFor="apply-skills">
                Skills
              </label>
              <textarea
                id="apply-skills"
                name="skills"
                value={formData.skills}
                onChange={handleChange}
                rows="3"
                className="px-4 py-3"
                placeholder="React, Node.js, Communication"
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="field-shell">
                <label className="field-label" htmlFor="apply-education">
                  Education summary
                </label>
                <textarea
                  id="apply-education"
                  name="educationSummary"
                  value={formData.educationSummary}
                  onChange={handleChange}
                  rows="6"
                  className="px-4 py-3"
                  placeholder="Describe your education"
                />
              </div>
              <div className="field-shell">
                <label className="field-label" htmlFor="apply-experience">
                  Experience summary
                </label>
                <textarea
                  id="apply-experience"
                  name="experienceSummary"
                  value={formData.experienceSummary}
                  onChange={handleChange}
                  rows="6"
                  className="px-4 py-3"
                  placeholder="Describe your experience"
                />
              </div>
            </div>

            <div className="field-shell">
              <label className="field-label" htmlFor="apply-portfolio">
                Portfolio link
              </label>
              <input
                id="apply-portfolio"
                type="text"
                name="portfolio"
                value={formData.portfolio}
                onChange={handleChange}
                className="px-4 py-3"
                placeholder="Portfolio URL or saved portfolio path"
              />
              {profileData?.profile?.portfolio && (
                <a
                  href={getFileUrl(profileData.profile.portfolio)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-semibold text-teal-300 underline decoration-teal-200 underline-offset-4"
                >
                  View current portfolio
                </a>
              )}
            </div>

            <div className="field-shell">
              <label className="field-label" htmlFor="apply-cover-letter">
                Cover letter
              </label>
              <textarea
                id="apply-cover-letter"
                name="coverLetter"
                value={formData.coverLetter}
                onChange={handleChange}
                placeholder="Write your cover letter"
                className="min-h-[220px] px-4 py-3"
                rows="8"
              />
            </div>

            <div className="rounded-[28px] border border-white/10 bg-slate-900/60 p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-2xl bg-orange-900/40 p-3 text-orange-300">
                  <ArrowUpTrayIcon className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">Resume</h2>
                  <p className="mt-1 text-sm text-slate-400">Use your saved resume or upload a refreshed version now.</p>
                </div>
              </div>

              <div className="mt-5 space-y-4">
                {profileData?.profile?.resume ? (
                  <a
                    href={getFileUrl(profileData.profile.resume)}
                    target="_blank"
                    rel="noreferrer"
                    className="secondary-btn w-full sm:w-auto"
                  >
                    View saved resume
                  </a>
                ) : (
                  <p className="rounded-[20px] bg-orange-900/40 px-4 py-3 text-sm font-medium text-orange-300">
                    No resume saved in your profile yet.
                  </p>
                )}

                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => setResume(e.target.files[0])}
                  className="px-4 py-3"
                />
                <p className="text-xs text-slate-400">
                  Uploading a new resume here will also update your saved profile for future applications.
                </p>
              </div>
            </div>

            <button disabled={loading} className="primary-btn w-full">
              <DocumentTextIcon className="h-5 w-5" />
              {loading ? 'Saving details and applying...' : 'Save details and apply'}
            </button>
          </form>

          <aside className="surface-card-strong h-fit p-6 xl:sticky xl:top-28">
            <h2 className="text-2xl font-bold text-white">Application tips</h2>
            <div className="mt-4 space-y-4 text-sm leading-7 text-slate-400">
              <p>Keep your summary focused on the experience most relevant to the role.</p>
              <p>A short, direct cover letter usually performs better than a long generic one.</p>
              <p>Use the latest resume version before submitting so your saved profile stays current too.</p>
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
}

export default ApplyJob;
