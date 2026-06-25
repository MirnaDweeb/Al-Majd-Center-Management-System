import { useState } from 'react';
import styles from './Navbar.module.css';

const pageTitles = {
  '/': 'لوحة التحكم',
  '/students': 'إدارة الطلاب',
  '/teachers': 'إدارة المدرسين',
  '/subjects': 'إدارة المواد',
  '/sessions': 'الجدول الدراسي',
  '/attendance': 'الحضور والغياب',
  '/payments': 'المالية والمدفوعات',
  '/warnings': 'الإنذارات',
  '/reports': 'التقارير',
};

export default function Navbar() {
  const [search, setSearch] = useState('');
  const path = window.location.pathname;
  const title = pageTitles[path] || 'لوحة التحكم';

  return (
    <header className={styles.navbar}>
      <span className={styles.title}>{title}</span>
      <div className={styles.right}>
        <div className={styles.search}>
          <span className={styles.searchIcon}>
            <i className="fas fa-magnifying-glass"></i>
          </span>
          <input
            type="text"
            placeholder="بحث عن طالب أو حصة..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={styles.searchInput}
          />
        </div>
        <button className={styles.iconBtn}>
          <span>
            <i className="fas fa-bell"></i>
          </span>
          <span className={styles.dot}></span>
        </button>
        <button className={styles.iconBtn}>
          <i className="fas fa-gear"></i>
        </button>
      </div>
    </header>
  );
}