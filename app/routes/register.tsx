import { useState } from 'react';
import { Form, Link, useActionData } from 'react-router';
import { IconMail, IconLock, IconEye, IconEyeOff } from '@tabler/icons-react';
import { useColorScheme } from '@dazl/color-scheme/react';
import { createUser } from '~/models/novelya.server';
import { createUserSession, redirectIfAuthenticated } from '~/lib/session.server';
import styles from './auth.module.css';

export function meta() {
  return [{ title: 'Create Account — Novelya' }];
}

export async function loader({ request }: { request: Request }) {
  redirectIfAuthenticated(request);
  return null;
}

export async function action({ request }: { request: Request }) {
  const formData = await request.formData();
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const confirm = String(formData.get('confirm-password') ?? '');

  if (!email || !password) {
    return { error: 'Email and password are required.' };
  }

  if (password.length < 8) {
    return { error: 'Password must be at least 8 characters.' };
  }

  if (password !== confirm) {
    return { error: 'Passwords do not match.' };
  }

  try {
    const user = await createUser({ email, password });
    return createUserSession(user.id, '/onboarding');
  } catch (error) {
    if (error instanceof Error && error.message === 'EMAIL_ALREADY_EXISTS') {
      return { error: 'This email already has an account.' };
    }
    throw error;
  }
}

export default function RegisterPage() {
  const actionData = useActionData<typeof action>();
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

        <Form className={styles.form} method="post">
          <p className={styles.terms}>Your username is generated automatically and stays unique forever.</p>
          <div className={styles.field}>
            <label htmlFor="email" className={styles.label}>Email</label>
            <div className={styles.inputWrapper}>
              <IconMail size={16} className={styles.inputIcon} />
              <input id="email" name="email" type="email" placeholder="your@email.com" className={styles.input} autoComplete="email" required />
            </div>
          </div>
          <div className={styles.field}>
            <label htmlFor="password" className={styles.label}>Password</label>
            <div className={styles.inputWrapper}>
              <IconLock size={16} className={styles.inputIcon} />
              <input id="password" name="password" type={showPassword ? 'text' : 'password'} placeholder="Create a password" className={styles.input} autoComplete="new-password" required minLength={8} />
              <button type="button" className={styles.passwordToggle} onClick={() => setShowPassword(!showPassword)} aria-label="Toggle visibility">
                {showPassword ? <IconEyeOff size={16} /> : <IconEye size={16} />}
              </button>
            </div>
          </div>
          <div className={styles.field}>
            <label htmlFor="confirm-password" className={styles.label}>Confirm Password</label>
            <div className={styles.inputWrapper}>
              <IconLock size={16} className={styles.inputIcon} />
              <input id="confirm-password" name="confirm-password" type="password" placeholder="Confirm your password" className={styles.input} autoComplete="new-password" required minLength={8} />
            </div>
          </div>
          {actionData?.error && <p className={styles.terms}>{actionData.error}</p>}
          <p className={styles.terms}>
            By creating an account, you agree to our{' '}
            <Link to="/settings" className={styles.termsLink}>Terms of Service</Link> and{' '}
            <Link to="/settings" className={styles.termsLink}>Privacy Policy</Link>.
          </p>
          <button type="submit" className={styles.submitBtn}>Create Account</button>
        </Form>

        <p className={styles.switchText}>
          Already have an account?{' '}
          <Link to="/login" className={styles.switchLink}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}
