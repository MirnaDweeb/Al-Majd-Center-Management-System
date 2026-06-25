import { useState } from 'react';
import { toast } from 'react-hot-toast';
import s from '../../styles/shared.module.css';
import styles from './Reports.module.css';

const REPORTS = [
  { id: 'unpaid_center',  title: 'غير دافعي السنتر',     desc: 'قائمة بجميع الطلاب الذين لم يسددوا رسوم السنتر',       icon: 'fa-solid fa-school', color: '#EF4444', bg: '#FEF2F2', border: '#FECACA' },
  { id: 'unpaid_teacher', title: 'غير دافعي المدرس',     desc: 'قائمة بجميع الطلاب الذين لم يسددوا رسوم المدرس',       icon: 'fa-solid fa-user', color: '#F59E0B', bg: '#FFFBEB', border: '#FCD34D' },
  { id: 'high_absence',   title: 'كثيري الغياب',          desc: 'الطلاب الذين تجاوزوا الحد المسموح للغياب',              icon: 'fa-solid fa-ghost', color: '#EF4444', bg: '#FEF2F2', border: '#FECACA' },
  { id: 'warnings',       title: 'تقرير الإنذارات',       desc: 'تقرير شامل بجميع الإنذارات الصادرة من النظام',          icon: 'fa-solid fa-triangle-exclamation', color: '#8B5CF6', bg: '#F5F3FF', border: '#DDD6FE' },
  { id: 'teacher',        title: 'تقرير كل مدرس',        desc: 'تقرير مفصل لكل مدرس وطلابه ومدفوعاتهم وحضورهم',        icon: 'fa-solid fa-clipboard', color: '#2563EB', bg: '#EFF6FF', border: '#BFDBFE' },
  { id: 'subject',        title: 'تقرير مادة معينة',     desc: 'تقرير تفصيلي لمادة دراسية محددة',                       icon: 'fa-solid fa-book', color: '#2563EB', bg: '#EFF6FF', border: '#BFDBFE' },
  { id: 'attendance',     title: 'تقرير الحضور والغياب', desc: 'تقرير تفصيلي لجميع سجلات الحضور والغياب',               icon: 'fa-solid fa-circle-check', color: '#10B981', bg: '#ECFDF5', border: '#A7F3D0' },
  { id: 'payments',       title: 'تقرير المدفوعات',      desc: 'تقرير مالي شامل لجميع المدفوعات والمتأخرات',            icon: 'fa-solid fa-money-bill', color: '#10B981', bg: '#ECFDF5', border: '#A7F3D0' },
];

export default function Reports() {
  const [generating, setGenerating] = useState(null);

  const handleExport = async (reportId, title) => {
    setGenerating(reportId);
    try {
      // Simulate PDF generation (in production this calls a real endpoint)
      await new Promise(r => setTimeout(r, 1500));
      toast.success(`✅ تم إنشاء تقرير "${title}" بنجاح`);
    } catch {
      toast.error('فشل إنشاء التقرير');
    } finally {
      setGenerating(null);
    }
  };

  return (
    <div>
      {/* Header Section */}
      <div className={s.pageHeader}>
        <div>
          <h1 className={s.pageTitle}>التقارير</h1>
          <p className={s.pageSub}>تصدير وطباعة تقارير شاملة عن المركز</p>
        </div>
      </div>

      {/* Info Banner */}
      <div className={styles.infoBanner}>
        <span className={styles.infoIcon}><i className="fa-solid fa-circle-info"></i></span>
        <div>
          <div className={styles.infoTitle}>جميع التقارير جاهزة للطباعة</div>
          <div className={styles.infoSub}>يتم إنشاء ملفات PDF تلقائياً بتنسيق احترافي</div>
        </div>
      </div>

      {/* Reports Grid */}
      <div className={styles.reportsGrid}>
        {REPORTS.map(r => (
          /* Report Card */
          <div key={r.id} className={styles.reportCard} style={{borderColor: r.border}}>
            {/* Icon + Title */}
            <div className={styles.cardHeader}>
              <div className={styles.cardIcon} style={{background: r.bg}}>
                <i className={r.icon}></i>
              </div>
              <div>
                <div className={styles.cardTitle}>{r.title}</div>
                <div className={styles.cardDesc}>{r.desc}</div>
              </div>
            </div>

            {/* Export Button */}
            <button
              disabled={generating === r.id}
              onClick={() => handleExport(r.id, r.title)}
              className={styles.exportButton}
              style={{
                background: generating === r.id ? r.bg : r.bg,
                color: r.color,
                borderColor: r.border,
                opacity: generating === r.id ? 0.7 : 1,
              }}>
              {generating === r.id ? (
                <>
                  <span className={styles.spinner} style={{borderColor: `${r.color}40`, borderTopColor: r.color}}></span>
                  جار الإنشاء...
                </>
              ) : (
                <><i className="fa-solid fa-download" style={{marginLeft: 6}}></i> تصدير PDF</>
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}