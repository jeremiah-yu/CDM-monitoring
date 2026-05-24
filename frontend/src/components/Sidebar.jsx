import { NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/authSlice';
import { toggleTheme } from '../store/themeSlice';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: '📊', roles: ['admin', 'teacher', 'student', 'parent'] },
  { path: '/students', label: 'Students', icon: '👨‍🎓', roles: ['admin', 'teacher', 'parent'] },
  { path: '/attendance', label: 'Attendance', icon: '📅', roles: ['admin', 'teacher', 'student', 'parent'] },
  { path: '/grades', label: 'Grades', icon: '📝', roles: ['admin', 'teacher', 'student', 'parent'] },
  { path: '/analytics', label: 'Analytics', icon: '📈', roles: ['admin', 'teacher'] },
  { path: '/ai-insights', label: 'AI Insights', icon: '🤖', roles: ['admin', 'teacher'] },
  { path: '/reports', label: 'Reports', icon: '📄', roles: ['admin', 'teacher', 'student', 'parent'] },
  { path: '/notifications', label: 'Notifications', icon: '🔔', roles: ['admin', 'teacher', 'student', 'parent'] },
  { path: '/settings', label: 'Settings', icon: '⚙️', roles: ['admin', 'teacher', 'student', 'parent'] },
];

export default function Sidebar({ open, onClose }) {
  const { user } = useSelector((s) => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const filtered = navItems.filter((item) => item.roles.includes(user?.role));

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={onClose} aria-hidden="true" />
      )}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 transform transition-transform lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-slate-200 dark:border-slate-700">
            <h1 className="text-xl font-bold text-primary-600">Academic Monitor</h1>
            <p className="text-xs text-slate-500 mt-1">Early Warning System</p>
          </div>

          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {filtered.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
                }
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          <div className="p-4 border-t border-slate-200 dark:border-slate-700 space-y-2">
            <div className="px-4 py-2">
              <p className="text-sm font-medium truncate">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-slate-500 capitalize">{user?.role}</p>
            </div>
            <button type="button" onClick={() => dispatch(toggleTheme())} className="sidebar-link w-full">
              <span>🌓</span>
              <span>Toggle Theme</span>
            </button>
            <button type="button" onClick={handleLogout} className="sidebar-link w-full text-red-600">
              <span>🚪</span>
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
