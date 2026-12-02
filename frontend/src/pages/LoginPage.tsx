import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import fieldPhoto from '../assets/harvest-field.webp';
import { Button, LinkButton } from '../components/ui/Button';
import { Disclaimer } from '../components/ui/Disclaimer';
import { FormField } from '../components/ui/FormField';
import fieldStyles from '../components/ui/FormField.module.css';
import { Icon } from '../components/ui/Icon';
import { StateMessage } from '../components/ui/StateMessage';
import { signOut, submitCredentials, type Account, type AccountIntent } from '../lib/accountApi';
import { ApiRequestError } from '../lib/apiClient';
import styles from './LoginPage.module.css';

type LoginPageProps = {
  account: Account | null | undefined;
  onAccountChange: (account: Account | null) => void;
};

function inputClass(invalid: boolean) {
  return invalid ? fieldStyles.input + ' ' + fieldStyles.invalid : fieldStyles.input;
}

export function LoginPage({ account, onAccountChange }: LoginPageProps) {
  const navigate = useNavigate();
  const [intent, setIntent] = useState<AccountIntent>('sign-in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiRequestError | string | null>(null);
  const checkingSession = account === undefined;
  const registering = intent === 'register';
  const title = account ? 'Your account' : registering ? 'Create an account' : 'Sign in';
  const errorMessage = error instanceof ApiRequestError ? error.message : error;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const previous = document.title;
    document.title = title + ' · Krishi Mandi';
    return () => {
      document.title = previous;
    };
  }, [title]);

  function fieldError(name: string) {
    return error instanceof ApiRequestError
      ? error.details.find((detail) => detail.field === name)?.message
      : undefined;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || account === undefined) return;

    setError(null);
    setBusy(true);
    try {
      const signedIn = await submitCredentials(intent, email.trim(), password);
      setPassword('');
      onAccountChange(signedIn);
      navigate('/', { replace: true });
    } catch (cause) {
      setError(cause instanceof ApiRequestError ? cause : 'The request failed. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function handleSignOut() {
    if (busy) return;

    setError(null);
    setBusy(true);
    try {
      await signOut();
      setIntent('sign-in');
      setPassword('');
      setPasswordVisible(false);
      onAccountChange(null);
    } catch (cause) {
      setError(cause instanceof ApiRequestError ? cause : 'Sign-out failed. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  function switchIntent() {
    setIntent(registering ? 'sign-in' : 'register');
    setError(null);
    setPassword('');
    setPasswordVisible(false);
  }

  return (
    <main className={styles.screen}>
      <div className={styles.layout}>
        <div className={styles.panel}>
          <Link to="/" className={styles.brand} aria-label="Krishi Mandi dashboard">
            <span className={styles.brandMark}><Icon name="sprout" /></span>
            Krishi Mandi
          </Link>

          <div className={styles.content}>
            <h1>{title}</h1>
            {account ? (
              <div className={styles.account}>
                <p className={styles.lead}>Signed in as <strong>{account.email}</strong>.</p>
                {errorMessage ? <StateMessage kind="error" title={errorMessage} /> : null}
                <div className={styles.accountActions}>
                  <LinkButton to="/">Go to dashboard</LinkButton>
                  <Button variant="secondary" onClick={() => void handleSignOut()} loading={busy}>
                    {busy ? 'Signing out…' : 'Sign out'}
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <p className={styles.lead}>
                  {registering
                    ? 'Use your email and a password to create a Krishi Mandi account.'
                    : 'Enter your email and password to access your account.'}
                </p>

                <form className={styles.form} onSubmit={(event) => void handleSubmit(event)} aria-busy={busy}>
                  <FormField label="Email address" required error={fieldError('email')}>
                    {({ invalid, ...control }) => (
                      <input
                        {...control}
                        type="email"
                        name="email"
                        autoComplete="username"
                        placeholder="you@example.com"
                        className={inputClass(invalid)}
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        maxLength={254}
                        required
                        disabled={busy}
                      />
                    )}
                  </FormField>

                  <FormField
                    label="Password"
                    required
                    hint={registering ? 'Use at least 15 characters.' : undefined}
                    error={fieldError('password')}
                  >
                    {({ invalid, ...control }) => (
                      <div className={styles.password}>
                        <input
                          {...control}
                          className={inputClass(invalid) + ' ' + styles.passwordInput}
                          type={passwordVisible ? 'text' : 'password'}
                          name="password"
                          autoComplete={registering ? 'new-password' : 'current-password'}
                          value={password}
                          onChange={(event) => setPassword(event.target.value)}
                          minLength={registering ? 15 : undefined}
                          maxLength={128}
                          required
                          disabled={busy}
                        />
                        <button
                          type="button"
                          className={styles.visibility}
                          onClick={() => setPasswordVisible((visible) => !visible)}
                          aria-label={passwordVisible ? 'Hide password' : 'Show password'}
                          disabled={busy}
                        >
                          {passwordVisible ? 'Hide' : 'Show'}
                        </button>
                      </div>
                    )}
                  </FormField>

                  {errorMessage ? <StateMessage kind="error" title={errorMessage} /> : null}

                  <Button type="submit" block loading={busy || checkingSession}>
                    {checkingSession ? 'Checking session…' : busy
                      ? registering ? 'Creating account…' : 'Signing in…'
                      : registering ? 'Create account' : 'Sign in'}
                    {busy || checkingSession ? null : <Icon name="arrow" />}
                  </Button>
                </form>

                <p className={styles.switchMode}>
                  {registering ? 'Already have an account?' : 'New to Krishi Mandi?'}{' '}
                  <button type="button" onClick={switchIntent} disabled={busy}>
                    {registering ? 'Sign in' : 'Create an account'}
                  </button>
                </p>
              </>
            )}
          </div>

          {!account ? (
            <LinkButton to="/" variant="secondary" className={styles.guest}>
              Continue without signing in
            </LinkButton>
          ) : null}
        </div>

        <div className={styles.visual} aria-hidden="true">
          <img src={fieldPhoto} alt="" width={1672} height={941} />
        </div>
      </div>
      <footer className={styles.footer}>
        <Disclaimer />
        <LinkButton to="/data-sources" variant="ghost" size="sm">About the data</LinkButton>
      </footer>
    </main>
  );
}

