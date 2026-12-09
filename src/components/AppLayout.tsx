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
  Bell,
  Search,
  Sparkles,
  Target,
  Menu,
  X,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "../AuthContext";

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
    <div className="min-h-screen bg-slate-50 text-slate-800">

      {/* Backdrop for the mobile menu */}
      {mobileMenu && (
        <div
          className="fixed inset-0 z-20 bg-slate-900/30 lg:hidden"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-slate-200 bg-white p-5 transition-transform lg:translate-x-0 ${mobileMenu ? "translate-x-0" : "-translate-x-full"}`}>

        <div className="mb-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <Sparkles size={23} />
          </div>

          <div>
            <h1 className="text-xl font-bold tracking-tight">CareerPilot</h1>
            <p className="text-xs text-slate-500">AI Career Intelligence</p>
          </div>

          <button
            type="button"
            className="ml-auto lg:hidden"
            onClick={() => setMobileMenu(false)}
            aria-label="Close menu"
          >
            <X />
          </button>
        </div>

        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        <nav className="flex-1 space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const baseClass =
              "flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition";

            if (item.soon || !item.path) {
              return (
                <div
                  key={item.name}
                  className={`${baseClass} cursor-not-allowed text-slate-400`}
                  title="Coming soon"
                >
                  <Icon size={18} />
                  <span className="flex-1">{item.name}</span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500">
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
                  `${baseClass} ${
                    isActive
                      ? "bg-indigo-50 font-semibold text-indigo-700"
                      : "text-slate-600 hover:bg-slate-50"
                  }`
                }
              >
                <Icon size={18} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        <div
          className="flex cursor-not-allowed items-center gap-3 border-t border-slate-100 pt-5 text-sm text-slate-400"
          title="Coming soon"
        >
          <Settings size={18} />
          Settings
        </div>
      </aside>

      {/* Main area */}
      <main className="min-h-screen lg:ml-64">

        {/* Header */}
        <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur md:px-8">

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="lg:hidden"
              onClick={() => setMobileMenu(true)}
              aria-label="Open menu"
            >
              <Menu />
            </button>

            <div>
              <h2 className="font-semibold">{pageTitle}</h2>
              <p className="hidden text-xs text-slate-500 sm:block">
                Your personal career development workspace
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <button type="button" className="rounded-full p-2 text-slate-500 hover:bg-slate-100" aria-label="Search">
              <Search size={19} />
            </button>

            <button type="button" className="relative rounded-full p-2 text-slate-500 hover:bg-slate-100" aria-label="Notifications">
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-indigo-500" />
            </button>

            <div
              className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700"
              title={user?.email ?? undefined}
            >
              {getInitials(user?.displayName, user?.email)}
            </div>
          </div>
        </header>

        <Outlet />
      </main>
    </div>
  );
}
