import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
const read=async p=>JSON.parse(await fs.readFile(p,'utf8'));
test('cached public commits are genuine shaped and filtered',async()=>{const a=await read('profile/data/github-activity.json');assert.ok(a.commits.length>=6);for(const c of a.commits){assert.match(c.sha,/^[a-f0-9]{40}$/);assert.equal(c.shortSha,c.sha.slice(0,7));assert.notEqual(c.repository.toLowerCase(),'eswarb-dev/eswarb-dev');assert.ok(c.commitUrl.startsWith('https://github.com/'));assert.ok(Number.isFinite(Date.parse(c.authoredAt)))}});
test('calendar uses dated contribution counts',async()=>{const a=await read('profile/data/contributions.json');assert.ok(a.days.length>=365);assert.equal(a.days.reduce((n,d)=>n+d.count,0),a.total_contributions);assert.ok(a.days.every(d=>/^\d{4}-\d{2}-\d{2}$/.test(d.date)&&d.count>=0))});
test('cards and README references match in both themes',async()=>{const html=await fs.readFile('README.md','utf8');const dark=await fs.readdir('profile/cards/dark');const light=await fs.readdir('profile/cards/light');assert.deepEqual(dark.sort(),light.sort());for(const f of dark){assert.ok(html.includes(`profile/cards/dark/${f}`));assert.ok(html.includes(`profile/cards/light/${f}`));const svg=await fs.readFile(path.join('profile/cards/dark',f),'utf8');assert.ok(svg.includes('xmlns="http://www.w3.org/2000/svg"'));assert.ok(!/<script|foreignObject|onload=/i.test(svg))}});
