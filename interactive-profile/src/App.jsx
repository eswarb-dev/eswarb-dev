import { useState } from 'react';
import FlipCard from './components/FlipCard.jsx';
import ProfileFront from './components/ProfileFront.jsx';
import ProfileBack from './components/ProfileBack.jsx';
import profile, { name, asset } from './profile.js';

export default function App() {
  const [back, setBack] = useState(false);
  const capture = new URLSearchParams(window.location.search).has('capture');
  if (capture) return <div className="capture"><ProfileFront /></div>;
  return <main>
    <header><a href={`https://github.com/${profile.github}`}>{profile.github}<span> / profile</span></a><a href="https://eswar.me">Portfolio ↗</a></header>
    <section className="identity" aria-label={`${name}'s developer profile`}>
      <div className="card-column">
        <FlipCard front={<ProfileFront />} back={<ProfileBack />}
          axis="y" flipOnClick draggable dragDistance={0} tilt tiltMax={8}
          glare glareOpacity={0.10} hoverScale={1.015} perspective={1200}
          stiffness={170} damping={24} width={320} height={420} radius={16}
          background="#121722" color="#e6edf3" shadow shadowOpacity={0.35}
          ariaLabel={`Flip ${name}'s developer profile card`}
          onFlipChange={setBack} />
        <p className="interaction-hint">Click, drag, or press Enter to flip</p>
        <span className="sr-only" role="status">{back ? 'Developer details' : 'Portrait'} displayed</span>
      </div>
      <img className="info-panel" src={asset('info-card.svg')} alt="Eswar B: role, mobile development, builds, focus, curated stack and career highlights" />
    </section>
    <section className="statistics" aria-label="Public GitHub and LeetCode activity">
      <a href={`https://github.com/${profile.github}`}><img src={asset('github-stats.svg')} alt="GitHub public activity and recent projects" /></a>
      <a href={`https://leetcode.com/u/${profile.leetcode}/`}><img src={asset('leetcode-stats.svg')} alt="LeetCode solved problems, difficulty breakdown and ranking" /></a>
    </section>
    <footer><span>Built with <a href="https://reactbits.dev/c/components/profile-card">React Bits</a> · <a href={asset('REACT_BITS_LICENSE.md')}>License</a></span><a href={`https://github.com/${profile.github}/${profile.github}`}>Source ↗</a></footer>
  </main>;
}
