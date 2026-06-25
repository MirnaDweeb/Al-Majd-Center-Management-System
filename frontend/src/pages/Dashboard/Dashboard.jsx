import { useState, useEffect } from 'react';
import { getDashboardStats } from '../../services/dashboardService';
import styles from './Dashboard.module.css';

const MOCK_STATS = {
  stats: {
    totalStudents: 1248, totalTeachers: 42, totalSubjects: 8,
    todaySessionsCount: 18, unpaidCenter: 34, unpaidTeacher: 28,
    highAbsence: 12, activeWarnings: 7,
  },
  todaySessions: [
    { _id: '1', subject: { name: 'كيمياء', color: '#3B82F6' }, teacher: { name: 'أ/ محمد علي' }, grade: 'الثالث الثانوي', startTime: '14:00', endTime: '16:00', presentCount: 45, totalEnrolled: 50, computedStatus: 'active' },
    { _id: '2', subject: { name: 'فيزياء', color: '#8B5CF6' }, teacher: { name: 'د/ أحمد كمال' }, grade: 'الثاني الثانوي', startTime: '16:30', endTime: '18:30', presentCount: 0, totalEnrolled: 40, computedStatus: 'upcoming' },
    { _id: '3', subject: { name: 'لغة عربية', color: '#10B981' }, teacher: { name: 'أ/ إيمان سيد' }, grade: 'الأول الثانوي', startTime: '14:00', endTime: '16:00', presentCount: 32, totalEnrolled: 35, computedStatus: 'active' },
    { _id: '4', subject: { name: 'رياضيات', color: '#F59E0B' }, teacher: { name: 'أ/ سارة محمود' }, grade: 'الثالث الثانوي', startTime: '10:00', endTime: '12:00', presentCount: 44, totalEnrolled: 50, computedStatus: 'finished' },
  ],
  recentWarnings: [
    { _id: '1', type: 'absence', student: { name: 'أحمد محمود إبراهيم', grade: 'الثاني الثانوي' }, message: 'تجاوز الحد المسموح للغياب (5 مرات)' },
    { _id: '2', type: 'center_payment', student: { name: 'خالد إبراهيم يوسف', grade: 'الأول الثانوي' }, message: 'متأخر في سداد رسوم السنتر' },
    { _id: '3', type: 'teacher_payment', student: { name: 'محمد علي حسن', grade: 'الثالث الثانوي' }, message: 'لم يسدد رسوم المدرس منذ 3 أشهر' },
  ],
};

const statusMap = {
  active: { label: 'جارية الآن', cls: 'statusActive' },
  upcoming: { label: 'لم تبدأ بعد', cls: 'statusUpcoming' },
  finished: { label: 'انتهت', cls: 'statusFinished' },
};

const warningTypeMap = {
  absence: { label: 'غياب', color: '#EF4444' },
  center_payment: { label: 'سنتر', color: '#F59E0B' },
  teacher_payment: { label: 'مدرس', color: '#3B82F6' },
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats()
      .then(res => setData(res.data.data))
      .catch(() => setData(MOCK_STATS))
      .finally(() => setLoading(false));
  }, []);

  const stats = data?.stats || MOCK_STATS.stats;
  const sessions = data?.todaySessions || MOCK_STATS.todaySessions;
  const warnings = data?.recentWarnings || MOCK_STATS.recentWarnings;

  if (loading) {
    return (
      <div className={styles.loadingWrap}>
        <div className={styles.spinner}></div>
      </div>
    );
  }

  const statCards = [
    { label: 'إجمالي الطلاب', value: stats.totalStudents.toLocaleString('ar'), change: '+12% عن الشهر', up: true, icon: 'fa-solid fa-users', colorClass: 'iconBlue' },
    { label: 'عدد المدرسين', value: stats.totalTeachers, change: 'مدرسون نشطون', up: true, icon: 'fa-solid fa-user', colorClass: 'iconPurple' },
    { label: 'حصص اليوم', value: stats.todaySessionsCount, change: 'بدأت 5 حصص', up: true, icon: 'fa-solid fa-clock', colorClass: 'iconGreen' },
    { label: 'لم يدفعوا', value: stats.unpaidCenter, change: 'رسوم متأخرة', up: false, icon: 'fa-solid fa-credit-card', colorClass: 'iconAmber', link: '/payments' },
    { label: 'كثيري الغياب', value: stats.highAbsence, change: 'تجاوزوا الحد', up: false, icon: 'fa-solid fa-ghost', colorClass: 'iconRed', link: '/attendance' },
  ];

  return (
    <div>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>لوحة التحكم الرئيسية</h1>
          <p className={styles.subtitle}>أهلاً بك مجدداً، إليك ملخص أداء المركز اليوم.</p>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.btnOutline}>
            <i className="fa-solid fa-download" style={{marginLeft: 6}}></i>
            تصدير التقرير
          </button>
          <button className={styles.btnPrimary}>
            <i className="fa-solid fa-plus" style={{marginLeft: 6}}></i>
            إضافة حصة جديدة
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className={styles.statsGrid}>
        {statCards.map((s, i) => (
          <div key={i} className={styles.statCard}>
            <div className={`${styles.statIcon} ${styles[s.colorClass]}`}>
              <i className={s.icon}></i>
            </div>
            <div className={styles.statLabel}>{s.label}</div>
            <div className={`${styles.statValue} ${!s.up ? styles.danger : ''}`}>{s.value}</div>
            <div className={`${styles.statChange} ${s.up ? styles.up : styles.down}`}>
              {s.up ? <i className="fa-solid fa-arrow-up"></i> : <i className="fa-solid fa-arrow-down"></i>} {s.change}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom grid */}
      <div className={styles.grid}>
        {/* Sessions table */}
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <div>
              <h3 className={styles.cardTitle}>جدول الحصص الحالية</h3>
              <p className={styles.cardSub}>متابعة لحظية لجميع الحصص</p>
            </div>
          </div>
          <div className={styles.tableWrap}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>المادة</th><th>المدرس</th><th>الصف</th><th>الوقت</th><th>الحضور</th><th>الحالة</th>
                </tr>
              </thead>
              <tbody>
                {sessions.map(s => {
                  const st = statusMap[s.computedStatus];
                  const pct = s.totalEnrolled > 0 ? Math.round((s.presentCount / s.totalEnrolled) * 100) : 0;
                  return (
                    <tr key={s._id} className={styles[`row_${s.computedStatus}`]}>
                      <td>
                        <div className={styles.subjectCell}>
                          <div className={styles.subjectDot} style={{ background: s.subject?.color || '#2563EB' }}>
                            {s.subject?.name?.[0]}
                          </div>
                          <span>{s.subject?.name}</span>
                        </div>
                      </td>
                      <td>{s.teacher?.name}</td>
                      <td><span className={styles.gradeBadge}>{s.grade}</span></td>
                      <td className={styles.timeCell}>{s.startTime} - {s.endTime}</td>
                      <td>
                        <div className={styles.attendCell}>
                          <div className={styles.progressBar}>
                            <div
                              className={`${styles.progressFill} ${s.computedStatus === 'finished' ? styles.gray : ''}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span>{s.presentCount}/{s.totalEnrolled}</span>
                        </div>
                      </td>
                      <td><span className={`${styles.statusBadge} ${styles[st?.cls]}`}>{st?.label}</span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className={styles.tableFooter}>
            <a href="/sessions" className={styles.viewAll}>
              <i className="fa-solid fa-arrow-left" style={{marginLeft: 6}}></i>
              مشاهدة الجدول الكامل لليوم
            </a>
          </div>
        </div>

        {/* Right column */}
        <div className={styles.rightCol}>
          {/* Warnings */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>تنبيهات هامة</h3>
            </div>
            <div className={styles.warningsList}>
              {warnings.map(w => {
                const wt = warningTypeMap[w.type];
                return (
                  <div key={w._id} className={styles.warningItem} style={{ borderRightColor: wt?.color }}>
                    <div className={styles.warnTitle}>{w.student?.name}</div>
                    <div className={styles.warnSub}>{w.message}</div>
                    <span className={styles.warnBadge} style={{ background: wt?.color + '20', color: wt?.color }}>
                      {wt?.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick actions */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>نشاط سريع</h3>
            </div>
            <div className={styles.quickGrid}>
              {[
                { label: 'تحضير حصة', icon: 'fa-solid fa-calendar-days', href: '/sessions' },
                { label: 'إضافة طالب', icon: 'fa-solid fa-user', href: '/students' },
                { label: 'طباعة كارنيهات', icon: 'fa-solid fa-print', href: '/reports' },
                { label: 'إرسال SMS', icon: 'fa-solid fa-envelope', href: '#' },
              ].map((a, i) => (
                <a key={i} href={a.href} className={styles.quickBtn}>
                  <span className={styles.quickIcon}><i className={a.icon}></i></span>
                  <span className={styles.quickLabel}>{a.label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}