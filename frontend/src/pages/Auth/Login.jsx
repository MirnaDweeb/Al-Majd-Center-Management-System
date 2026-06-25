import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'react-hot-toast';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEnvelope, faLock, faEye, faEyeSlash, faSignInAlt } from '@fortawesome/free-solid-svg-icons';

import { login } from '../../services/authService';
import { useAuth } from '../../store/AuthContext';
import styles from './Login.module.css';

const schema = yup.object({
  email: yup.string().email('البريد الإلكتروني غير صحيح').required('البريد الإلكتروني مطلوب'),
  password: yup.string().min(6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل').required('كلمة المرور مطلوبة'),
});

export default function Login() {
  const { setAdmin } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data) => {
    try {
      const res = await login(data);
      setAdmin(res.data.data.admin);
      toast.success('أهلاً بك ' + res.data.data.admin.name);
      navigate('/');
    } catch (err) {
      const msg = err.response?.data?.message || 'حدث خطأ، حاول مجدداً';
      toast.error(msg);
    }
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        {/* Logo */}
        <div className={styles.logo}>
          <div className={styles.logoIcon}>م</div>
          <div>
            <h1 className={styles.logoTitle}>مركز المجد التعليمي</h1>
            <p className={styles.logoSub}>لوحة إدارة المركز</p>
          </div>
        </div>

        <h2 className={styles.title}>تسجيل الدخول</h2>
        <p className={styles.subtitle}>أدخل بياناتك للوصول إلى لوحة التحكم</p>

        <form onSubmit={handleSubmit(onSubmit)} className={styles.form} noValidate>
          {/* Email */}
          <div className={styles.group}>
            <label className={styles.label}>البريد الإلكتروني</label>
            <div className={styles.inputWrap}>
              <span className={styles.inputIcon}>
                <FontAwesomeIcon icon={faEnvelope} />
              </span>
              <input
                {...register('email')}
                type="email"
                placeholder="admin@almajd.com"
                className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
                autoComplete="email"
              />
            </div>
            {errors.email && <p className={styles.error}>{errors.email.message}</p>}
          </div>

          {/* Password */}
          <div className={styles.group}>
            <label className={styles.label}>كلمة المرور</label>
            <div className={styles.inputWrap}>
              <span className={styles.inputIcon}>
                <FontAwesomeIcon icon={faLock} />
              </span>
              <input
                {...register('password')}
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                className={`${styles.input} ${errors.password ? styles.inputError : ''}`}
                autoComplete="current-password"
              />
              <button
                type="button"
                className={styles.eyeBtn}
                onClick={() => setShowPassword(!showPassword)}
              >
                <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
              </button>
            </div>
            {errors.password && <p className={styles.error}>{errors.password.message}</p>}
          </div>

          <button type="submit" disabled={isSubmitting} className={styles.btn}>
            {isSubmitting ? (
              <span className={styles.spinner}></span>
            ) : (
              <>
                <FontAwesomeIcon icon={faSignInAlt} />
                تسجيل الدخول
              </>
            )}
          </button>
        </form>

        <div className={styles.hint}>
          <span>بيانات التجربة:</span>
          <code>admin@almajd.com / Admin@123456</code>
        </div>
      </div>
    </div>
  );
}