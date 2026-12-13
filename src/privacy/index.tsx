import React from 'react'
import { Logo } from '../shared/brighttwig/ui'

const EFFECTIVE_DATE = '13 December 2026'
const CONTACT_EMAIL = 'admin@netrasoft.co'

export default function Privacy() {
  return (
    <div className="min-h-full bg-cream font-sans text-navy antialiased">
      <header className="flex items-center justify-between px-5 py-6 sm:px-10">
        <a href="/pages/landing-page/"><Logo /></a>
        <a href="/pages/landing-page/" className="whitespace-nowrap rounded-full bg-white px-3.5 py-2 text-[13px] font-extrabold transition-colors duration-150 hover:bg-sun-soft">
          Back to home
        </a>
      </header>

      <main className="mx-auto max-w-[720px] px-5 pb-24 sm:px-10">
        <h1 className="font-display text-4xl font-bold tracking-tight">Privacy Policy</h1>
        <p className="mt-2 text-[14px] font-bold text-muted">Effective {EFFECTIVE_DATE}</p>

        <div className="prose mt-8 space-y-6 text-[15px] font-semibold leading-relaxed text-navy/90">
          <p>
            BrightTwig is a learning platform for Classes 1–5, operated by NetraSoft Solutions Limited ("BrightTwig", "we", "us").
            This policy explains what personal information we collect, how we use it, and the choices you have — including
            when that information belongs to a child.
          </p>

          <Section title="Who this is for">
            <p>
              BrightTwig accounts belong to adults: a parent or guardian, or a teacher setting up a classroom. Children don't
              create their own accounts, set their own passwords, or sign in on their own — a parent creates and controls their
              child's profile, and a teacher's classroom is linked to children only through a code the parent enters
              themselves. We don't knowingly collect information directly from a child.
            </p>
          </Section>

          <Section title="What we collect">
            <List
              items={[
                ['Parent or teacher account', 'name, email address, and a securely hashed password (we never store your actual password).'],
                ['Child profile', "first name, class (1–5), and an optional photo you choose to upload."],
                ['Classroom (teachers)', 'classroom name, class level, a join code, and an optional cover photo.'],
                ['Learning activity', "which lessons a child has tried or mastered, and a day-streak count — used to show progress and recommend what's next."],
                ['Technical data', 'a session identifier (in an essential cookie), and, for security, the IP address and browser used to sign in.'],
              ]}
            />
          </Section>

          <Section title="How we use it">
            <p>We use this information only to run BrightTwig:</p>
            <List
              items={[
                ['Deliver the service', "create accounts, show a child's lessons and progress, and let a teacher see their linked classroom."],
                ['Keep accounts secure', 'limit repeated failed sign-in attempts, and send password-reset codes when requested.'],
                ['Communicate about your account', "emails about your account itself (like a password change) — never marketing."],
              ]}
            />
            <p>We do not use a child's information for advertising, and we do not sell personal information to anyone.</p>
          </Section>

          <Section title="Who can see a child's information">
            <p>
              A child's parent always can. If a parent links their child to a classroom using a teacher's join code, that
              teacher can then see the child's name, photo (if one was uploaded), streak, and lesson progress — nothing else,
              and only for children linked to their own classroom.
            </p>
          </Section>

          <Section title="Who we share information with">
            <p>
              We use a small number of service providers to run BrightTwig, each only for the specific job below. None of them
              are permitted to use your information for their own purposes.
            </p>
            <List
              items={[
                ['Render', 'hosts our application server.'],
                ['Neon', 'hosts our database.'],
                ['Vercel', 'hosts our website.'],
                ['Publitio', 'stores photos, only if you choose to upload one.'],
                ['Resend', 'delivers account emails, such as password resets.'],
              ]}
            />
          </Section>

          <Section title="Cookies">
            <p>
              BrightTwig uses one cookie: a secure, essential session cookie that keeps you signed in. We don't use
              advertising, tracking, or third-party analytics cookies.
            </p>
          </Section>

          <Section title="How long we keep information">
            <p>
              We keep account and learning information for as long as the account is active. If you'd like your account — or
              your child's information — deleted, email us at the address below and we'll remove it.
            </p>
          </Section>

          <Section title="Your rights">
            <p>
              You can ask us to access, correct, or delete the personal information in your account, or your child's, at any
              time by emailing us. If you're a parent and no longer want your child's information linked to a teacher's
              classroom, let us know and we'll unlink it.
            </p>
          </Section>

          <Section title="Security">
            <p>
              Passwords are never stored in readable form. Sessions use random tokens; only their cryptographic hash is kept,
              so a database compromise alone can't be used to sign in as you. All traffic to BrightTwig is encrypted (HTTPS).
            </p>
          </Section>

          <Section title="Changes to this policy">
            <p>If this policy changes in a meaningful way, we'll update the effective date above.</p>
          </Section>

          <Section title="Contact us">
            <p>
              Questions, or a request about your or your child's information:{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="font-extrabold underline">{CONTACT_EMAIL}</a>
            </p>
          </Section>
        </div>
      </main>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-display text-xl font-bold">{title}</h2>
      <div className="mt-2 space-y-3">{children}</div>
    </section>
  )
}

function List({ items }: { items: [string, string][] }) {
  return (
    <ul className="space-y-2">
      {items.map(([label, detail]) => (
        <li key={label}>
          <span className="font-extrabold">{label}:</span> {detail}
        </li>
      ))}
    </ul>
  )
}
