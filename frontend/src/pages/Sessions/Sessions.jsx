import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { getSessions, createSession, deleteSession } from '../../services/mainService';
import { getSubjects, getTeachers } from '../../services/mainService';
import s from '../../styles/shared.module.css';
import styles from './Sessions.module.css';

const statusMap = { active:{label:'جارية الآن',cls:'badgeSuccess'}, upcoming:{label:'لم تبدأ',cls:'badgeInfo'}, finished:{label:'انتهت',cls:'badgeGray'} };

export default function Sessions() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [tab, setTab] = useState('all');
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const load = async () => {
    setLoading(true);
    try {
      const params = { limit: 20 };
      if (tab !== 'all') params.status = tab;
      const res = await getSessions(params);
      setSessions(res.data.data); setTotal(res.data.pagination.total);
    } catch { toast.error('فشل التحميل'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [tab]);
  useEffect(() => {
    Promise.all([getSubjects(), getTeachers()])
      .then(([sub, tr]) => { setSubjects(sub.data.data.subjects); setTeachers(tr.data.data.teachers); })
      .catch(() => {});
  }, []);

  const onSubmit = async (data) => {
    try { await createSession(data); toast.success('تم إضافة الحصة'); setShowModal(false); reset(); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'حدث خطأ'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('حذف هذه الحصة؟')) return;
    try { await deleteSession(id); toast.success('تم الحذف'); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'فشل الحذف'); }
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div>
      {/* Header Section */}
      <div className={s.pageHeader}>
        <div><h1 className={s.pageTitle}>الجدول الدراسي</h1><p className={s.pageSub}>إدارة جميع الحصص الدراسية في المركز</p></div>
        <button className={s.btnPrimary} onClick={()=>{reset({date:today});setShowModal(true);}}>
          <i className="fa-solid fa-plus" style={{marginLeft: 6}}></i>
          إضافة حصة جديدة
        </button>
      </div>

      {/* Tabs Section */}
      <div className={s.tabs}>
        {[['all','جميع الحصص'],['active','جارية الآن'],['upcoming','لم تبدأ'],['finished','انتهت']].map(([val,label])=>(
          <button key={val} className={`${s.tab} ${tab===val?s.tabActive:''}`} onClick={()=>setTab(val)}>{label}</button>
        ))}
      </div>

      {/* Sessions Table */}
      <div className={s.card}>
        {loading ? <div className={s.loading}><div className={s.spinner}></div></div>
        : sessions.length===0 ? (
          /* Empty State */
          <div className={s.emptyState}>
            <i className={`fa-solid fa-calendar-days ${styles.emptyIcon}`}></i>
            <p>لا توجد حصص</p>
          </div>
        )
        : (
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead><tr><th>المادة</th><th>المدرس</th><th>الصف</th><th>التاريخ</th><th>الوقت</th><th>الحضور</th><th>الحالة</th><th>إجراءات</th></tr></thead>
              <tbody>
                {sessions.map(session => {
                  const st = statusMap[session.computedStatus] || statusMap.upcoming;
                  const pct = session.totalEnrolled>0 ? Math.round(session.presentCount/session.totalEnrolled*100) : 0;
                  return (
                    <tr key={session._id} className={styles.sessionRow} style={{borderRightColor: session.computedStatus==='active'?'#10B981':session.computedStatus==='upcoming'?'#3B82F6':'#94A3B8'}}>
                      <td>
                        <div className={`${s.flex} ${s.itemsCenter} ${s.gap8}`}>
                          <div className={styles.subjectBadge} style={{background:session.subject?.color||'#3B82F6'}}>
                            {session.subject?.name?.[0]}
                          </div>
                          <span className={s.fontSemi}>{session.subject?.name}</span>
                        </div>
                      </td>
                      <td className={s.textSm}>{session.teacher?.name}</td>
                      <td><span className={`${s.badge} ${s.badgeGray}`}>{session.grade}</span></td>
                      <td className={s.textSm}>{new Date(session.date).toLocaleDateString('ar-EG')}</td>
                      <td className={`${s.textSm} ${styles.timeText}`}>{session.startTime} - {session.endTime}</td>
                      <td>
                        <div className={`${s.flex} ${s.itemsCenter} ${s.gap8}`}>
                          <div className={`${s.progressBar} ${styles.progressBarSmall}`}>
                            <div className={`${s.progressFill} ${session.computedStatus==='finished'?'':s.progressFillSuccess}`} style={{width:`${pct}%`,background:session.computedStatus==='finished'?'#94A3B8':'#10B981'}}></div>
                          </div>
                          <span className={s.textXs}>{session.presentCount}/{session.totalEnrolled}</span>
                        </div>
                      </td>
                      <td><span className={`${s.badge} ${s[st.cls]}`}>{st.label}</span></td>
                      <td>
                        <div className={s.actionsGroup}>
                          <button className={s.actionBtn}><i className="fa-solid fa-pen"></i></button>
                          <button className={`${s.actionBtn} ${s.actionBtnDanger}`} onClick={()=>handleDelete(session._id)}>
                            <i className="fa-solid fa-trash"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Session Modal */}
      {showModal && (
        <div className={s.overlay} onClick={e=>e.target===e.currentTarget&&setShowModal(false)}>
          <div className={s.modal}>
            {/* Modal Header */}
            <div className={s.modalHeader}>
              <span className={s.modalTitle}>
                <i className="fa-solid fa-calendar-days" style={{marginLeft: 8}}></i>
                إضافة حصة جديدة
              </span>
              <button className={s.actionBtn} onClick={()=>setShowModal(false)}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            
            {/* Modal Form */}
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className={s.modalBody}>
                {/* Subject & Teacher */}
                <div className={s.formRow}>
                  <div className={s.formGroup}><label>المادة *</label><select className={s.formControl} {...register('subject',{required:'مطلوب'})}><option value="">اختر</option>{subjects.map(sub=><option key={sub._id} value={sub._id}>{sub.name}</option>)}</select>{errors.subject&&<span className={s.formError}>{errors.subject.message}</span>}</div>
                  <div className={s.formGroup}><label>المدرس *</label><select className={s.formControl} {...register('teacher',{required:'مطلوب'})}><option value="">اختر</option>{teachers.map(t=><option key={t._id} value={t._id}>{t.name}</option>)}</select>{errors.teacher&&<span className={s.formError}>{errors.teacher.message}</span>}</div>
                </div>
                
                {/* Grade & Date */}
                <div className={s.formRow}>
                  <div className={s.formGroup}><label>الصف *</label><select className={s.formControl} {...register('grade',{required:'مطلوب'})}><option value="">اختر</option>{['الاول الابتدائي ','الثاني الابتدائي', 'الثالث الابتدائي','الرابع الابتدائي','الخامس الابتدائي','السادس الابتدائي','الأول الإعدادي','الثاني الإعدادي','الثالث الإعدادي','الأول الثانوي - علمي','الأول الثانوي - أدبي','الثاني الثانوي - علمي','الثاني الثانوي - أدبي', 'الثالث الثانوي - علمي','الثالث الثانوي - أدبي',].map(g=><option key={g} value={g}>{g}</option>)}</select></div>
                  <div className={s.formGroup}><label>التاريخ *</label><input type="date" className={s.formControl} {...register('date',{required:'مطلوب'})} /></div>
                </div>
                
                {/* Start & End Time */}
                <div className={s.formRow}>
                  <div className={s.formGroup}><label>وقت البداية *</label><input type="time" className={s.formControl} {...register('startTime',{required:'مطلوب'})} /></div>
                  <div className={s.formGroup}><label>وقت النهاية *</label><input type="time" className={s.formControl} {...register('endTime',{required:'مطلوب'})} /></div>
                </div>
              </div>
              
              {/* Modal Footer */}
              <div className={s.modalFooter}>
                <button type="button" className={s.btnOutline} onClick={()=>setShowModal(false)}>إلغاء</button>
                <button type="submit" className={s.btnPrimary} disabled={isSubmitting}>{isSubmitting?'...':'حفظ الحصة'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}