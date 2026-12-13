import React from 'react'

import { Hero } from './components/Hero'
import { PathChooser } from './components/PathChooser'
import { Intro } from './components/Intro'
import { WhyTech } from './components/WhyTech'
import { Classes } from './components/Classes'
import { Moments } from './components/Moments'
import { ParentApp } from './components/ParentApp'
import { Testimonials } from './components/Testimonials'
import { Pricing } from './components/Pricing'

type Props = Partial<typeof args> & { onStart?: () => void; onLogin?: () => void; onSchool?: () => void }

export default function LandingPage(props: Props) {
  const { billing, showAppSection, onStart, onLogin, onSchool } = { ...args, ...props }
  return (
    <div className="min-h-full overflow-x-hidden bg-cream font-sans text-navy antialiased">
      <Hero onStart={onStart} onLogin={onLogin} />
      <PathChooser onParent={onStart} onSchool={onSchool} />
      <Intro />
      <WhyTech />
      <Classes />
      <Moments />
      {showAppSection && <ParentApp onStart={onStart} />}
      <Testimonials />
      <Pricing initialBilling={billing as 'monthly' | 'yearly'} onStart={onStart} onSchool={onSchool} />
      <footer className="px-5 py-8 text-center text-[13px] font-bold text-muted sm:px-10">
        © BrightTwig · <a href="/pages/privacy/" className="underline">Privacy</a>
      </footer>
    </div>
  )
}

export const args = {
  billing: 'monthly',
  showAppSection: true,
}

export const argTypes = {
  billing: { control: 'radio', options: ['monthly', 'yearly'] },
  showAppSection: { control: 'boolean' },
}
