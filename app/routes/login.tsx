import { useState } from 'react';
import { Form, Link, useActionData, useSearchParams } from 'react-router';
import { IconMail, IconLock, IconEye, IconEyeOff } from '@tabler/icons-react';
import { useColorScheme } from '@dazl/color-scheme/react';
import { createUserSession, redirectIfAuthenticated } from '~/lib/session.server';
import { verifyUserCredentials } from '~/models/novelya.server';
import styles from './auth.module.css';

export function meta() {
  return [{ title: 'Sign In - Novelya' }];
}

export async function loader({ request }: { request: Request }) {
  redirectIfAuthenticated(request);
  return null;
}

export async function action({ request }: { request: Request }) {
  const formData = await request.formData();
  const email = String(formData.get('email') ?? '');
  const password = String(formData.get('password') ?? '');
  const redirectTo = String(formData.get('redirectTo') || '/home');

  const user = await verifyUserCredentials(email, password);
  if (!user) return { error: 'Email or password is incorrect.' };

  return createUserSession(user.id, redirectTo.startsWith('/') ? redirectTo : '/home');
}

export default function LoginPage() {
  const actionData = useActionData<typeof action>();
  const [searchParams] = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const { resolvedScheme: scheme } = useColorScheme();
  const redirectTo = searchParams.get('redirectTo') ?? '/home';

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <Link to="/" className={styles.logoLink}>
          <img src={scheme === 'dark' ? '/logo_sombre.png' : '/logo_jour.png'} alt="Novelya" className={styles.logoImg} />
        </Link>
        <h1 className={styles.title}>Welcome back</h1>
        <p className={styles.subtitle}>Sign in to continue reading</p>

        <Form className={styles.form} method="post">
          <input type="hidden" name="redirectTo" value={redirectTo} />
          <div className={styles.field}>
            <label htmlFor="email" className={styles.label}>Email</label>
            <div className={styles.inputWrapper}>
              <IconMail size={16} className={styles.inputIcon} />
              <input id="email" name="email" type="email" placeholder="your@email.com" className={styles.input} autoComplete="email" required />
            </div>
          </div>
          <div className={styles.field}>
            <div className={styles.labelRow}>
              <label htmlFor="password" className={styles.label}>Password</label>
              <Link to="/forgot-password" className={styles.forgotLink}>Forgot password?</Link>
            </div>
            <div className={styles.inputWrapper}>
              <IconLock size={16} className={styles.inputIcon} />
              <input id="password" name="password" type={showPassword ? 'text' : 'password'} placeholder="Your password" className={styles.input} autoComplete="current-password" required />
              <button type="button" className={styles.passwordToggle} onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility">
                {showPassword ? <IconEyeOff size={16} /> : <IconEye size={16} />}
              </button>
            </div>
          </div>
          {actionData?.error && <p className={styles.terms}>{actionData.error}</p>}
          <button type="submit" className={styles.submitBtn}>Sign In</button>
        </Form>

        <p className={styles.switchText}>
          Don't have an account?{' '}
          <Link to="/register" className={styles.switchLink}>Create account</Link>
        </p>
      </div>
    </div>
  );
}
