import { NavLink } from 'react-router-dom';
import { useAuth } from '../../../store/AuthContext';
import styles from './Sidebar.module.css';

const navItems = [
  { label: 'الرئيسية', path: '/', icon: 'fa-solid fa-grip', exact: true },
  { section: 'الإدارة' },
  { label: 'الطلاب', path: '/students', icon: 'fa-solid fa-users' },
  { label: 'المدرسين', path: '/teachers', icon: 'fa-solid fa-user' },
  { label: 'المواد', path: '/subjects', icon: 'fa-solid fa-book' },
  { label: 'الجدول الدراسي', path: '/sessions', icon: 'fa-solid fa-calendar-days' },
  { section: 'المتابعة' },
  { label: 'الحضور والغياب', path: '/attendance', icon: 'fa-solid fa-circle-check' },
  { label: 'المالية والمدفوعات', path: '/payments', icon: 'fa-solid fa-credit-card' },
  { label: 'الإنذارات', path: '/warnings', icon: 'fa-solid fa-triangle-exclamation', badge: 7 },
  { label: 'التقارير', path: '/reports', icon: 'fa-solid fa-chart-bar' },
];

export default function Sidebar() {
  const { admin, logout } = useAuth();

  const initials = admin?.name
    ? admin.name.split(' ').slice(0, 2).map(n => n[0]).join('')
    : 'أد';

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logo}>
        <h2 className={styles.logoText}>مركز المجد</h2>
        <p className={styles.logoSub}>لوحة الإدارة</p>
      </div>

      <nav className={styles.nav}>
        {navItems.map((item, i) => {
          if (item.section) {
            return <div key={i} className={styles.section}>{item.section}</div>;
          }
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.exact}
              className={({ isActive }) =>
                `${styles.navItem} ${isActive ? styles.active : ''}`
              }
            >
              <span className={styles.icon}><i className={item.icon}></i></span>
              <span className={styles.label}>{item.label}</span>
              {item.badge && <span className={styles.badge}>{item.badge}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className={styles.footer}>
        <div className={styles.user}>
          <div className={styles.avatar}>{initials}</div>
          <div className={styles.userInfo}>
            <p className={styles.userName}>{admin?.name || 'الأدمن'}</p>
            <span className={styles.userRole}>مدير النظام</span>
          </div>
        </div>
        <button className={styles.logout} onClick={logout}>
          <span><i className="fa-solid fa-right-from-bracket"></i></span>
          <span>تسجيل الخروج</span>
        </button>
      </div>
    </aside>
  );
}