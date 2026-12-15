import profile, { stack } from '../profile.js';

export default function ProfileBack() {
  return <div className="profile-back">
    <div className="terminal-top" aria-hidden="true"><i /><i /><i /><span>~/identity</span></div>
    <div className="back-content">
      <p className="host">{profile.github}<span>@github</span></p>
      <dl>
        <dt>Role</dt><dd>{profile.cardTitle}</dd>
        <dt>Focus</dt><dd>{profile.focus.map(line => <div key={line}>{line}</div>)}</dd>
        <div className="accounts"><div><dt>GitHub</dt><dd>{profile.github}</dd></div><div><dt>LeetCode</dt><dd>{profile.leetcode}</dd></div></div>
        <dt>Stack</dt><dd className="stack">{stack.map(row => <div key={row.label}><span>{row.label}</span>{row.value}</div>)}</dd>
      </dl>
    </div>
  </div>;
}
