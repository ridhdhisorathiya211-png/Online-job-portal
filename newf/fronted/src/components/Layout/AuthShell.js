import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowTrendingUpIcon,
  BriefcaseIcon,
  CheckBadgeIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline';

function AuthShell({
  eyebrow,
  title,
  description,
  panelTitle,
  panelDescription,
  highlights,
  children,
  footer,
}) {
  return (
    <div className="page-shell px-4 py-8 sm:px-6 lg:px-8">
      <div className="content-shell">
        <div className="grid items-stretch gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="surface-card relative overflow-hidden p-6 sm:p-8 lg:p-10">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-teal-500 via-orange-400 to-amber-300" />

            <div className="relative z-10">
              <span className="hero-badge">
                <SparklesIcon className="h-4 w-4" />
                {eyebrow}
              </span>

              <div className="mt-6 max-w-lg">
                <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
                  {title}
                </h1>
                <p className="mt-4 text-base leading-7 text-slate-400 sm:text-lg">
                  {description}
                </p>
              </div>

              <div className="mt-8">{children}</div>
              {footer && <div className="mt-6">{footer}</div>}
            </div>
          </section>

          <aside className="surface-card subtle-border relative overflow-hidden p-6 sm:p-8 lg:p-10">
            <div className="absolute -right-12 top-10 h-32 w-32 rounded-full bg-orange-200/70 blur-3xl" />
            <div className="absolute left-0 top-1/3 h-36 w-36 rounded-full bg-teal-200/60 blur-3xl" />

            <div className="relative z-10 flex h-full flex-col">
              <div className="inline-flex w-fit items-center gap-2 rounded-full bg-slate-800 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-slate-900/10">
                <BriefcaseIcon className="h-4 w-4" />
                JobPortal flow
              </div>

              <h2 className="mt-6 text-3xl font-bold tracking-tight text-white">
                {panelTitle}
              </h2>
              <p className="mt-4 text-base leading-7 text-slate-400">
                {panelDescription}
              </p>

              <div className="mt-8 grid gap-4">
                {highlights.map((item) => (
                  <div key={item.title} className="rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-sm">
                    <div className="flex items-start gap-3">
                      <div className="rounded-2xl bg-teal-900/40 p-3 text-teal-300">
                        {item.icon}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-slate-100">{item.title}</h3>
                        <p className="mt-1 text-sm leading-6 text-slate-400">{item.description}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 rounded-[28px] bg-slate-800 p-6 text-slate-100">
                <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-teal-300">
                  <CheckBadgeIcon className="h-4 w-4" />
                  Built for momentum
                </div>
                <p className="mt-4 text-lg leading-8 text-slate-100/95">
                  Move from sign-in to discovery faster, with role-based views that stay tidy and focused.
                </p>

                <div className="mt-6 flex flex-wrap gap-3 text-sm">
                  <Link to="/" className="rounded-full border border-white/10 px-4 py-2 text-white transition hover:border-teal-300 hover:text-teal-200">
                    Back to home
                  </Link>
                  <Link to="/jobs" className="rounded-full bg-slate-900 px-4 py-2 font-medium text-white transition hover:bg-teal-900/40">
                    Browse open roles
                  </Link>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export const authHighlights = [
  {
    title: 'Cleaner next steps',
    description: 'Important actions stay visible, so users always know what to do after signing in.',
    icon: <ArrowTrendingUpIcon className="h-5 w-5" />,
  },
  {
    title: 'Less friction',
    description: 'Focused forms, calmer spacing, and better hierarchy reduce hesitation during onboarding.',
    icon: <SparklesIcon className="h-5 w-5" />,
  },
  {
    title: 'Role-aware journeys',
    description: 'Job seekers, employers, and admins land in views that match how they actually work.',
    icon: <CheckBadgeIcon className="h-5 w-5" />,
  },
];

export default AuthShell;
