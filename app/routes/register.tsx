import { useState } from 'react';
import { Link } from 'react-router';
import { IconMail, IconLock, IconEye, IconEyeOff, IconUser, IconBrandGoogle } from '@tabler/icons-react';
import { useColorScheme } from '@dazl/color-scheme/react';
import styles from './auth.module.css';

export function meta() {
  return [{ title: 'Create Account — Novelya' }];
}

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const { resolvedScheme: scheme } = useColorScheme();

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <Link to="/" className={styles.logoLink}>
          <img src={scheme === 'dark' ? '/logo_sombre.png' : '/logo_jour.png'} alt="Novelya" className={styles.logoImg} />
        </Link>
        <h1 className={styles.title}>Create your account</h1>
        <p className={styles.subtitle}>Start your reading journey today</p>

        <button className={styles.socialBtn}>
          <IconBrandGoogle size={18} /> Continue with Google
        </button>

        <div className={styles.divider}><span>or</span></div>

        <form className={styles.form} onSubmit={(e) => e.preventDefault()}>
          <div className={styles.field}>
            <label htmlFor="username" className={styles.label}>Username</label>
            <div className={styles.inputWrapper}>
              <IconUser size={16} className={styles.inputIcon} />
              <input id="username" type="text" placeholder="YourUsername" className={styles.input} autoComplete="username" />
            </div>
          </div>
          <div className={styles.field}>
            <label htmlFor="email" className={styles.label}>Email</label>
            <div className={styles.inputWrapper}>
              <IconMail size={16} className={styles.inputIcon} />
              <input id="email" type="email" placeholder="your@email.com" className={styles.input} autoComplete="email" />
            </div>
          </div>
          <div className={styles.field}>
            <label htmlFor="password" className={styles.label}>Password</label>
            <div className={styles.inputWrapper}>
              <IconLock size={16} className={styles.inputIcon} />
              <input id="password" type={showPassword ? 'text' : 'password'} placeholder="Create a password" className={styles.input} autoComplete="new-password" />
              <button type="button" className={styles.passwordToggle} onClick={() => setShowPassword(!showPassword)} aria-label="Toggle visibility">
                {showPassword ? <IconEyeOff size={16} /> : <IconEye size={16} />}
              </button>
            </div>
          </div>
          <div className={styles.field}>
            <label htmlFor="confirm-password" className={styles.label}>Confirm Password</label>
            <div className={styles.inputWrapper}>
              <IconLock size={16} className={styles.inputIcon} />
              <input id="confirm-password" type="password" placeholder="Confirm your password" className={styles.input} autoComplete="new-password" />
            </div>
          </div>
          <p className={styles.terms}>
            By creating an account, you agree to our{' '}
            <a href="#" className={styles.termsLink}>Terms of Service</a> and{' '}
            <a href="#" className={styles.termsLink}>Privacy Policy</a>.
          </p>
          <button type="submit" className={styles.submitBtn}>Create Account</button>
        </form>

        <p className={styles.switchText}>
          Already have an account?{' '}
          <Link to="/login" className={styles.switchLink}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
