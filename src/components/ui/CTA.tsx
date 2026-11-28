// Section E — big minimal CTA with email capture.
import { ArrowRight, Check } from 'lucide-react';
import { useState } from 'react';
import { Button } from './Button';

export function CTA() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  return (
    <section id="cta" className="section cta" aria-labelledby="cta-title">
      <div className="cta__glow" aria-hidden="true" />
      <h2 id="cta-title" className="cta__title">Start trading <b>in minutes</b></h2>
      <p className="muted cta__sub">Create your free account and get access to 600+ assets with the lowest fees.</p>
      <form
        className="cta__form glass"
        onSubmit={(e) => { e.preventDefault(); if (valid) setSent(true); }}
      >
        <label htmlFor="cta-email" className="sr-only">Email address</label>
        <input
          id="cta-email"
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setSent(false); }}
          required
        />
        <Button type="submit" magnetic disabled={!valid && email.length > 0}>
          {sent ? <><Check size={16} /> You're on the list</> : <>Get started <ArrowRight size={16} /></>}
        </Button>
      </form>
    </section>
  );
}
