import fs from 'node:fs/promises';
import {providers} from './lib/providers.mjs';
import {languageGroups,LEVELS,validateDays} from './lib/live-data.mjs';
const cfg=JSON.parse(await fs.readFile('profile/config.json','utf8'));
const status=JSON.parse(await fs.readFile('profile/data/status.json','utf8'));
const paths={statistics:'github',calendar:'contributions',languages:'languages',commits:'github-activity',pinned:'pinned',leetcode:'leetcode'};
const token=process.env.GITHUB_TOKEN||process.env.GH_TOKEN;
const live=providers({username:cfg.githubUsername,leetcodeUsername:cfg.leetcodeUsername,token,days:365});
const remote=process.argv.includes('--remote');
const mode=process.argv.find(x=>x.startsWith('--mode='))?.slice(7)||'all';
const modeNames={commits:['commits','pinned'],stats:['statistics','calendar','leetcode'],languages:['languages'],pinned:['pinned'],all:Object.keys(paths)};
const selected=modeNames[mode]||modeNames.all;
let failed=false;
const check=(condition,message)=>{if(!condition){console.error('FAIL '+message);failed=true}else console.log('PASS '+message)};
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const svg=async(theme,name)=>{const dir=`profile/cards/${theme}`;const direct=`${dir}/${name}.svg`;try{return await fs.readFile(direct,'utf8')}catch{}const files=(await fs.readdir(dir)).filter(file=>new RegExp(`^${name.replace(/[.*+?^${}()|[\\]\\]/g,'\\$&')}-[a-f0-9]{8}\\.svg$`).test(file));if(!files.length)throw Error(`Missing card ${theme}/${name}`);const dated=await Promise.all(files.map(async file=>({file,time:(await fs.stat(`${dir}/${file}`)).mtimeMs})));dated.sort((a,b)=>b.time-a.time||b.file.localeCompare(a.file));return fs.readFile(`${dir}/${dated[0].file}`,'utf8')};
const sources={};
for(const [name,file] of Object.entries(paths).filter(([name])=>selected.includes(name))){
 const snapshot=JSON.parse(await fs.readFile(`profile/data/${file}.json`,'utf8'));
 sources[name]=snapshot;
 const state=status.sources?.[name];
 check(state?.status!=='UNAVAILABLE'&&!!state.lastSuccessfulFetchAt,`${name} usable snapshot status (${state?.status||'missing'})`);
 if(state?.status==='FRESH')try{const fresh=await live[name]();check(equal(fresh,snapshot),`${name} fresh API equals snapshot`)}catch(error){console.warn(`WARN ${name} live recheck unavailable; retained validated snapshot: ${error.message}`)}else console.warn(`WARN ${name} using ${state?.status||'UNAVAILABLE'} snapshot; live equality deferred`)
}
if(selected.includes('pinned')){check(sources.pinned.totalCount===sources.pinned.repositories.length,'pinned count matches public rendered repositories');check(sources.pinned.repositories.every(x=>x.url.includes(x.nameWithOwner)),'pinned repository identities');}
if(selected.includes('calendar'))validateDays(sources.calendar.days,{...sources.calendar.range,days:365});
const groups=selected.includes('languages')?languageGroups(sources.languages.languages):[];
if(selected.includes('languages'))check(groups.reduce((n,g)=>n+g.cells,0)===100,'language matrix has 100 identified cells');
const readme=await fs.readFile('README.md','utf8');
for(const [theme] of [['dark'],['light']]){
 const stats=await svg(theme,'stats'),calendar=await svg(theme,'streak'),languages=await svg(theme,'languages'),activity=await svg(theme,'about'),leetcode=await svg(theme,'leetcode');
 if(selected.includes('statistics'))for(const [label,value] of [['commits',sources.statistics.commits],['PRs',sources.statistics.pull_requests],['issues',sources.statistics.issues],['stars',sources.statistics.stars],['repos',sources.statistics.public_repositories]])check(stats.includes(`>${value}</text>`),`${theme} stats ${label}`);
 if(selected.includes('calendar'))check(calendar.includes(`${sources.calendar.total_contributions} contributions`),`${theme} calendar total`);
 let calendarMatches=true;
 if(selected.includes('calendar')){const first=new Date(`${sources.calendar.range.start}T00:00:00Z`),anchor=new Date(first);anchor.setUTCDate(anchor.getUTCDate()-anchor.getUTCDay());for(const day of sources.calendar.days){const date=new Date(`${day.date}T00:00:00Z`),x=48+Math.floor((date-anchor)/604800000)*22,y=136+date.getUTCDay()*19,color=(theme==='dark'?['#1A1022','#3A1A52','#5D2390','#8B35D8','#C084FC']:['#EDE2F5','#D7B7EB','#B985DC','#9250C8','#6A20AE'])[LEVELS[day.level]];if(!calendar.includes(`<rect x="${x}" y="${y}" width="15" height="15" rx="2" fill="${color}"`))calendarMatches=false}}
 if(selected.includes('calendar'))check(calendarMatches,`${theme} all 365 calendar levels and positions`);
 if(selected.includes('languages'))for(const g of groups)check(languages.includes(`${g.name} ${g.percent.toFixed(1)}%`),`${theme} language ${g.name}`);
 if(selected.includes('commits'))for(const c of sources.commits.commits)check(activity.includes(c.shortSha),`${theme} commit ${c.shortSha}`);
 if(selected.includes('leetcode'))check(leetcode.includes(`>${sources.leetcode.solved.All}</text>`),`${theme} LeetCode solved`);
 if(selected.includes('pinned'))for(let i=0;i<sources.pinned.repositories.length;i++){const repo=sources.pinned.repositories[i],project=await svg(theme,`project-${i+1}`);check(project.includes(repo.name),`${theme} pin ${repo.name}`);check(readme.includes(`<a href="${repo.url}">`),`README pin ${repo.name}`)}
 if(remote){for(const name of ['stats','streak','languages','about','leetcode',...sources.pinned.repositories.map((_,i)=>`project-${i+1}`)]){const match=readme.match(new RegExp(`profile/cards/${theme}/(${name.replace(/[.*+?^${}()|[\\]\\]/g,'\\$&')}(?:-[a-f0-9]{8})?\\.svg)`));check(!!match,`README has published ${theme}/${name}`);if(match){const response=await fetch(`https://raw.githubusercontent.com/${cfg.githubUsername}/${cfg.githubUsername}/main/profile/cards/${theme}/${match[1]}?audit=${Date.now()}`);check(response.ok&&await response.text()===await svg(theme,name),`published ${theme}/${name}`)}}}
}
process.exitCode=failed?1:0;
