import fs from 'node:fs/promises';
import {providers} from './lib/providers.mjs';
import {languageGroups,LEVELS,validateDays} from './lib/live-data.mjs';
const cfg=JSON.parse(await fs.readFile('profile/config.json','utf8'));
const status=JSON.parse(await fs.readFile('profile/data/status.json','utf8'));
const paths={statistics:'github',calendar:'contributions',languages:'languages',commits:'github-activity',pinned:'pinned',leetcode:'leetcode'};
const token=process.env.GITHUB_TOKEN||process.env.GH_TOKEN;
const live=providers({username:cfg.githubUsername,leetcodeUsername:cfg.leetcodeUsername,token,days:365});
const remote=process.argv.includes('--remote');
let failed=false;
const check=(condition,message)=>{if(!condition){console.error('FAIL '+message);failed=true}else console.log('PASS '+message)};
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const svg=async(theme,name)=>fs.readFile(`profile/cards/${theme}/${name}.svg`,'utf8');
const sources={};
for(const [name,file] of Object.entries(paths)){
 const snapshot=JSON.parse(await fs.readFile(`profile/data/${file}.json`,'utf8'));
 sources[name]=snapshot;
 const state=status.sources?.[name];
 check(state?.status==='FRESH'&&!!state.lastSuccessfulFetchAt,`${name} successful timestamp and status`);
 try{const fresh=await live[name]();check(equal(fresh,snapshot),`${name} fresh API equals snapshot`)}catch(error){check(false,`${name} API comparison: ${error.message}`)}
}
check(sources.pinned.totalCount===sources.pinned.repositories.length,'pinned count matches public rendered repositories');
check(sources.pinned.repositories.every(x=>x.url.includes(x.nameWithOwner)),'pinned repository identities');
validateDays(sources.calendar.days,{...sources.calendar.range,days:365});
const groups=languageGroups(sources.languages.languages);
check(groups.reduce((n,g)=>n+g.cells,0)===100,'language matrix has 100 identified cells');
const readme=await fs.readFile('README.md','utf8');
for(const [theme] of [['dark'],['light']]){
 const stats=await svg(theme,'stats'),calendar=await svg(theme,'streak'),languages=await svg(theme,'languages'),activity=await svg(theme,'about'),leetcode=await svg(theme,'leetcode');
 for(const [label,value] of [['commits',sources.statistics.commits],['PRs',sources.statistics.pull_requests],['issues',sources.statistics.issues],['stars',sources.statistics.stars],['repos',sources.statistics.public_repositories]])check(stats.includes(`>${value}</text>`),`${theme} stats ${label}`);
 check(calendar.includes(`${sources.calendar.total_contributions} contributions`),`${theme} calendar total`);
 const first=new Date(`${sources.calendar.range.start}T00:00:00Z`),anchor=new Date(first);anchor.setUTCDate(anchor.getUTCDate()-anchor.getUTCDay());let calendarMatches=true;
 for(const day of sources.calendar.days){const date=new Date(`${day.date}T00:00:00Z`),x=48+Math.floor((date-anchor)/604800000)*22,y=136+date.getUTCDay()*19,color=(theme==='dark'?['#1A1022','#3A1A52','#5D2390','#8B35D8','#C084FC']:['#EDE2F5','#D7B7EB','#B985DC','#9250C8','#6A20AE'])[LEVELS[day.level]];if(!calendar.includes(`<rect x="${x}" y="${y}" width="15" height="15" rx="2" fill="${color}"`))calendarMatches=false}
 check(calendarMatches,`${theme} all 365 calendar levels and positions`);
 for(const g of groups)check(languages.includes(`${g.name} ${g.percent.toFixed(1)}%`),`${theme} language ${g.name}`);
 for(const c of sources.commits.commits)check(activity.includes(c.shortSha),`${theme} commit ${c.shortSha}`);
 check(leetcode.includes(`>${sources.leetcode.solved.All}</text>`),`${theme} LeetCode solved`);
 for(let i=0;i<sources.pinned.repositories.length;i++){const repo=sources.pinned.repositories[i],project=await svg(theme,`project-${i+1}`);check(project.includes(repo.name),`${theme} pin ${repo.name}`);check(readme.includes(`<a href="${repo.url}">`),`README pin ${repo.name}`)}
 if(remote){for(const name of ['stats','streak','languages','about','leetcode',...sources.pinned.repositories.map((_,i)=>`project-${i+1}`)]){const response=await fetch(`https://raw.githubusercontent.com/${cfg.githubUsername}/${cfg.githubUsername}/main/profile/cards/${theme}/${name}.svg?audit=${Date.now()}`);check(response.ok&&await response.text()===await svg(theme,name),`published ${theme}/${name}`)}}
}
process.exitCode=failed?1:0;
