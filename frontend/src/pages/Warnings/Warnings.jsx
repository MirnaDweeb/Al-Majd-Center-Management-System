import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { getWarnings, resolveWarning, deleteWarning } from '../../services/mainService';
import s from '../../styles/shared.module.css';
import styles from './Warnings.module.css';

const WARNING_TYPES = {
  absence:         { label: 'إنذار غياب',   color: '#EF4444', bg: '#FEF2F2', icon: 'fa-solid fa-ghost' },
  center_payment:  { label: 'إنذار سنتر',   color: '#F59E0B', bg: '#FFFBEB', icon: 'fa-solid fa-school' },
  teacher_payment: { label: 'إنذار مدرس',   color: '#3B82F6', bg: '#EFF6FF', icon: 'fa-solid fa-user' },
};

export default function Warnings() {
  const [warnings, setWarnings] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [total, setTotal]       = useState(0);
  const [tab, setTab]           = useState('all');
  const [page, setPage]         = useState(1);
  const limit = 15;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit, isResolved: 'false' };
      if (tab !== 'all') params.type = tab;
      const res = await getWarnings(params);
      setWarnings(res.data.data);
      setTotal(res.data.pagination.total);
    } catch { toast.error('فشل تحميل الإنذارات'); }
    finally { setLoading(false); }
  }, [tab, page]);

  useEffect(() => { load(); }, [load]);

  const handleResolve = async (id) => {
    try { await resolveWarning(id); toast.success('تم حل الإنذار'); load(); }
    catch { toast.error('فشل العملية'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('حذف هذا الإنذار؟')) return;
    try { await deleteWarning(id); toast.success('تم الحذف'); load(); }
    catch { toast.error('فشل الحذف'); }
  };

  const pages = Math.ceil(total / limit);

  const COLORS = ['bgBlue','bgGreen','bgPurple','bgOrange','bgPink','bgTeal'];
  const avatarColor = (n) => COLORS[n?.charCodeAt(0) % COLORS.length] || 'bgBlue';
  const initials    = (n) => n?.split(' ').slice(0,2).map(c=>c[0]).join('') || '??';

  return (
    <div>
      {/* Header Section */}
      <div className={s.pageHeader}>
        <div>
          <h1 className={s.pageTitle}>الإنذارات والتنبيهات</h1>
          <p className={s.pageSub}>عرض وإدارة جميع الإنذارات الصادرة من النظام</p>
        </div>
        <button className={`${s.btnOutline} ${s.btnSm}`}>
          <i className="fa-solid fa-download" style={{marginLeft: 6}}></i>
          تصدير PDF
        </button>
      </div>

      {/* Tabs Section */}
      <div className={s.tabs}>
        {[
          ['all',            'جميع الإنذارات'],
          ['absence',        'إنذارات غياب'],
          ['center_payment', 'إنذارات السنتر'],
          ['teacher_payment','إنذارات المدرس'],
        ].map(([val, label]) => (
          <button
            key={val}
            className={`${s.tab} ${tab === val ? s.tabActive : ''}`}
            onClick={() => { setTab(val); setPage(1); }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Loading State */}
      {loading ? (
        <div className={s.loading}><div className={s.spinner}></div></div>
      ) : warnings.length === 0 ? (
        /* Empty State */
        <div className={s.emptyState}>
          <div className={styles.emptyIcon}>
            <i className="fa-solid fa-circle-check"></i>
          </div>
          <p>لا توجد إنذارات نشطة</p>
        </div>
      ) : (
        /* Warnings List */
        <div className={styles.warningsList}>
          {warnings.map(w => {
            const wt = WARNING_TYPES[w.type] || WARNING_TYPES.absence;
            return (
              /* Warning Item */
              <div key={w._id} className={styles.warningItem} style={{borderRightColor: wt.color}}>
                {/* Avatar */}
                <div className={`${s.avatar} ${s[avatarColor(w.student?.name)]}`}>
                  {initials(w.student?.name)}
                </div>

                {/* Content */}
                <div className={styles.warningContent}>
                  <div className={styles.warningHeader}>
                    <span className={styles.studentName}>{w.student?.name}</span>
                    <span className={styles.warningType} style={{background: wt.bg, color: wt.color}}>
                      <i className={wt.icon} style={{marginLeft: 4}}></i> {wt.label}
                    </span>
                  </div>

                  <div className={styles.warningMeta}>
                    {w.student?.grade} — {w.student?.subject?.name} — {w.student?.teacher?.name}
                  </div>

                  <div className={styles.warningMessage}>{w.message}</div>

                  <div className={styles.warningFooter}>
                    <span><i className="fa-solid fa-calendar-days" style={{marginLeft: 4}}></i> {new Date(w.createdAt).toLocaleDateString('ar-EG')}</span>
                    {w.metadata?.absenceCount && <span>عدد الغيابات: {w.metadata.absenceCount}</span>}
                  </div>
                </div>

                {/* Actions */}
                <div className={styles.warningActions}>
                  <button
                    className={styles.resolveButton}
                    onClick={() => handleResolve(w._id)}
                    title="تحديد كمحلول"
                  >
                    <i className="fa-solid fa-check" style={{marginLeft: 4}}></i> حل
                  </button>
                  <button
                    className={`${s.actionBtn} ${s.actionBtnDanger}`}
                    onClick={() => handleDelete(w._id)}
                    title="حذف"
                  >
                    <i className="fa-solid fa-trash"></i>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {pages > 1 && (
        <div className={`${s.pagination} ${styles.pagination}`}>
          <span className={s.paginationInfo}>عرض {(page-1)*limit+1}–{Math.min(page*limit,total)} من {total} إنذار</span>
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
  );
}