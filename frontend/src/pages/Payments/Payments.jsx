import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { getPayments, updatePayment } from '../../services/mainService';
import { getSubjects, getTeachers } from '../../services/mainService';
import s from '../../styles/shared.module.css';
import styles from './Payments.module.css';

export default function Payments() {
  const [students, setStudents] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('');
  const [teacherFilter, setTeacherFilter] = useState('');
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const limit = 10;

  const buildParams = useCallback(() => {
    const p = { page, limit, search, subject: subjectFilter, teacher: teacherFilter };
    if (tab === 'unpaid_center') p.centerStatus = 'unpaid';
    if (tab === 'unpaid_teacher') p.teacherStatus = 'unpaid';
    return p;
  }, [page, limit, search, subjectFilter, teacherFilter, tab]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getPayments(buildParams());
      setStudents(res.data.data);
      setTotal(res.data.pagination.total);
      setSummary(res.data.summary || {});
    } catch { toast.error('فشل التحميل'); }
    finally { setLoading(false); }
  }, [buildParams]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    Promise.all([getSubjects(), getTeachers()])
      .then(([sub, tr]) => { setSubjects(sub.data.data.subjects); setTeachers(tr.data.data.teachers); })
      .catch(() => {});
  }, []);

  const togglePay = async (studentId, type, current) => {
    const newStatus = current === 'paid' ? 'unpaid' : 'paid';
    try { await updatePayment(studentId, { type, status: newStatus }); load(); toast.success('تم تحديث حالة الدفع'); }
    catch { toast.error('فشل التحديث'); }
  };

  const pages = Math.ceil(total / limit);
  const payBadge = (status, type, studentId) => (
    <button onClick={() => togglePay(studentId, type, status)}
      className={styles.payButton}>
      {status==='paid'
        ? <span className={`${s.badge} ${s.badgeSuccess}`}><i className="fa-solid fa-check" style={{marginLeft: 4}}></i> مدفوع</span>
        : <span className={`${s.badge} ${s.badgeDanger}`}>لم يدفع</span>}
    </button>
  );

  return (
    <div>
      {/* Header Section */}
      <div className={s.pageHeader}>
        <div><h1 className={s.pageTitle}>نظام التحصيل المالي</h1><p className={s.pageSub}>إدارة وتتبع مدفوعات الطلاب بكل سهولة ودقة</p></div>
        <button className={`${s.btnOutline} ${s.btnSm}`}>
          <i className="fa-solid fa-download" style={{marginLeft: 6}}></i>
          تصدير التقرير
        </button>
      </div>

      {/* Summary Cards */}
      <div className={styles.summaryCards}>
        <div className={`${s.card} ${styles.summaryCard} ${styles.summaryCardDanger}`}>
          <div className={styles.summaryCardContent}>
            <div className={s.statLabel}>إجمالي غير الدافعين (السنتر)</div>
            <div className={`${s.statValue} ${s.statDanger}`}>{summary.totalUnpaidCenter || 0} طالب</div>
          </div>
        </div>
        <div className={`${s.card} ${styles.summaryCard} ${styles.summaryCardSuccess}`}>
          <div className={styles.summaryCardContent}>
            <div className={s.statLabel}>إجمالي الدافعين اليوم</div>
            <div className={`${s.statValue} ${s.statSuccess}`}>{summary.totalPaidCenter || 0} طالب</div>
          </div>
        </div>
      </div>

      {/* Tabs Section */}
      <div className={s.tabs}>
        {[['all','جميع الطلاب'],['unpaid_center','غير دافعي السنتر'],['unpaid_teacher','غير دافعي المدرس']].map(([val,label])=>(
          <button key={val} className={`${s.tab} ${tab===val?s.tabActive:''}`} onClick={()=>{setTab(val);setPage(1);}}>{label}</button>
        ))}
      </div>

      {/* Main Card */}
      <div className={s.card}>
        {/* Filters Section */}
        <div className={s.cardHeader}>
          <div className={s.filtersRow}>
            <div className={s.searchBox}>
              <span><i className="fa-solid fa-magnifying-glass"></i></span>
              <input placeholder="بحث باسم الطالب..." value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}} />
            </div>
            <select className={s.filterSelect} value={subjectFilter} onChange={e=>{setSubjectFilter(e.target.value);setPage(1);}}>
              <option value="">كل المواد</option>{subjects.map(sub=><option key={sub._id} value={sub._id}>{sub.name}</option>)}
            </select>
            <select className={s.filterSelect} value={teacherFilter} onChange={e=>{setTeacherFilter(e.target.value);setPage(1);}}>
              <option value="">كل المدرسين</option>{teachers.map(t=><option key={t._id} value={t._id}>{t.name}</option>)}
            </select>
          </div>
        </div>

        {/* Loading State */}
        {loading ? <div className={s.loading}><div className={s.spinner}></div></div>
        : students.length===0 ? (
          /* Empty State */
          <div className={s.emptyState}>
            <i className={`fa-solid fa-credit-card ${styles.emptyIcon}`}></i>
            <p>لا توجد نتائج</p>
          </div>
        )
        : (
          /* Students Table */
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead><tr><th>اسم الطالب</th><th>المادة / المدرس</th><th>دفع السنتر</th><th>دفع المدرس</th><th>آخر دفع</th></tr></thead>
              <tbody>
                {students.map(st => (
                  <tr key={st._id}>
                    <td>
                      <div className={`${s.flex} ${s.itemsCenter} ${s.gap8}`}>
                        <div className={`${s.avatar} ${s.bgBlue}`} style={{fontSize:11}}>
                          {st.name?.split(' ').slice(0,2).map(n=>n[0]).join('')}
                        </div>
                        <div><div className={s.fontSemi}>{st.name}</div><div className={`${s.textXs} ${s.textMuted}`}>كود: {st.code}</div></div>
                      </div>
                    </td>
                    <td><div className={s.fontSemi} style={{fontSize:13}}>{st.subject?.name}</div><div className={`${s.textXs} ${s.textMuted}`}>{st.teacher?.name}</div></td>
                    <td>{payBadge(st.centerPaymentStatus,'center',st._id)}<div className={`${s.textXs} ${s.textMuted} ${styles.feeText}`}>{st.subject?.centerFee} ج.م</div></td>
                    <td>{payBadge(st.teacherPaymentStatus,'teacher',st._id)}<div className={`${s.textXs} ${s.textMuted} ${styles.feeText}`}>{st.subject?.teacherFee} ج.م</div></td>
                    <td className={`${s.textXs} ${s.textMuted}`}>
                      {st.lastCenterPayment ? new Date(st.lastCenterPayment).toLocaleDateString('ar-EG') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className={s.pagination}>
            <span className={s.paginationInfo}>عرض {(page-1)*limit+1}-{Math.min(page*limit,total)} من {total} طالب</span>
            <div className={s.paginationBtns}>
              <button className={`${s.pageBtn} ${page===1?s.pageBtnDisabled:''}`} onClick={()=>setPage(p=>Math.max(1,p-1))}>
                <i className="fa-solid fa-chevron-right"></i>
              </button>
              {Array.from({length:Math.min(5,pages)},(_,i)=>i+1).map(n=>(
                <button key={n} className={`${s.pageBtn} ${page===n?s.pageBtnActive:''}`} onClick={()=>setPage(n)}>{n}</button>
              ))}
              <button className={`${s.pageBtn} ${page===pages?s.pageBtnDisabled:''}`} onClick={()=>setPage(p=>Math.min(pages,p+1))}>
                <i className="fa-solid fa-chevron-left"></i>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}