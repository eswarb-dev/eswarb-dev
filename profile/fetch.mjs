import fs from 'node:fs/promises';
import {providers} from './lib/providers.mjs';
import {freshness} from './lib/live-data.mjs';
const cfg=JSON.parse(await fs.readFile('profile/config.json','utf8'));
const thresholdHours=cfg.refresh?.freshnessHours??6;
const live=providers({username:cfg.githubUsername,leetcodeUsername:cfg.leetcodeUsername,token:process.env.GITHUB_TOKEN,days:cfg.statistics?.days??365});
const paths={statistics:'profile/data/github.json',calendar:'profile/data/contributions.json',languages:'profile/data/languages.json',commits:'profile/data/github-activity.json',pinned:'profile/data/pinned.json',leetcode:'profile/data/leetcode.json'};
const sources={statistics:'GitHub REST + GraphQL',calendar:'GitHub GraphQL',languages:'GitHub REST',commits:'GitHub Search Commits',pinned:'GitHub GraphQL pinnedItems',leetcode:'LeetCode public GraphQL'};
const counts={statistics:()=>5,calendar:d=>d.days.length,languages:d=>Object.keys(d.languages).length,commits:d=>d.commits.length,pinned:d=>d.repositories.length,leetcode:()=>1};
const statusPath='profile/data/status.json';
const read=async p=>JSON.parse(await fs.readFile(p,'utf8'));
const previous=await read(statusPath).catch(()=>({sources:{}}));
const status={schemaVersion:1,sources:{...previous.sources}};
async function write(path,value){const temp=path+'.tmp';await fs.writeFile(temp,JSON.stringify(value,null,2)+'\n');await fs.rename(temp,path)}
const mode=process.argv.find(x=>x.startsWith('--mode='))?.slice(7)||'all';const modeNames={commits:['commits','pinned'],stats:['statistics','calendar','leetcode'],languages:['languages'],pinned:['pinned'],all:Object.keys(paths)};const names=modeNames[mode]||modeNames.all;
for(const name of names){const at=new Date().toISOString(),before=status.sources[name],path=paths[name];try{const value=await live[name]();if(name==='pinned')console.log(`Pinned API: totalCount=${value.totalCount}; publicCount=${value.repositories.length}; publicNames=${value.repositories.map(r=>r.name).join(', ')||'(none)'}`);const previousValue=await read(path).catch(()=>null);const changed=JSON.stringify(previousValue)!==JSON.stringify(value);if(changed)await write(path,value);status.sources[name]=changed||before?.status!=='FRESH'?{source:sources[name],status:'FRESH',lastAttemptAt:at,lastSuccessfulFetchAt:at,recordCount:counts[name](value),error:null}:{...before,source:sources[name],status:'FRESH',recordCount:counts[name](value),error:null};console.log(`${name}: FRESH (${status.sources[name].recordCount}${changed?' changed':' unchanged'})`)}catch(error){let cache;try{cache=await read(path)}catch{}const last=before?.lastSuccessfulFetchAt??null;status.sources[name]={source:sources[name],status:cache?freshness(last,at,thresholdHours):'UNAVAILABLE',lastAttemptAt:at,lastSuccessfulFetchAt:last,recordCount:cache?counts[name](cache):0,error:String(error.message||error).slice(0,200)};console.warn(`${name}: ${status.sources[name].status} (${status.sources[name].error})`);if(status.sources[name].status==='UNAVAILABLE')process.exitCode=1}}
await write(statusPath,status);
const rows=names.map(n=>{let v=status.sources[n];return `| ${n} | ${v.status} | ${v.recordCount} | ${v.lastSuccessfulFetchAt||'—'} | ${v.error||'—'} |`});const table=['| Source | Status | Records | Last successful UTC | Error |','|---|---|---:|---|---|',...rows].join('\n');console.log(table);if(process.env.GITHUB_STEP_SUMMARY)await fs.appendFile(process.env.GITHUB_STEP_SUMMARY,'## Profile data refresh\n\n'+table+'\n');
