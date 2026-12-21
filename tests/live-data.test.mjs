import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {normalizePins,normalizeCommits,languageGroups,validateDays,reportingRange,streaks} from '../profile/lib/live-data.mjs';
import {contentHash,publishVersionedAsset} from '../profile/lib/assets.mjs';
import os from 'node:os';
import path from 'node:path';

test('public pins retain order and nullable descriptions',()=>{
 const node=name=>({id:name,name,nameWithOwner:`eswarb-dev/${name}`,url:`https://github.com/eswarb-dev/${name}`,isPrivate:false,description:null,stargazerCount:0,forkCount:0});
 assert.deepEqual(normalizePins(['AURA','VenueVerse','Agent-Escape-Room','AgroSphere360'].map(node),4).map(x=>x.name),['AURA','VenueVerse','Agent-Escape-Room','AgroSphere360']);
 assert.equal(normalizePins([node('AgroSphere360')],1)[0].description,null);
 assert.equal(normalizePins([node('AURA'),{...node('private'),isPrivate:true}],2).length,1);
});
test('zero eligible commits is a valid result',()=>assert.deepEqual(normalizeCommits([], 'eswarb-dev'),[]));
test('calendar requires a continuous explicit range',()=>{
 const range=reportingRange(new Date('2026-12-15T15:00:00Z'),365);
 const days=Array.from({length:365},(_,i)=>({date:new Date(Date.parse(range.start+'T00:00:00Z')+i*86400000).toISOString().slice(0,10),count:0,level:'NONE'}));
 assert.equal(validateDays(days,range).length,365);
 assert.equal(streaks(days).longest.length,0);
 days[20].date=days[19].date;
 assert.throws(()=>validateDays(days,range));
});
test('language groups identify every matrix cell',()=>{
 const groups=languageGroups({A:100,B:50,C:40,D:30,E:20,F:10,G:5});
 assert.deepEqual(groups.map(g=>g.name),['A','B','C','D','E','Other']);
 assert.equal(groups.reduce((n,g)=>n+g.cells,0),100);
 assert.deepEqual(groups.at(-1).members,['F','G']);
});
test('SVG hashes are deterministic and content based',()=>{assert.equal(contentHash('<svg/>'),contentHash('<svg/>'));assert.notEqual(contentHash('<svg/>'),contentHash('<svg>changed</svg>'));assert.match(contentHash('<svg/>'),/^[a-f0-9]{8}$/)});
test('versioned assets reuse unchanged content and retain a bounded history',async()=>{const dir=await fs.mkdtemp(path.join(os.tmpdir(),'profile-assets-'));const first=await publishVersionedAsset(dir,'about','<svg>one</svg>');assert.equal(await publishVersionedAsset(dir,'about','<svg>one</svg>'),first);await publishVersionedAsset(dir,'about','<svg>two</svg>');await publishVersionedAsset(dir,'about','<svg>three</svg>');await publishVersionedAsset(dir,'about','<svg>four</svg>');const files=(await fs.readdir(dir)).filter(x=>x.startsWith('about-'));assert.ok(files.length<=3);assert.ok(files.includes(await publishVersionedAsset(dir,'about','<svg>four</svg>')))});
