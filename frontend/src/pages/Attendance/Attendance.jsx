import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { getHighAbsence, getStudents } from '../../services/mainService';
import s from '../../styles/shared.module.css';
import styles from './Attendance.module.css';

const COLORS = ['bgBlue','bgGreen','bgPurple','bgOrange','bgPink','bgTeal','bgRed'];
const avatarColor = (n) => COLORS[n?.charCodeAt(0) % COLORS.length] || 'bgBlue';
const initials    = (n) => n?.split(' ').slice(0,2).map(c=>c[0]).join('') || '??';

export default function Attendance() {
  const [highAbsence, setHighAbsence] = useState([]);
  const [todayStudents, setTodayStudents] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [tab, setTab]           = useState('high');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [ha, ts] = await Promise.all([
          getHighAbsence({ threshold: 3 }),
          getStudents({ limit: 20, status: 'active' }),
        ]);
        setHighAbsence(ha.data.data.students);
        setTodayStudents(ts.data.data);
      } catch { toast.error('فشل التحميل'); }
      finally { setLoading(false); }
    };
    load();
  }, []);

  const sendAlert = (student) => {
    toast.success(`تم إرسال تنبيه لولي أمر ${student.name}`);
  };

  if (loading) return <div className={s.loading}><div className={s.spinner}></div></div>;

  return (
    <div>
      {/* Header Section */}
      <div className={s.pageHeader}>
        <div>
          <h1 className={s.pageTitle}>إدارة الحضور والغياب</h1>
          <p className={s.pageSub}>الطلاب الذين تجاوزوا الحد المسموح به من الغياب (3 أيام فأكثر)</p>
        </div>
        <button className={`${s.btnDanger} ${s.btnSm}`}>
          <i className="fa-solid fa-triangle-exclamation" style={{marginLeft: 6}}></i>
          تنبيه جماعي
        </button>
      </div>

      {/* Tabs Section */}
      <div className={s.tabs}>
        <button className={`${s.tab} ${tab==='high'?s.tabActive:''}`} onClick={()=>setTab('high')}>
          كثيري الغياب
          {highAbsence.length > 0 && (
            <span className={`${s.badge} ${s.badgeDanger}`} style={{marginRight:6}}>{highAbsence.length}</span>
          )}
        </button>
        <button className={`${s.tab} ${tab==='today'?s.tabActive:''}`} onClick={()=>setTab('today')}>
          الطلاب النشطون
        </button>
      </div>

      {/* High Absence Tab Content */}
      {tab === 'high' && (
        <>
          {highAbsence.length === 0 ? (
            /* Empty State */
            <div className={s.emptyState}>
              <div className={styles.emptyIcon}>
                <i className="fa-solid fa-circle-check"></i>
              </div>
              <p>لا يوجد طلاب تجاوزوا الحد المسموح للغياب</p>
            </div>
          ) : (
            /* Student Cards Grid */
            <div className={styles.cardsGrid}>
              {highAbsence.map(st => {
                const pct = Math.min(Math.round(st.absenceCount / 20 * 100), 100);
                return (
                  /* Student Card */
                  <div key={st._id} className={styles.studentCard}>
                    {/* Card Header */}
                    <div className={styles.cardHeader}>
                      <span className={styles.absenceCount}>{st.absenceCount}</span>
                      <div className={`${s.avatar} ${s[avatarColor(st.name)]}`}>{initials(st.name)}</div>
                    </div>

                    {/* Student Info */}
                    <div className={styles.studentName}>{st.name}</div>
                    <div className={styles.studentMeta}>
                      {st.grade} — {st.subject?.name}
                    </div>

                    {/* Absence Percentage */}
                    <div className={styles.percentageRow}>
                      <span className={styles.percentageLabel}>نسبة الغياب</span>
                      <span className={styles.percentageValue}>{pct}%</span>
                    </div>
                    <div className={s.progressBar}>
                      <div className={styles.progressFill} style={{width:`${pct}%`}}></div>
                    </div>

                    {/* Parent Contact */}
                    <div className={styles.contactRow}>
                      <span className={styles.contactLabel}>هاتف ولي الأمر</span>
                      <span className={styles.contactValue}>{st.parentPhone}</span>
                    </div>

                    {/* Alert Button */}
                    <button
                      onClick={() => sendAlert(st)}
                      className={styles.alertButton}
                    >
                      <i className="fa-solid fa-bell" style={{marginLeft: 6}}></i>
                      إرسال تنبيه فوري لولي الأمر
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* Today's Students Tab Content */}
      {tab === 'today' && (
        <div className={s.card}>
          {/* Card Header */}
          <div className={s.cardHeader}>
            <div className={s.cardTitle}>الطلاب المسجلون</div>
            <span className={`${s.badge} ${s.badgeInfo}`}>{todayStudents.length} طالب</span>
          </div>
          
          {/* Students Table */}
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>الطالب</th><th>المادة</th><th>المدرس</th><th>عدد الغيابات</th><th>الحالة</th>
                </tr>
              </thead>
              <tbody>
                {todayStudents.map(st => (
                  <tr key={st._id}>
                    <td>
                      <div className={`${s.flex} ${s.itemsCenter} ${s.gap8}`}>
                        <div className={`${s.avatar} ${s[avatarColor(st.name)]}`} style={{width:30,height:30,fontSize:11}}>
                          {initials(st.name)}
                        </div>
                        <span className={s.fontSemi}>{st.name}</span>
                      </div>
                    </td>
                    <td className={s.textSm}>{st.subject?.name}</td>
                    <td className={s.textSm}>{st.teacher?.name}</td>
                    <td>
                      <span className={`${s.badge} ${st.absenceCount>=3?s.badgeDanger:st.absenceCount>0?s.badgeWarning:s.badgeGray}`}>
                        {st.absenceCount}
                      </span>
                    </td>
                    <td>
                      <span className={`${s.badge} ${st.status==='active'?s.badgeSuccess:s.badgeDanger}`}>
                        {st.status==='active'?'نشط':'موقوف'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}