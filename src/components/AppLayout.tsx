import { useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  UserRound,
  BriefcaseBusiness,
  Route,
  FileText,
  MessageSquareText,
  Settings,
  Sparkles,
  Target,
  Menu,
  X,
  LogOut,
  ChevronRight,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "../AuthContext";
import { logOut } from "../auth";

type NavItem = {
  name: string;
  icon: LucideIcon;
  /** Route for the page. */
  path?: string;
  /** True for features that aren't built yet: shown greyed out with "Soon". */
  soon?: boolean;
};

const navigation: NavItem[] = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { name: "My Career Profile", icon: UserRound, path: "/profile" },
  { name: "Career Recommendations", icon: Target, path: "/recommendations" },
  { name: "Job Analyzer", icon: BriefcaseBusiness, path: "/analyzer" },
  { name: "Learning Roadmap", icon: Route, path: "/roadmap" },
  { name: "CV Assistant", icon: FileText, path: "/cv-assistant", soon: true },
  { name: "Interview Preparation", icon: MessageSquareText, path: "/interview", soon: true },
];

function getInitials(name: string | null | undefined, email: string | null | undefined) {
  const source = name?.trim() || email?.split("@")[0] || "";
  const parts = source.split(/\s+/).filter(Boolean);
  const initials = parts.length > 1 ? parts[0][0] + parts[1][0] : source.slice(0, 2);
  return initials.toUpperCase() || "CP";
}

export default function AppLayout() {
  const [mobileMenu, setMobileMenu] = useState(false);
  const { pathname } = useLocation();
  const { user } = useAuth();

  const pageTitle =
    navigation.find((item) => item.path === pathname)?.name ?? "CareerPilot";

  return (
    <div className="app-bg min-h-screen text-slate-800">

      {/* Backdrop for the mobile menu */}
      {mobileMenu && (
        <div
          className="animate-fade fixed inset-0 z-20 bg-ink-950/40 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* Sidebar: floating dark ombre panel */}
      <aside
        className={`bg-ombre-dark fixed inset-y-3 left-3 z-30 flex w-[17rem] flex-col overflow-hidden rounded-3xl p-4 text-white shadow-2xl shadow-ink-900/30 transition-transform duration-300 lg:translate-x-0 ${
          mobileMenu ? "translate-x-0" : "-translate-x-[110%]"
        }`}
      >
        {/* Brand */}
        <div className="mb-8 flex items-center gap-3 px-2 pt-2">
          <div className="bg-ombre flex h-11 w-11 items-center justify-center rounded-2xl shadow-lg shadow-blue-500/30">
            <Sparkles size={22} />
          </div>
          <div>
            <p className="font-display text-lg font-bold leading-tight tracking-tight">CareerPilot</p>
            <p className="text-[11px] text-white/50">AI Career Intelligence</p>
          </div>
          <button
            type="button"
            className="ml-auto rounded-lg p-1.5 text-white/70 hover:bg-white/10 lg:hidden"
            onClick={() => setMobileMenu(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <p className="eyebrow mb-3 px-3 text-white/35">Workspace</p>

        <nav className="flex-1 space-y-1 overflow-y-auto">
          {navigation.map((item) => {
            const Icon = item.icon;
            const base =
              "group relative flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm transition-all duration-200";

            if (item.soon || !item.path) {
              return (
                <div key={item.name} className={`${base} cursor-not-allowed text-white/30`} title="Coming soon">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/5">
                    <Icon size={16} />
                  </span>
                  <span className="flex-1">{item.name}</span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white/50">
                    Soon
                  </span>
                </div>
              );
            }

            return (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={() => setMobileMenu(false)}
                className={({ isActive }) =>
                  `${base} ${
                    isActive
                      ? "bg-white/12 font-semibold text-white ring-1 ring-white/15"
                      : "text-white/65 hover:translate-x-0.5 hover:bg-white/6 hover:text-white"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="bg-ombre absolute -left-4 top-1/2 h-7 w-1.5 -translate-y-1/2 rounded-r-full" />
                    )}
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-xl transition ${
                        isActive ? "bg-ombre shadow-md shadow-blue-500/30" : "bg-white/5 group-hover:bg-white/10"
                      }`}
                    >
                      <Icon size={16} />
                    </span>
                    {item.name}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div
          className="mt-3 flex cursor-not-allowed items-center gap-3 rounded-2xl px-3 py-2.5 text-sm text-white/30"
          title="Coming soon"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/5">
            <Settings size={16} />
          </span>
          Settings
        </div>

        {/* Account card */}
        <div className="mt-3 flex items-center gap-3 rounded-2xl bg-white/8 p-3 ring-1 ring-white/10">
          <div className="bg-ombre flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold">
            {getInitials(user?.displayName, user?.email)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{user?.displayName || "Your account"}</p>
            <p className="truncate text-[11px] text-white/50">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={() => void logOut()}
            className="rounded-lg p-2 text-white/60 transition hover:bg-white/10 hover:text-white"
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut size={17} />
          </button>
        </div>
      </aside>

      {/* Main area */}
      <div className="lg:pl-[18.5rem]">

        {/* Header: frosted glass bar */}
        <header className="glass sticky top-3 z-10 mx-3 mt-3 flex h-16 items-center justify-between rounded-2xl px-4 md:mx-6 md:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="rounded-xl p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              onClick={() => setMobileMenu(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>

            <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm">
              <span className="hidden text-slate-400 sm:inline">Workspace</span>
              <ChevronRight size={14} className="hidden text-slate-300 sm:inline" />
              <span className="font-display font-bold text-ink-900">{pageTitle}</span>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <span className="bg-ombre-soft hidden items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium text-ink-800 sm:flex">
              <span className="bg-ombre h-2 w-2 rounded-full" />
              {new Date().toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" })}
            </span>
            <div
              className="bg-ombre flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold text-white shadow-md shadow-blue-500/25"
              title={user?.email ?? undefined}
            >
              {getInitials(user?.displayName, user?.email)}
            </div>
          </div>
        </header>

        {/* key re-runs the entrance animation on every page change */}
        <main key={pathname} className="animate-fade">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
