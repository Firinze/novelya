import { useState } from 'react';
import { Link } from 'react-router';
import { IconMail, IconChevronLeft, IconCheck } from '@tabler/icons-react';
import { useColorScheme } from '@dazl/color-scheme/react';
import styles from './auth.module.css';

export function meta() {
  return [{ title: 'Forgot Password — Novelya' }];
}

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const { resolvedScheme: scheme } = useColorScheme();

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <Link to="/" className={styles.logoLink}>
          <img src={scheme === 'dark' ? '/logo_sombre.png' : '/logo_jour.png'} alt="Novelya" className={styles.logoImg} />
        </Link>

        {sent ? (
          <>
            <div className={styles.successIcon}><IconCheck size={28} /></div>
            <h1 className={styles.title}>Check your email</h1>
            <p className={styles.subtitle}>We've sent a password reset link to your email address.</p>
            <Link to="/login" className={styles.submitBtn} style={{ textAlign: 'center', textDecoration: 'none' }}>Back to Sign In</Link>
          </>
        ) : (
          <>
            <Link to="/login" className={styles.backLink}><IconChevronLeft size={16} /> Back to Sign In</Link>
            <h1 className={styles.title}>Forgot your password?</h1>
            <p className={styles.subtitle}>Enter your email and we'll send you a reset link.</p>
            <form className={styles.form} onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
              <div className={styles.field}>
                <label htmlFor="email" className={styles.label}>Email</label>
                <div className={styles.inputWrapper}>
                  <IconMail size={16} className={styles.inputIcon} />
                  <input id="email" type="email" placeholder="your@email.com" className={styles.input} autoComplete="email" />
                </div>
              </div>
              <button type="submit" className={styles.submitBtn}>Send Reset Link</button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
