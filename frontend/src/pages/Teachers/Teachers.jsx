import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { getTeachers, createTeacher, deleteTeacher } from '../../services/mainService';
import { getSubjects } from '../../services/mainService';
import TeacherDetail from '../TeacherDetail/TeacherDetail';
import s from '../../styles/shared.module.css';
import styles from './Teachers.module.css';

const COLORS = ['bgBlue','bgGreen','bgPurple','bgOrange','bgPink','bgTeal'];
const avatarColor = (n) => COLORS[n?.charCodeAt(0) % COLORS.length] || 'bgBlue';
const initials = (n) => n?.split(' ').slice(0,2).map(c=>c[0]).join('') || '??';

export default function Teachers() {
  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [selectedSubjects, setSelectedSubjects] = useState([]);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm();

  const load = async () => {
    setLoading(true);
    try {
      const [tr, sub] = await Promise.all([getTeachers({ search }), getSubjects()]);
      setTeachers(tr.data.data.teachers);
      setSubjects(sub.data.data.subjects);
    } catch { toast.error('فشل التحميل'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [search]);

  const toggleSubject = (id) => setSelectedSubjects(prev =>
    prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
  );

  const onSubmit = async (data) => {
    if (!selectedSubjects.length) { toast.error('اختر مادة على الأقل'); return; }
    try {
      await createTeacher({ ...data, subjects: selectedSubjects });
      toast.success('تم إضافة المدرس'); setShowModal(false); reset(); setSelectedSubjects([]); load();
    } catch (err) { toast.error(err.response?.data?.message || 'حدث خطأ'); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`هل تريد حذف ${name}؟`)) return;
    try { await deleteTeacher(id); toast.success('تم الحذف'); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'فشل الحذف'); }
  };

  if (selectedTeacher) {
    return <TeacherDetail teacherId={selectedTeacher} onBack={() => setSelectedTeacher(null)} />;
  }

  return (
    <div>
      {/* Header Section */}
      <div className={s.pageHeader}>
        <div>
          <h1 className={s.pageTitle}>إدارة المدرسين</h1>
          <p className={s.pageSub}>عرض وإدارة جميع المدرسين في المركز</p>
        </div>
        <button className={s.btnPrimary} onClick={() => { reset(); setSelectedSubjects([]); setShowModal(true); }}>
          <i className="fa-solid fa-plus" style={{marginLeft: 6}}></i>
          إضافة مدرس جديد
        </button>
      </div>

      {/* Search Section */}
      <div className={`${s.card} ${styles.searchCard}`}>
        <div className={s.cardHeader}>
          <div className={`${s.searchBox} ${styles.searchBox}`}>
            <span><i className="fa-solid fa-magnifying-glass"></i></span>
            <input placeholder="بحث باسم المدرس..." value={search} onChange={e=>setSearch(e.target.value)} />
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading ? <div className={s.loading}><div className={s.spinner}></div></div> : (
        /* Teachers Grid */
        <div className={styles.teachersGrid}>
          {teachers.map(t => (
            /* Teacher Card */
            <div key={t._id} className={`${s.card} ${styles.teacherCard}`} onClick={() => setSelectedTeacher(t._id)}>
              <div className={styles.cardContent}>
                {/* Card Header */}
                <div className={`${s.flex} ${s.itemsCenter} ${styles.cardHeader}`}>
                  <div className={`${s.avatar} ${s.avatarLg} ${s[avatarColor(t.name)]}`}>{initials(t.name)}</div>
                  <div>
                    <div className={`${s.fontBold} ${styles.teacherName}`}>{t.name}</div>
                    <div className={`${s.textXs} ${s.textMuted}`}>{t.subjects?.map(sub=>sub.name).join(' • ')}</div>
                  </div>
                </div>
                
                {/* Teacher Details */}
                <div className={styles.teacherDetails}>
                  {[['الطلاب',t.studentsCount||0,''],['الهاتف',t.phone,'ltr']].map(([label,val,dir])=>(
                    <div key={label} className={`${s.flex} ${s.justifyBetween} ${styles.detailRow}`}>
                      <span className={s.textMuted}>{label}</span>
                      <span className={s.fontSemi} style={{direction:dir||'rtl'}}>{val}</span>
                    </div>
                  ))}
                </div>
                
                {/* Subject Badges */}
                <div className={`${s.flex} ${s.gap8} ${styles.badgesContainer}`}>
                  {t.subjects?.map(sub => (
                    <span key={sub._id} className={`${s.badge} ${s.badgeInfo}`}>{sub.name}</span>
                  ))}
                  <span className={`${s.badge} ${t.isActive ? s.badgeSuccess : s.badgeDanger}`}>
                    {t.isActive ? 'نشط' : 'غير نشط'}
                  </span>
                </div>
                
                {/* Card Actions */}
                <div className={`${s.flex} ${s.gap8} ${styles.cardActions}`} onClick={e=>e.stopPropagation()}>
                  <button className={`${s.btnOutline} ${s.btnSm} ${styles.viewBtn}`} onClick={() => setSelectedTeacher(t._id)}>
                    عرض الطلاب
                  </button>
                  <button className={`${s.actionBtn} ${s.actionBtnDanger}`} onClick={() => handleDelete(t._id, t.name)}>
                    <i className="fa-solid fa-trash"></i>
                  </button>
                </div>
              </div>
            </div>
          ))}
          
          {/* Empty State */}
          {teachers.length === 0 && (
            <div className={s.emptyState}>
              <i className={`fa-solid fa-user ${styles.emptyIcon}`}></i>
              <p>لا يوجد مدرسون</p>
            </div>
          )}
        </div>
      )}

      {/* Add Teacher Modal */}
      {showModal && (
        <div className={s.overlay} onClick={e=>e.target===e.currentTarget&&setShowModal(false)}>
          <div className={s.modal}>
            {/* Modal Header */}
            <div className={s.modalHeader}>
              <span className={s.modalTitle}>
                <i className="fa-solid fa-user" style={{marginLeft: 8}}></i>
                إضافة مدرس جديد
              </span>
              <button className={s.actionBtn} onClick={()=>setShowModal(false)}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            
            {/* Modal Form */}
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className={s.modalBody}>
                {/* Name & Phone */}
                <div className={s.formRow}>
                  <div className={s.formGroup}>
                    <label>اسم المدرس *</label>
                    <input className={s.formControl} placeholder="الاسم الكامل" {...register('name',{required:'مطلوب'})} />
                    {errors.name && <span className={s.formError}>{errors.name.message}</span>}
                  </div>
                  <div className={s.formGroup}>
                    <label>رقم الهاتف *</label>
                    <input className={s.formControl} placeholder="01XXXXXXXXX" {...register('phone',{required:'مطلوب'})} />
                    {errors.phone && <span className={s.formError}>{errors.phone.message}</span>}
                  </div>
                </div>
                
                {/* Subjects Selection */}
                <div className={s.formGroup}>
                  <label>المواد التي يدرسها *</label>
                  <div className={styles.subjectsContainer}>
                    {subjects.map(sub => (
                      <button key={sub._id} type="button"
                        className={`${styles.subjectButton} ${selectedSubjects.includes(sub._id) ? styles.subjectButtonActive : ''}`}
                        onClick={() => toggleSubject(sub._id)}>
                        {sub.name}
                      </button>
                    ))}
                  </div>
                  {!subjects.length && <p className={styles.noSubjects}>أضف مواد أولاً من صفحة المواد</p>}
                </div>
              </div>
              
              {/* Modal Footer */}
              <div className={s.modalFooter}>
                <button type="button" className={s.btnOutline} onClick={()=>setShowModal(false)}>إلغاء</button>
                <button type="submit" className={s.btnPrimary} disabled={isSubmitting}>
                  {isSubmitting ? '...' : 'إضافة المدرس'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}