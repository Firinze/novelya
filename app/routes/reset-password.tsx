import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { IconLock, IconEye, IconEyeOff } from '@tabler/icons-react';
import { useColorScheme } from '@dazl/color-scheme/react';
import styles from './auth.module.css';

export function meta() {
  return [{ title: 'Reset Password — Novelya' }];
}

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const { resolvedScheme: scheme } = useColorScheme();

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <Link to="/" className={styles.logoLink}>
          <img src={scheme === 'dark' ? '/logo_sombre.png' : '/logo_jour.png'} alt="Novelya" className={styles.logoImg} />
        </Link>
        <h1 className={styles.title}>Set new password</h1>
        <p className={styles.subtitle}>Choose a strong password for your account.</p>
        <form className={styles.form} onSubmit={(e) => { e.preventDefault(); navigate('/login'); }}>
          <div className={styles.field}>
            <label htmlFor="password" className={styles.label}>New Password</label>
            <div className={styles.inputWrapper}>
              <IconLock size={16} className={styles.inputIcon} />
              <input id="password" type={show ? 'text' : 'password'} placeholder="New password" className={styles.input} />
              <button type="button" className={styles.passwordToggle} onClick={() => setShow(!show)} aria-label="Toggle">
                {show ? <IconEyeOff size={16} /> : <IconEye size={16} />}
              </button>
            </div>
          </div>
          <div className={styles.field}>
            <label htmlFor="confirm" className={styles.label}>Confirm Password</label>
            <div className={styles.inputWrapper}>
              <IconLock size={16} className={styles.inputIcon} />
              <input id="confirm" type="password" placeholder="Confirm password" className={styles.input} />
            </div>
          </div>
          <button type="submit" className={styles.submitBtn}>Reset Password</button>
        </form>
      </div>
    </div>
  );
}
