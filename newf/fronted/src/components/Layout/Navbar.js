import React, { Fragment, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Transition } from '@headlessui/react';
import { useAuth } from '../../context/AuthContext';
import { getDefaultRoute } from '../../utils/roleRoutes';
import {
  Bars3Icon,
  BriefcaseIcon,
  ChevronDownIcon,
  MagnifyingGlassIcon,
  SparklesIcon,
  UserCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

const guestLinks = [
  { to: '/', label: 'Home' },
  { to: '/jobs', label: 'Browse Jobs' },
];

const roleLinks = {
  jobseeker: [
    { to: '/jobseeker/dashboard', label: 'Dashboard' },
    { to: '/jobs', label: 'Browse Jobs' },
    { to: '/jobseeker/applications', label: 'Applications' },
    { to: '/jobseeker/saved-jobs', label: 'Saved' },
  ],
  employer: [
    { to: '/employer/dashboard', label: 'Dashboard' },
    { to: '/employer/post-job', label: 'Post Job' },
    { to: '/employer/manage-jobs', label: 'Manage Jobs' },
    { to: '/employer/candidates', label: 'Candidates' },
    { to: '/employer/hiring-history', label: 'History' },
  ],
  admin: [
    { to: '/admin/dashboard', label: 'Dashboard' },
    { to: '/admin/manage-users', label: 'Users' },
    { to: '/admin/manage-employers', label: 'Employers' },
    { to: '/admin/all-jobs', label: 'Jobs' },
    { to: '/admin/reports', label: 'Reports' },
  ],
};

const roleLabels = {
  jobseeker: 'Job Seeker',
  employer: 'Employer',
  admin: 'Admin',
};

const authRoutes = ['/login', '/register', '/admin-login'];

function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const homePath = getDefaultRoute(user?.role);
  const links = user ? roleLinks[user.role] || [] : guestLinks;
  const isAuthPage = authRoutes.includes(location.pathname);

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
  };

  const linkClassName = ({ isActive }) =>
    [
      'rounded-full px-4 py-2 text-sm font-semibold transition',
      isActive
        ? 'bg-slate-800 text-white shadow-lg shadow-slate-900/10'
        : 'text-slate-400 hover:bg-slate-900/60 hover:text-white',
    ].join(' ');

  const closeMobileMenu = () => {
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-4">
      <nav className="mx-auto max-w-7xl rounded-[28px] border border-white/10 bg-slate-900/80 shadow-[0_18px_45px_rgba(15,23,42,0.08)] backdrop-blur-2xl">
        <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link to={homePath} className="flex items-center gap-3" onClick={closeMobileMenu}>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-800 text-white shadow-lg shadow-slate-900/15">
              <BriefcaseIcon className="h-6 w-6" />
            </div>
            <div>
              <div className="text-lg font-bold text-white">JobPortal</div>
              <div className="text-xs font-medium uppercase tracking-[0.22em] text-slate-400">
                Focused hiring flow
              </div>
            </div>
          </Link>

          {!isAuthPage && (
            <div className="hidden items-center gap-1 rounded-full border border-white/10 bg-slate-900/60 p-1 lg:flex">
              {links.map((link) => (
                <NavLink key={link.to} to={link.to} className={linkClassName}>
                  {link.label}
                </NavLink>
              ))}
            </div>
          )}

          <div className="hidden items-center gap-3 md:flex">
            {!user && (
              <>
                {isAuthPage ? (
                  <Link to="/jobs" className="ghost-btn">
                    <MagnifyingGlassIcon className="h-4 w-4" />
                    Browse jobs
                  </Link>
                ) : (
                  <>
                    <Link to="/login" className="ghost-btn">
                      Log in
                    </Link>
                    <Link to="/register" className="primary-btn">
                      <SparklesIcon className="h-4 w-4" />
                      Create account
                    </Link>
                  </>
                )}
              </>
            )}

            {user && (
              <>
                <div className="hidden rounded-full border border-white/10 bg-slate-900/60 px-4 py-2 text-sm font-semibold text-slate-400 xl:block">
                  {roleLabels[user.role]}
                </div>

                <Menu as="div" className="relative">
                  <Menu.Button className="flex items-center gap-3 rounded-full border border-white/10 bg-slate-900/60 px-3 py-2 shadow-sm transition hover:bg-slate-900">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-teal-900/40 text-teal-300">
                      <UserCircleIcon className="h-7 w-7" />
                    </div>
                    <div className="text-left">
                      <div className="text-sm font-bold text-slate-100">{user.name}</div>
                      <div className="text-xs text-slate-400">{roleLabels[user.role]}</div>
                    </div>
                    <ChevronDownIcon className="h-4 w-4 text-slate-400" />
                  </Menu.Button>

                  <Transition
                    as={Fragment}
                    enter="transition duration-150 ease-out"
                    enterFrom="scale-95 opacity-0"
                    enterTo="scale-100 opacity-100"
                    leave="transition duration-100 ease-in"
                    leaveFrom="scale-100 opacity-100"
                    leaveTo="scale-95 opacity-0"
                  >
                    <Menu.Items className="absolute right-0 mt-3 w-64 rounded-[24px] border border-white/10 bg-slate-900/60 p-2 shadow-[0_24px_60px_rgba(15,23,42,0.16)] backdrop-blur-xl focus:outline-none">
                      <div className="rounded-[18px] bg-slate-800 px-4 py-4 text-white">
                        <div className="text-sm text-white/70">Signed in as</div>
                        <div className="mt-1 text-base font-bold">{user.name}</div>
                        <div className="mt-1 text-sm text-teal-300">{roleLabels[user.role]}</div>
                      </div>

                      <div className="mt-2 grid gap-1">
                        {links.slice(0, 4).map((link) => (
                          <Menu.Item key={link.to}>
                            {({ active }) => (
                              <Link
                                to={link.to}
                                className={`rounded-2xl px-4 py-3 text-sm font-medium ${
                                  active ? 'bg-slate-800 text-white' : 'text-slate-400'
                                }`}
                              >
                                {link.label}
                              </Link>
                            )}
                          </Menu.Item>
                        ))}

                        <Menu.Item>
                          {({ active }) => (
                            <Link
                              to={`/${user.role}/profile`}
                              className={`rounded-2xl px-4 py-3 text-sm font-medium ${
                                active ? 'bg-slate-800 text-white' : 'text-slate-400'
                              }`}
                            >
                              Profile
                            </Link>
                          )}
                        </Menu.Item>
                      </div>

                      <div className="mt-2 border-t border-slate-800 pt-2">
                        <Menu.Item>
                          {({ active }) => (
                            <button
                              onClick={handleLogout}
                              className={`w-full rounded-2xl px-4 py-3 text-left text-sm font-semibold ${
                                active ? 'bg-orange-900/40 text-orange-300' : 'text-slate-400'
                              }`}
                            >
                              Log out
                            </button>
                          )}
                        </Menu.Item>
                      </div>
                    </Menu.Items>
                  </Transition>
                </Menu>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((current) => !current)}
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-slate-900/60 text-slate-300 md:hidden"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="border-t border-white/10 px-4 pb-4 pt-3 md:hidden">
            <div className="grid gap-2 rounded-[24px] bg-slate-900/60 p-3">
              {(isAuthPage && !user ? guestLinks : links).map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={closeMobileMenu}
                  className={({ isActive }) =>
                    [
                      'rounded-2xl px-4 py-3 text-sm font-semibold transition',
                      isActive ? 'bg-slate-800 text-white' : 'bg-slate-900/60 text-slate-300',
                    ].join(' ')
                  }
                >
                  {link.label}
                </NavLink>
              ))}

              {user && (
                <Link
                  to={`/${user.role}/profile`}
                  onClick={closeMobileMenu}
                  className="rounded-2xl bg-slate-900/60 px-4 py-3 text-sm font-semibold text-slate-300"
                >
                  Profile
                </Link>
              )}

              {!user && (
                <>
                  <Link
                    to="/login"
                    onClick={closeMobileMenu}
                    className="rounded-2xl bg-slate-900/60 px-4 py-3 text-sm font-semibold text-slate-300"
                  >
                    Log in
                  </Link>
                  <Link
                    to="/register"
                    onClick={closeMobileMenu}
                    className="rounded-2xl bg-slate-800 px-4 py-3 text-sm font-semibold text-white"
                  >
                    Create account
                  </Link>
                </>
              )}

              {user && (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-2xl bg-orange-900/40 px-4 py-3 text-left text-sm font-semibold text-orange-300"
                >
                  Log out
                </button>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
