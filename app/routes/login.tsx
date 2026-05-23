import { useState } from 'react';
import { Link } from 'react-router';
import { IconMail, IconLock, IconEye, IconEyeOff } from '@tabler/icons-react';
import { useColorScheme } from '@dazl/color-scheme/react';
import styles from './auth.module.css';

export function meta() {
  return [{ title: 'Sign In — Novelya' }];
}

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const { resolvedScheme: scheme } = useColorScheme();

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <Link to="/" className={styles.logoLink}>
          <img src={scheme === 'dark' ? '/logo_sombre.png' : '/logo_jour.png'} alt="Novelya" className={styles.logoImg} />
        </Link>
        <h1 className={styles.title}>Welcome back</h1>
        <p className={styles.subtitle}>Sign in to continue reading</p>

        <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
          <div className={styles.field}>
            <label htmlFor="email" className={styles.label}>Email</label>
            <div className={styles.inputWrapper}>
              <IconMail size={16} className={styles.inputIcon} />
              <input id="email" type="email" placeholder="your@email.com" className={styles.input} autoComplete="email" />
            </div>
          </div>
          <div className={styles.field}>
            <div className={styles.labelRow}>
              <label htmlFor="password" className={styles.label}>Password</label>
              <Link to="/forgot-password" className={styles.forgotLink}>Forgot password?</Link>
            </div>
            <div className={styles.inputWrapper}>
              <IconLock size={16} className={styles.inputIcon} />
              <input id="password" type={showPassword ? 'text' : 'password'} placeholder="Your password" className={styles.input} autoComplete="current-password" />
              <button type="button" className={styles.passwordToggle} onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility">
                {showPassword ? <IconEyeOff size={16} /> : <IconEye size={16} />}
              </button>
            </div>
          </div>
          <button type="submit" className={styles.submitBtn}>Sign In</button>
        </form>

        <p className={styles.switchText}>
          Don't have an account?{' '}
          <Link to="/register" className={styles.switchLink}>Create account</Link>
        </p>
      </div>
    </div>
  );
}
