import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Show, UserButton, useUser } from '@clerk/react';
import { useApp } from '../context/AppContext';
import { IS_CLERK_CONFIGURED, isAdminUser } from '../utils/clerkConfig';
import { CrewPersonalizerModal } from './CrewPersonalizerModal';

const HeaderClerkAuth: React.FC<{ onGoAdmin: () => void }> = ({ onGoAdmin }) => {
  const { user } = useUser();
  const isAdmin = isAdminUser(user);

  return (
    <>
      <Show when="signed-out">
        <button
          type="button"
          onClick={onGoAdmin}
          title="Sign in to Hijinks Studio"
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-topo-parchment text-on-surface-variant border-2 border-ink-border/60 text-xs font-medium hover:text-on-surface hover:border-ink-border transition-colors"
        >
          <span className="material-symbols-outlined text-[15px]">person</span>
          <span className="hidden sm:inline">Studio</span>
        </button>
      </Show>
      <Show when="signed-in">
        <div className="flex items-center gap-1.5">
          {isAdmin && (
            <button
              type="button"
              onClick={onGoAdmin}
              title="Open Hijinks Studio Admin"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary-container text-on-secondary-container border-2 border-ink-border shadow-[2px_2px_0px_#1c1917] text-xs font-semibold hover:opacity-90 transition-opacity"
            >
              <span className="material-symbols-outlined text-[14px]">admin_panel_settings</span>
              <span>Admin</span>
            </button>
          )}
          <div className="flex items-center justify-center rounded-full border-2 border-ink-border shadow-[2px_2px_0px_#1c1917] bg-surface">
            <UserButton />
          </div>
        </div>
      </Show>
    </>
  );
};

const ROUTE_META: Record<string, { title: string; subtitle: string }> = {
  '/': { title: 'Winter Hijinks', subtitle: 'Southbound Field Book · 2026–2027' },
  '/calculators': { title: 'Trip Math', subtitle: 'Simple Live Numbers' },
  '/winter-hubs': { title: 'Route & Winter Hubs', subtitle: 'Bucks Co. PA → Warm South' },
  '/work': { title: 'Road Work Arsenal', subtitle: '2026 Non-Courier Platforms' },
  '/playbook': { title: '14-Day Launch Plan', subtitle: 'Horizons · Daily Ops · Checklist' },
  '/taxes-compliance': { title: 'Taxes & State Lines', subtitle: 'IRS · Multi-State · Coverage' },
  '/journal': { title: 'Road Journal', subtitle: 'Dispatches · 35mm Roll · Snapshots' },
  '/family': { title: 'For My Family', subtitle: 'Plain-English Safety & Math Brief' },
  '/sources': { title: 'Sources (178)', subtitle: 'Verified Research Citations' },
  '/admin': { title: 'Hijinks Studio', subtitle: 'Composer · Media · Route Planner' },
};

const DESKTOP_NAV = [
  { to: '/', label: 'Start', icon: 'home' },
  { to: '/calculators', label: 'Trip Math', icon: 'calculate' },
  { to: '/winter-hubs', label: 'Route Map', icon: 'explore' },
  { to: '/journal', label: 'Journal', icon: 'auto_stories' },
  { to: '/work', label: 'Work', icon: 'grid_on' },
  { to: '/playbook', label: '14-Day Plan', icon: 'fact_check' },
  { to: '/taxes-compliance', label: 'Taxes', icon: 'gavel' },
  { to: '/family', label: 'For Family', icon: 'favorite' },
  { to: '/sources', label: 'Sources', icon: 'library_books' },
  { to: '/admin', label: 'Studio', icon: 'dashboard_customize' },
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { activeStop, thawSouthStep, crew } = useApp();
  const [moreOpen, setMoreOpen] = useState(false);
  const [crewOpen, setCrewOpen] = useState(false);

  const meta = ROUTE_META[location.pathname] ?? ROUTE_META['/'];
  const isFamilyPage = location.pathname === '/family';
  const isSnowingStop = activeStop.snowIntensity > 0.05;

  return (
    <div className="min-h-dvh flex flex-col bg-surface text-on-surface relative">
      {/* Sticky Top Header */}
      <header className="fixed top-0 inset-x-0 z-50 bg-surface/95 backdrop-blur-md border-b-2 border-ink-border/15 pt-safe">
        <div className="max-w-7xl mx-auto h-16 px-4 sm:px-6 flex items-center justify-between gap-2">
          <NavLink to="/" className="flex items-center gap-2.5 min-w-0 group">
            <div className="w-9 h-9 rounded-lg bg-primary text-on-primary border-2 border-ink-border shadow-[2px_2px_0px_#1c1917] flex items-center justify-center text-xs font-semibold shrink-0 group-hover:bg-primary-container transition-colors">
              WH
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[11px] font-medium text-on-surface-variant truncate">
                {meta.subtitle}
              </span>
              <h1 className="text-base sm:text-lg font-semibold text-on-surface truncate leading-tight">
                {meta.title}
              </h1>
            </div>
          </NavLink>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={thawSouthStep}
              title="Tap to step south along the route"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border-2 border-ink-border shadow-[2px_2px_0px_#1c1917] text-xs font-medium transition-colors active:translate-y-0.5 ${
                isSnowingStop
                  ? 'bg-frost-slate text-frost-ink'
                  : 'bg-secondary-container text-on-secondary-container'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]">
                {activeStop.weatherIcon}
              </span>
              <span className="tabular-nums">{activeStop.winterTempF}°F</span>
              <span className="hidden sm:inline max-w-[115px] truncate">
                {activeStop.stateCode}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setCrewOpen(true)}
              title={`Edit ${crew.pupOneName} & ${crew.pupTwoName} or add a road photo`}
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-primary text-on-primary border-2 border-ink-border shadow-[2px_2px_0px_#1c1917] flex items-center justify-center hover:bg-primary-container transition-colors active:translate-y-0.5"
            >
              <span className="material-symbols-outlined text-[17px]">pets</span>
            </button>

            <button
              type="button"
              onClick={() => navigate(isFamilyPage ? '/' : '/family')}
              className={`hidden md:inline-flex items-center gap-1 px-3 py-1 rounded-full border-2 border-ink-border shadow-[2px_2px_0px_#1c1917] text-xs font-semibold transition-colors ${
                isFamilyPage
                  ? 'bg-canyon-ink text-inverse-on-surface'
                  : 'bg-primary-fixed text-on-primary-fixed hover:bg-primary hover:text-on-primary'
              }`}
            >
              <span className="material-symbols-outlined text-[14px] material-symbols-filled">
                favorite
              </span>
              <span>{isFamilyPage ? 'Back to Start' : 'For My Family'}</span>
            </button>

            {IS_CLERK_CONFIGURED ? (
              <HeaderClerkAuth onGoAdmin={() => navigate('/admin')} />
            ) : (
              <button
                type="button"
                onClick={() => navigate('/admin')}
                title="Open Hijinks Studio"
                className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-topo-parchment text-on-surface-variant border-2 border-ink-border/60 text-xs font-medium hover:text-on-surface hover:border-ink-border transition-colors"
              >
                <span className="material-symbols-outlined text-[15px]">tune</span>
                <span>Studio</span>
              </button>
            )}
          </div>
        </div>

        <nav
          aria-label="Primary Navigation"
          className="hidden md:block border-t border-outline-variant/40 bg-surface-container-low/90"
        >
          <div className="max-w-7xl mx-auto px-6 flex items-center gap-1 overflow-x-auto no-scrollbar py-1.5">
            {DESKTOP_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                    isActive
                      ? 'bg-canyon-ink text-inverse-on-surface shadow-[2px_2px_0px_#9d3e07]'
                      : item.to === '/admin'
                      ? 'ml-auto text-on-surface-variant/80 hover:text-on-surface hover:bg-topo-parchment'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-topo-parchment'
                  }`
                }
              >
                <span className="material-symbols-outlined text-[16px]">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
        </nav>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-20 md:pt-[118px] pb-16 md:pb-14 relative z-20">
        {children}
      </main>

      <footer className="hidden md:block border-t-2 border-ink-border bg-canyon-ink text-inverse-on-surface py-6 relative z-20">
        <div className="max-w-7xl mx-auto px-6 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2.5">
            <span className="px-2 py-0.5 rounded bg-primary text-on-primary font-semibold">
              WH
            </span>
            <span className="font-medium">
              Winter Hijinks — Southbound Field Book (2026–2027)
            </span>
            <span className="text-outline-variant">
              · {crew.departureTown} Southbound with {crew.pupOneName} &amp; {crew.pupTwoName}
            </span>
          </div>
          <div className="text-outline-variant font-serif italic">
            “Fish heads to surface for some air &amp; a little sun.”
          </div>
        </div>
      </footer>

      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-surface/95 backdrop-blur-md border-t-2 border-ink-border"
      >
        <div className="flex justify-around items-center h-14 px-1">
          {[
            { to: '/', label: 'Start', icon: 'menu_book' },
            { to: '/calculators', label: 'Trip Math', icon: 'calculate' },
            { to: '/winter-hubs', label: 'Route', icon: 'explore' },
            { to: '/journal', label: 'Journal', icon: 'auto_stories' },
          ].map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              end={tab.to === '/'}
              onClick={() => setMoreOpen(false)}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 min-w-[48px] h-full px-2 rounded-lg transition-colors ${
                  isActive
                    ? 'text-primary font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`material-symbols-outlined text-[20px] ${
                      isActive ? 'material-symbols-filled' : ''
                    }`}
                  >
                    {tab.icon}
                  </span>
                  <span className="text-[10px] leading-none">{tab.label}</span>
                </>
              )}
            </NavLink>
          ))}

          <button
            type="button"
            onClick={() => setMoreOpen((o) => !o)}
            className={`flex flex-col items-center justify-center gap-0.5 min-w-[48px] h-full px-2 rounded-lg transition-colors ${
              moreOpen ||
              [
                '/work',
                '/playbook',
                '/taxes-compliance',
                '/family',
                '/sources',
                '/admin',
              ].includes(location.pathname)
                ? 'text-primary font-semibold'
                : 'text-on-surface-variant'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">
              {moreOpen ? 'close' : 'apps'}
            </span>
            <span className="text-[10px] leading-none">More</span>
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {moreOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="md:hidden fixed inset-0 z-40 bg-canyon-ink/50 backdrop-blur-sm"
            onClick={() => setMoreOpen(false)}
          >
            <motion.div
              initial={{ y: 120 }}
              animate={{ y: 0 }}
              exit={{ y: 120 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-[58px] inset-x-3 bg-card-cream border-2 border-ink-border shadow-tactile-lg rounded-2xl p-4 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-on-surface-variant">
                  More Field Book Pages
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    setCrewOpen(true);
                  }}
                  className="text-xs font-semibold text-primary inline-flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[15px]">pets</span>
                  <span>Edit Pups &amp; Photos</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {[
                  {
                    to: '/family',
                    title: 'For My Family',
                    desc: 'Peace-of-mind brief',
                    icon: 'favorite',
                    highlight: true,
                  },
                  {
                    to: '/work',
                    title: 'Work Arsenal',
                    desc: '15 non-courier apps',
                    icon: 'grid_on',
                    highlight: true,
                  },
                  {
                    to: '/playbook',
                    title: '14-Day Plan',
                    desc: 'Daily OS & checklist',
                    icon: 'fact_check',
                  },
                  {
                    to: '/taxes-compliance',
                    title: 'Taxes & Lines',
                    desc: 'IRS, states & MVR',
                    icon: 'gavel',
                  },
                  {
                    to: '/sources',
                    title: 'Sources (178)',
                    desc: 'All cited links',
                    icon: 'library_books',
                  },
                  {
                    to: '/admin',
                    title: 'Hijinks Studio',
                    desc: 'Composer & admin',
                    icon: 'dashboard_customize',
                  },
                ].map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMoreOpen(false)}
                    className={`tactile-pill p-3 rounded-xl flex flex-col gap-1 ${
                      item.highlight
                        ? 'bg-primary-fixed text-on-primary-fixed'
                        : 'bg-topo-parchment text-on-surface'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px] text-primary">
                      {item.icon}
                    </span>
                    <span className="text-xs font-semibold">{item.title}</span>
                    <span className="text-[11px] text-on-surface-variant">
                      {item.desc}
                    </span>
                  </NavLink>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <CrewPersonalizerModal open={crewOpen} onClose={() => setCrewOpen(false)} />
    </div>
  );
};
