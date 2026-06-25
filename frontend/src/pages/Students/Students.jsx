import { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { getStudents, createStudent, updateStudent, deleteStudent, updatePayment } from '../../services/mainService';
import { getTeachers } from '../../services/mainService';
import { getSubjects } from '../../services/mainService';
import s from '../../styles/shared.module.css';
import styles from './Students.module.css';

const GRADES = ['الاول الابتدائي ','الثاني الابتدائي','الثالث الابتدائي','الرابع الابتدائي','الخامس الابتدائي','السادس الابتدائي','الثالث الاعدادي','الثاني الاعدادي','الاول الاعدادي ','الأول الثانوي - علمي','الأول الثانوي - أدبي','الثاني الثانوي - علمي','الثاني الثانوي - أدبي','الثالث الثانوي - علمي','الثالث الثانوي - أدبي'];
const COLORS = ['bgBlue','bgGreen','bgPurple','bgOrange','bgPink','bgTeal','bgRed','bgIndigo'];

const avatarColor = (name) => COLORS[name?.charCodeAt(0) % COLORS.length] || 'bgBlue';
const initials = (name) => name?.split(' ').slice(0,2).map(n=>n[0]).join('') || '??';

const payBadge = (status) =>
  status === 'paid'    ? <span className={`${s.badge} ${s.badgeSuccess}`}>مدفوع</span>
  : status === 'partial' ? <span className={`${s.badge} ${s.badgeWarning}`}>جزئي</span>
  :                         <span className={`${s.badge} ${s.badgeDanger}`}>لم يدفع</span>;

export default function Students() {
  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [gradeFilter, setGradeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const limit = 10;

  const { register, handleSubmit, reset, watch, setValue, formState: { errors, isSubmitting } } = useForm();
  const watchTeacher = watch('teacher');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getStudents({ page, limit, search, grade: gradeFilter, status: statusFilter });
      setStudents(res.data.data);
      setTotal(res.data.pagination.total);
    } catch { toast.error('فشل تحميل بيانات الطلاب'); }
    finally { setLoading(false); }
  }, [page, search, gradeFilter, statusFilter]);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    getTeachers().then(r => setTeachers(r.data.data.teachers)).catch(() => {});
    getSubjects().then(r => setSubjects(r.data.data.subjects)).catch(() => {});
  }, []);

  // Auto-fill subject when teacher changes
  useEffect(() => {
    if (watchTeacher) {
      const t = teachers.find(t => t._id === watchTeacher);
      if (t?.subjects?.length) setValue('subject', t.subjects[0]._id);
    }
  }, [watchTeacher, teachers, setValue]);

  const openAdd = () => { setEditing(null); reset({}); setShowModal(true); };
  const openEdit = (st) => { setEditing(st); reset({ name: st.name, phone: st.phone, parentName: st.parentName, parentPhone: st.parentPhone, grade: st.grade, teacher: st.teacher?._id, subject: st.subject?._id }); setShowModal(true); };

  const onSubmit = async (data) => {
    try {
      if (editing) { await updateStudent(editing._id, data); toast.success('تم تحديث الطالب'); }
      else { await createStudent(data); toast.success('تم إضافة الطالب بنجاح'); }
      setShowModal(false); load();
    } catch (err) { toast.error(err.response?.data?.message || 'حدث خطأ'); }
  };

  const handleDelete = async () => {
    try { await deleteStudent(deleting._id); toast.success('تم حذف الطالب'); setDeleting(null); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'فشل الحذف'); }
  };

  const togglePayment = async (studentId, type, current) => {
    const newStatus = current === 'paid' ? 'unpaid' : 'paid';
    try { await updatePayment(studentId, { type, status: newStatus }); load(); toast.success('تم تحديث حالة الدفع'); }
    catch { toast.error('فشل تحديث الدفع'); }
  };

  const selectedTeacherSubject = teachers.find(t => t._id === watchTeacher)?.subjects?.[0];
  const pages = Math.ceil(total / limit);

  return (
    <div>
      {/* Header Section */}
      <div className={s.pageHeader}>
        <div>
          <h1 className={s.pageTitle}>إدارة الطلاب</h1>
          <p className={s.pageSub}>عرض وإدارة جميع الطلاب المسجلين في المركز</p>
        </div>
        <div className={s.headerActions}>
          <button className={`${s.btnOutline} ${s.btnSm}`}>
            <i className="fa-solid fa-download" style={{marginLeft: 6}}></i>
            تصدير PDF
          </button>
          <button className={s.btnPrimary} onClick={openAdd}>
            <i className="fa-solid fa-plus" style={{marginLeft: 6}}></i>
            إضافة طالب
          </button>
        </div>
      </div>

      {/* Filters Section */}
      <div className={s.card}>
        <div className={s.cardHeader}>
          <div className={s.filtersRow}>
            <div className={s.searchBox}>
              <span><i className="fa-solid fa-magnifying-glass"></i></span>
              <input placeholder="بحث بالاسم أو الكود..." value={search}
                onChange={e => { setSearch(e.target.value); setPage(1); }} />
            </div>
            <select className={s.filterSelect} value={gradeFilter} onChange={e => { setGradeFilter(e.target.value); setPage(1); }}>
              <option value="">جميع الصفوف</option>
              {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
            <select className={s.filterSelect} value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}>
              <option value="">كل الحالات</option>
              <option value="active">نشط</option>
              <option value="suspended">موقوف</option>
            </select>
          </div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className={s.loading}><div className={s.spinner}></div></div>
        ) : students.length === 0 ? (
          /* Empty State */
          <div className={s.emptyState}>
            <i className={`fa-solid fa-book ${styles.emptyIcon}`}></i>
            <p>لا يوجد طلاب</p>
          </div>
        ) : (
          /* Students Table */
          <div className={s.tableWrap}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>الطالب</th><th>الصف</th><th>المادة / المدرس</th>
                  <th>هاتف ولي الأمر</th><th>دفع السنتر</th><th>دفع المدرس</th>
                  <th>الغيابات</th><th>الحالة</th><th>إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {students.map(st => (
                  <tr key={st._id}>
                    <td>
                      <div className={`${s.flex} ${s.itemsCenter} ${s.gap8}`}>
                        <div className={`${s.avatar} ${s[avatarColor(st.name)]}`}>{initials(st.name)}</div>
                        <div>
                          <div className={s.fontSemi}>{st.name}</div>
                          <div className={`${s.textXs} ${s.textMuted}`}>كود: {st.code}</div>
                        </div>
                      </div>
                    </td>
                    <td className={s.textSm}>{st.grade}</td>
                    <td>
                      <div className={s.fontSemi} style={{fontSize:13}}>{st.subject?.name}</div>
                      <div className={`${s.textXs} ${s.textMuted}`}>{st.teacher?.name}</div>
                    </td>
                    <td className={`${s.textSm} ${styles.parentPhone}`}>{st.parentPhone}</td>
                    <td>
                      <button onClick={() => togglePayment(st._id, 'center', st.centerPaymentStatus)}
                        className={styles.payButton}>
                        {payBadge(st.centerPaymentStatus)}
                      </button>
                    </td>
                    <td>
                      <button onClick={() => togglePayment(st._id, 'teacher', st.teacherPaymentStatus)}
                        className={styles.payButton}>
                        {payBadge(st.teacherPaymentStatus)}
                      </button>
                    </td>
                    <td>
                      <span className={`${s.badge} ${st.absenceCount >= 3 ? s.badgeDanger : st.absenceCount > 0 ? s.badgeWarning : s.badgeGray}`}>
                        {st.absenceCount}
                      </span>
                    </td>
                    <td>
                      <span className={`${s.badge} ${st.status === 'active' ? s.badgeSuccess : s.badgeDanger}`}>
                        {st.status === 'active' ? 'نشط' : 'موقوف'}
                      </span>
                    </td>
                    <td>
                      <div className={s.actionsGroup}>
                        <button className={s.actionBtn} onClick={() => openEdit(st)} title="تعديل">
                          <i className="fa-solid fa-pen"></i>
                        </button>
                        <button className={`${s.actionBtn} ${s.actionBtnDanger}`} onClick={() => setDeleting(st)} title="حذف">
                          <i className="fa-solid fa-trash"></i>
                        </button>
                      </div>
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
            <span className={s.paginationInfo}>عرض {(page-1)*limit+1}-{Math.min(page*limit,total)} من أصل {total} طالب</span>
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

      {/* Add / Edit Modal */}
      {showModal && (
        <div className={s.overlay} onClick={e=>e.target===e.currentTarget&&setShowModal(false)}>
          <div className={s.modal}>
            {/* Modal Header */}
            <div className={s.modalHeader}>
              <span className={s.modalTitle}>
                {editing ? (
                  <><i className="fa-solid fa-pen" style={{marginLeft: 8}}></i> تعديل بيانات الطالب</>
                ) : (
                  <><i className="fa-solid fa-user" style={{marginLeft: 8}}></i> إضافة طالب جديد</>
                )}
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
                    <label>اسم الطالب رباعي *</label>
                    <input className={s.formControl} placeholder="محمد علي حسن أحمد" {...register('name',{required:'مطلوب'})} />
                    {errors.name && <span className={s.formError}>{errors.name.message}</span>}
                  </div>
                  <div className={s.formGroup}>
                    <label>رقم الهاتف</label>
                    <input className={s.formControl} placeholder="01XXXXXXXXX" {...register('phone')} />
                  </div>
                </div>
                
                {/* Parent Name & Phone */}
                <div className={s.formRow}>
                  <div className={s.formGroup}>
                    <label>اسم ولي الأمر *</label>
                    <input className={s.formControl} placeholder="اسم ولي الأمر" {...register('parentName',{required:'مطلوب'})} />
                    {errors.parentName && <span className={s.formError}>{errors.parentName.message}</span>}
                  </div>
                  <div className={s.formGroup}>
                    <label>رقم ولي الأمر *</label>
                    <input className={s.formControl} placeholder="01XXXXXXXXX" {...register('parentPhone',{required:'مطلوب'})} />
                    {errors.parentPhone && <span className={s.formError}>{errors.parentPhone.message}</span>}
                  </div>
                </div>
                
                {/* Grade & Teacher */}
                <div className={s.formRow}>
                  <div className={s.formGroup}>
                    <label>الصف الدراسي *</label>
                    <select className={s.formControl} {...register('grade',{required:'مطلوب'})}>
                      <option value="">اختر الصف</option>
                      {GRADES.map(g=><option key={g} value={g}>{g}</option>)}
                    </select>
                    {errors.grade && <span className={s.formError}>{errors.grade.message}</span>}
                  </div>
                  <div className={s.formGroup}>
                    <label>المدرس المسؤول *</label>
                    <select className={s.formControl} {...register('teacher',{required:'مطلوب'})}>
                      <option value="">اختر المدرس</option>
                      {teachers.map(t=><option key={t._id} value={t._id}>{t.name}</option>)}
                    </select>
                    {errors.teacher && <span className={s.formError}>{errors.teacher.message}</span>}
                  </div>
                </div>
                
                {/* Auto-filled Subject Notice */}
                {selectedTeacherSubject && (
                  <div className={styles.subjectNotice}>
                    <span className={styles.subjectNoticeIcon}><i className="fa-solid fa-sparkles"></i></span>
                    <div>
                      <div className={styles.subjectNoticeTitle}>المادة المرتبطة تلقائياً: {selectedTeacherSubject.name}</div>
                      <div className={styles.subjectNoticeDesc}>سيتم ربط الطالب بهذه المادة بناءً على المدرس المختار</div>
                    </div>
                  </div>
                )}
                
                {/* Manual Subject Selection */}
                {!selectedTeacherSubject && (
                  <div className={s.formGroup}>
                    <label>المادة *</label>
                    <select className={s.formControl} {...register('subject',{required:'مطلوب'})}>
                      <option value="">اختر المادة</option>
                      {subjects.map(sub=><option key={sub._id} value={sub._id}>{sub.name}</option>)}
                    </select>
                    {errors.subject && <span className={s.formError}>{errors.subject.message}</span>}
                  </div>
                )}
              </div>
              
              {/* Modal Footer */}
              <div className={s.modalFooter}>
                <button type="button" className={s.btnOutline} onClick={()=>setShowModal(false)}>إلغاء</button>
                <button type="submit" className={s.btnPrimary} disabled={isSubmitting}>
                  {isSubmitting ? '...' : editing ? 'حفظ التعديلات' : 'إضافة الطالب'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleting && (
        <div className={s.overlay} onClick={e=>e.target===e.currentTarget&&setDeleting(null)}>
          <div className={`${s.modal} ${styles.deleteModal}`}>
            {/* Modal Header */}
            <div className={s.modalHeader}>
              <span className={s.modalTitle}>
                <i className="fa-solid fa-triangle-exclamation" style={{marginLeft: 8}}></i>
                تأكيد الحذف
              </span>
              <button className={s.actionBtn} onClick={()=>setDeleting(null)}>
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>
            
            {/* Modal Body */}
            <div className={s.modalBody}>
              <p className={styles.deleteText}>هل أنت متأكد من حذف الطالب <strong>{deleting.name}</strong>؟</p>
              <p className={styles.deleteWarning}>هذا الإجراء لا يمكن التراجع عنه.</p>
            </div>
            
            {/* Modal Footer */}
            <div className={s.modalFooter}>
              <button className={s.btnOutline} onClick={()=>setDeleting(null)}>إلغاء</button>
              <button className={s.btnDanger} onClick={handleDelete}>تأكيد الحذف</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}