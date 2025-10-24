'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from './signup.module.css';

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, gender }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Signup failed');
      }
      router.push('/pfp');
    } catch (err: any) {
      setError(err.message || 'Error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <div className={styles.left}>
          <div className={styles.header}>
            <h1 className={styles.title}>Create your Retro PFP</h1>
            <p className={styles.subtitle}>Enter your details to generate a unique, pixel-styled avatar.</p>
          </div>
          <form onSubmit={onSubmit} className={styles.form}>
            <label className={styles.field}>
              <span className={styles.label}>Name</span>
              <input className={styles.input} value={name} onChange={e => setName(e.target.value)} required placeholder="Ada Lovelace" />
            </label>
            <label className={styles.field}>
              <span className={styles.label}>Email</span>
              <input className={styles.input} type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="ada@example.com" />
            </label>
            <fieldset className={styles.field}>
              <legend className={styles.label}>Gender</legend>
              <div className={styles.radioRow}>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="gender"
                    value="male"
                    checked={gender === 'male'}
                    onChange={() => setGender('male')}
                  />
                  Male
                </label>
                <label className={styles.radioLabel}>
                  <input
                    type="radio"
                    name="gender"
                    value="female"
                    checked={gender === 'female'}
                    onChange={() => setGender('female')}
                  />
                  Female
                </label>
              </div>
            </fieldset>

            {error && <div className={styles.error}>{error}</div>}

            <div className={styles.actions}>
              <button type="submit" className={styles.primaryBtn} disabled={loading || !email || !name}>
                {loading ? 'Generating…' : 'Generate my PFP'}
              </button>
              <Link href="/" className={styles.secondaryLink}>Back to home</Link>
            </div>
            <div className={styles.helper}>By continuing you agree to cookie storage for session.</div>
          </form>
        </div>
      </div>
    </div>
  );
}
