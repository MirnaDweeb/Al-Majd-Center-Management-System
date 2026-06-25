import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { getTeacher, updatePayment } from '../../services/mainService';
import s from '../../styles/shared.module.css';
import styles from './TeacherDetail.module.css';

const COLORS = ['bgBlue','bgGreen','bgPurple','bgOrange','bgPink','bgTeal'];
const avatarColor = (n) => COLORS[n?.charCodeAt(0) % COLORS.length] || 'bgBlue';
const initials = (n) => n?.split(' ').slice(0,2).map(c=>c[0]).join('') || '??';

const payBadge = (status) =>
  status === 'paid' ? <span className={`${s.badge} ${s.badgeSuccess}`}>مدفوع</span>
  : <span className={`${s.badge} ${s.badgeDanger}`}>لم يدفع</span>;

export default function TeacherDetail({ teacherId, onBack }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [payFilter, setPayFilter] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await getTeacher(teacherId);
      setData(res.data.data);
    } catch { toast.error('فشل تحميل بيانات المدرس'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [teacherId]);

  const togglePayment = async (studentId, type, current) => {
    try {
      await updatePayment(studentId, { type, status: current === 'paid' ? 'unpaid' : 'paid' });
      load(); toast.success('تم تحديث حالة الدفع');
    } catch { toast.error('فشل التحديث'); }
  };

  if (loading) return <div className={s.loading}><div className={s.spinner}></div></div>;
  if (!data) return <div className={s.emptyState}>لا توجد بيانات</div>;

  const { teacher, students, stats } = data;

  const filtered = students.filter(st => {
    const matchSearch = !search || st.name.toLowerCase().includes(search.toLowerCase());
    const matchPay = !payFilter ||
      (payFilter === 'center_paid' && st.centerPaymentStatus === 'paid') ||
      (payFilter === 'center_unpaid' && st.centerPaymentStatus === 'unpaid') ||
      (payFilter === 'teacher_unpaid' && st.teacherPaymentStatus === 'unpaid');
    return matchSearch && matchPay;
  });

  return (
    <div>
      {/* Breadcrumb */}
      <div className={styles.breadcrumb}>
        <button onClick={onBack} className={styles.breadcrumbButton}>
          المدرسين
        </button>
        <span><i className="fa-solid fa-chevron-left"></i></span>
        <span className={styles.breadcrumbCurrent}>{teacher.name}</span>
      </div>

      {/* Header Section */}
      <div className={s.pageHeader}>
        <div>
          <h1 className={s.pageTitle}>إدارة مادة {teacher.subjects?.[0]?.name} - {teacher.name}</h1>
          <p className={s.pageSub}>عرض وإدارة جميع الطلاب المسجلين في المجموعة الحالية</p>
        </div>
        <div className={s.headerActions}>
          <button className={`${s.btnOutline} ${s.btnSm}`} onClick={onBack}>
            <i className="fa-solid fa-arrow-right" style={{marginLeft: 6}}></i>
            رجوع
          </button>
          <button className={`${s.btnOutline} ${s.btnSm}`}>
            <i className="fa-solid fa-download" style={{marginLeft: 6}}></i>
            تصدير التقرير
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className={s.statsRow}>
        {[
          { label:'إجمالي الطلاب', value:stats.studentsCount, cls:'iconBlue', icon:'fa-solid fa-users' },
          { label:'الغيابات اليوم', value:stats.highAbsence, cls:'iconRed', icon:'fa-solid fa-calendar-days', danger:true },
          { label:'نسبة التحصيل', value:`${Math.round((stats.studentsCount-stats.unpaidTeacher)/Math.max(stats.studentsCount,1)*100)}%`, cls:'iconGreen', icon:'fa-solid fa-money-bill' },
          { label:'لم يدفعوا للسنتر', value:stats.unpaidCenter, cls:'iconAmber', icon:'fa-solid fa-school', danger:stats.unpaidCenter>0 },
        ].map((st,i) => (
          <div key={i} className={s.statCard}>
            <div className={`${s.statIcon} ${s[st.cls]}`}><i className={st.icon}></i></div>
            <div className={s.statLabel}>{st.label}</div>
            <div className={`${s.statValue} ${st.danger?s.statDanger:''}`}>{st.value}</div>
          </div>
        ))}
      </div>

      {/* Students Table */}
      <div className={s.card}>
        {/* Filters Section */}
        <div className={s.cardHeader}>
          <div className={s.filtersRow}>
            <div className={s.searchBox}>
              <span><i className="fa-solid fa-magnifying-glass"></i></span>
              <input placeholder="البحث بالاسم..." value={search} onChange={e=>setSearch(e.target.value)} />
            </div>
            <select className={s.filterSelect} value={payFilter} onChange={e=>setPayFilter(e.target.value)}>
              <option value="">حالة الدفع - الكل</option>
              <option value="center_paid">دفع السنتر <i className="fa-solid fa-check"></i></option>
              <option value="center_unpaid">لم يدفع للسنتر</option>
              <option value="teacher_unpaid">لم يدفع للمدرس</option>
            </select>
            <span className={`${s.textXs} ${styles.filterCount}`}>
              {filtered.length} من {students.length} طالب
            </span>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className={s.emptyState}>لا يوجد طلاب</div>
        ) : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>اسم الطالب والصف</th><th>الغيابات</th><th>الحضور</th>
                  <th>دفع السنتر</th><th>دفع المدرس</th><th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(st => (
                  <tr key={st._id}>
                    <td>
                      <div className={`${s.flex} ${s.itemsCenter} ${s.gap8}`}>
                        <div className={`${s.avatar} ${s[avatarColor(st.name)]}`}>{initials(st.name)}</div>
                        <div>
                          <div className={s.fontSemi}>{st.name}</div>
                          <div className={`${s.textXs} ${s.textMuted}`}>{st.grade}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`${s.badge} ${st.absenceCount>=3?s.badgeDanger:st.absenceCount>0?s.badgeWarning:s.badgeGray}`}>
                        {st.absenceCount}
                      </span>
                    </td>
                    <td>
                      <span className={`${s.badge} ${s.badgeSuccess}`}>
                        <span className={`${s.dot} ${s.dotGreen}`}></span> نشط
                      </span>
                    </td>
                    <td>
                      <button className={styles.payButton}
                        onClick={() => togglePayment(st._id,'center',st.centerPaymentStatus)}>
                        {payBadge(st.centerPaymentStatus)}
                      </button>
                    </td>
                    <td>
                      <button className={styles.payButton}
                        onClick={() => togglePayment(st._id,'teacher',st.teacherPaymentStatus)}>
                        {payBadge(st.teacherPaymentStatus)}
                      </button>
                    </td>
                    <td>
                      <div className={s.actionsGroup}>
                        <button className={s.actionBtn} title="تعديل"><i className="fa-solid fa-pen"></i></button>
                        <button className={s.actionBtn} title="رسالة"><i className="fa-solid fa-envelope"></i></button>
                        <button className={`${s.actionBtn} ${s.actionBtnDanger}`} title="حذف"><i className="fa-solid fa-trash"></i></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}