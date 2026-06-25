import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../../../store/AuthContext';
import Sidebar from '../Sidebar/Sidebar';
import Navbar from '../Navbar/Navbar';
import styles from './AdminLayout.module.css';

export default function AdminLayout() {
  const { admin, loading } = useAuth();

  if (loading) {
    return (
      <div className={styles.loading}>
        <div className={styles.spinner}></div>
        <p>جار التحميل...</p>
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className={styles.layout}>
      <Sidebar />
      <div className={styles.main}>
        <Navbar />
        <main className={styles.content}>
          <Outlet />
        </main>
        <footer className={styles.footer}>
          <p>© 2024 مركز المجد التعليمي. جميع الحقوق محفوظة.</p>
        </footer>
      </div>
    </div>
  );
}
