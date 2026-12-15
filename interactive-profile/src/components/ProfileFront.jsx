import ProfileCard from './ProfileCard.jsx';
import profile, { name, asset } from '../profile.js';

export default function ProfileFront() {
  return <ProfileCard
    name={name} title={profile.cardTitle} handle={profile.github}
    status="Developer" statusColor="#3fb950" contactText=""
    avatarUrl={asset('assets/profile/portrait.webp')}
    backdropColor="#121722" radius={16} theme="dark"
    passive enableTilt={false} enableMobileTilt={false} intro={false}
    parallax={0} glare={0} holo={0.35} showUserInfo
  />;
}
