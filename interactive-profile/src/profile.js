import profile from '../../data/profile.json';

export const name = profile.rows.find(row => row[0] === 'kv' && row[1] === 'Name')[2];
export const stack = profile.rows
  .filter(row => row[0] === 'kv' && ['Code', 'Frontend', 'Backend', 'AI / CV'].includes(row[1]))
  .map(([, label, value]) => ({ label, value }));
export const asset = path => `${import.meta.env.BASE_URL}${path}`;
export default profile;
