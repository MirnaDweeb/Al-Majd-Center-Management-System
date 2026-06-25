// ═══════════════════════════════════════════════════════════
// Subjects Page
// ═══════════════════════════════════════════════════════════
import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { getSubjects, createSubject, deleteSubject } from '../../services/mainService';
import { getTeachers } from '../../services/mainService';
import s from '../../styles/shared.module.css';
import styles from './Subjects.module.css';

const SUBJECT_COLORS = ['#3B82F6','#8B5CF6','#10B981','#F59E0B','#EF4444','#14B8A6','#EC4899','#6366F1'];

export default function Subjects() {
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const load = async () => {
    setLoading(true);
    try {
      const [sub, tr] = await Promise.all([getSubjects(), getTeachers()]);
      setSubjects(sub.data.data.subjects);
      setTeachers(tr.data.data.teachers);
    } catch { toast.error('فشل التحميل'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const onSubmit = async (data) => {
    const color = SUBJECT_COLORS[Math.floor(Math.random() * SUBJECT_COLORS.length)];
    try { await createSubject({ ...data, color }); toast.success('تم إضافة المادة'); setShowModal(false); reset(); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'حدث خطأ'); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`حذف مادة "${name}"؟`)) return;
    try { await deleteSubject(id); toast.success('تم الحذف'); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'فشل الحذف'); }
  };

  return (
    <div>
      {/* Header Section */}
      <div className={s.pageHeader}>
        <div><h1 className={s.pageTitle}>إدارة المواد</h1><p className={s.pageSub}>عرض وإدارة جميع المواد الدراسية في المركز</p></div>
        <button className={s.btnPrimary} onClick={() => { reset(); setShowModal(true); }}>
          <i className="fa-solid fa-plus" style={{marginLeft: 6}}></i>
          إضافة مادة جديدة
        </button>
      </div>

      {/* Loading State */}
      {loading ? <div className={s.loading}><div className={s.spinner}></div></div> : (
        /* Subjects Grid */
        <div className={styles.subjectsGrid}>
          {subjects.map(sub => (
            /* Subject Card */
            <div key={sub._id} className={`${s.card} ${styles.subjectCard}`}>
              <div className={styles.cardContent}>
                {/* Card Header */}
                <div className={`${s.flex} ${s.itemsCenter} ${styles.cardHeader}`}>
                  <div className={styles.subjectInitial} style={{background:sub.color||'#3B82F6'}}>
                    {sub.name?.[0]}
                  </div>
                  <div>
                    <div className={`${s.fontBold} ${styles.subjectName}`}>{sub.name}</div>
                    <div className={`${s.textXs} ${s.textMuted}`}>{sub.teacher?.name}</div>
                  </div>
                </div>
                
                {/* Subject Details */}
                <div className={styles.subjectDetails}>
                  {[['الطلاب المسجلون',`${sub.studentsCount||0} طالب`],['رسوم السنتر',`${sub.centerFee} ج.م`],['رسوم المدرس',`${sub.teacherFee} ج.م`],['المرحلة',sub.level]].map(([l,v])=>(
                    <div key={l} className={`${s.flex} ${s.justifyBetween} ${styles.detailRow}`}>
                      <span className={s.textMuted}>{l}</span>
                      <span className={s.fontSemi}>{v}</span>
                    </div>
                  ))}
                </div>
                
                {/* Card Footer */}
                <div className={`${s.flex} ${s.gap8} ${styles.cardFooter}`}>
                  <span className={`${s.badge} ${sub.isActive?s.badgeSuccess:s.badgeDanger}`}>{sub.isActive?'نشط':'متوقف'}</span>
                  <button className={`${s.actionBtn} ${s.actionBtnDanger} ${styles.deleteBtn}`} onClick={()=>handleDelete(sub._id,sub.name)}>
                    <i className="fa-solid fa-trash"></i>
                  </button>
                </div>
              </div>
            </div>
          ))}
          
          {/* Empty State */}
          {subjects.length === 0 && (
            <div className={s.emptyState}>
              <i className={`fa-solid fa-book ${styles.emptyIcon}`}></i>
              <p>لا توجد مواد</p>
            </div>
          )}
        </div>
      )}

      {/* Add Subject Modal */}
      {showModal && (
        <div className={s.overlay} onClick={e=>e.target===e.currentTarget&&setShowModal(false)}>
          <div className={s.modal}>
            {/* Modal Header */}
            <div className={s.modalHeader}>
              <span className={s.modalTitle}>
                <i className="fa-solid fa-book" style={{marginLeft: 8}}></i>
                إضافة مادة جديدة
              </span>
              <button className={s.actionBtn} onClick={()=>setShowModal(false)}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            
            {/* Modal Form */}
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className={s.modalBody}>
                {/* Subject Name & Teacher */}
                <div className={s.formRow}>
                  <div className={s.formGroup}><label>اسم المادة *</label><input className={s.formControl} placeholder="مثال: الفيزياء" {...register('name',{required:'مطلوب'})} />{errors.name&&<span className={s.formError}>{errors.name.message}</span>}</div>
                  <div className={s.formGroup}><label>المدرس المسؤول *</label><select className={s.formControl} {...register('teacher',{required:'مطلوب'})}><option value="">اختر المدرس</option>{teachers.map(t=><option key={t._id} value={t._id}>{t.name}</option>)}</select>{errors.teacher&&<span className={s.formError}>{errors.teacher.message}</span>}</div>
                </div>
                
                {/* Fees */}
                <div className={s.formRow}>
                  <div className={s.formGroup}><label>رسوم السنتر (ج.م) *</label><input type="number" className={s.formControl} placeholder="50" {...register('centerFee',{required:'مطلوب',min:{value:0,message:'يجب أن تكون 0 أو أكثر'}})} />{errors.centerFee&&<span className={s.formError}>{errors.centerFee.message}</span>}</div>
                  <div className={s.formGroup}><label>رسوم المدرس (ج.م) *</label><input type="number" className={s.formControl} placeholder="150" {...register('teacherFee',{required:'مطلوب',min:{value:0,message:'يجب أن تكون 0 أو أكثر'}})} />{errors.teacherFee&&<span className={s.formError}>{errors.teacherFee.message}</span>}</div>
                </div>
                
                {/* Level */}
                <div className={s.formGroup}><label>المرحلة الدراسية</label><select className={s.formControl} {...register('level')}><option value="ثانوي">ثانوي</option><option value="إعدادي">إعدادي</option><option value="ابتدائي">ابتدائي</option></select></div>
              </div>
              
              {/* Modal Footer */}
              <div className={s.modalFooter}>
                <button type="button" className={s.btnOutline} onClick={()=>setShowModal(false)}>إلغاء</button>
                <button type="submit" className={s.btnPrimary} disabled={isSubmitting}>{isSubmitting?'...':'إضافة المادة'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}