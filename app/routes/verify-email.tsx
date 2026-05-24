import { useState } from 'react';
import { Link } from 'react-router';
import { IconMail, IconRefresh } from '@tabler/icons-react';
import { useColorScheme } from '@dazl/color-scheme/react';
import styles from './auth.module.css';

export function meta() {
  return [{ title: 'Verify Email — Novelya' }];
}

export default function VerifyEmailPage() {
  const { resolvedScheme: scheme } = useColorScheme();
  const [resent, setResent] = useState(false);
  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <Link to="/" className={styles.logoLink}>
          <img src={scheme === 'dark' ? '/logo_sombre.png' : '/logo_jour.png'} alt="Novelya" className={styles.logoImg} />
        </Link>
        <div className={styles.successIcon}><IconMail size={28} /></div>
        <h1 className={styles.title}>Verify your email</h1>
        <p className={styles.subtitle}>
          We sent a verification link to your email. Please check your inbox and click the link to activate your account.
        </p>
        <button className={styles.submitBtn} onClick={() => setResent(true)}>
          <IconRefresh size={16} /> {resent ? 'Email Sent' : 'Resend Email'}
        </button>
        <p className={styles.switchText}>
          Wrong email? <Link to="/register" className={styles.switchLink}>Go back</Link>
        </p>
      </div>
    </div>
  );
}
