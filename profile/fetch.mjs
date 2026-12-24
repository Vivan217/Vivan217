import fs from 'node:fs';
const cfg=JSON.parse(fs.readFileSync('profile/config.json'));
const token=process.env.GITHUB_TOKEN;
if(!token){console.log('No GITHUB_TOKEN, skipping fetch.');process.exit(0);}
const query=`query($u:String!){user(login:$u){followers{totalCount}
 contributionsCollection{totalCommitContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}
 pullRequests{totalCount} issues{totalCount}
 repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC){totalCount nodes{stargazerCount languages(first:10){edges{size node{name}}}}}}}`;
const res=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:`Bearer ${token}`},body:JSON.stringify({query,variables:{u:cfg.username}})});
const json=await res.json();
if(!res.ok||json.errors){console.error(json);process.exit(1);}
const u=json.data.user,c=u.contributionsCollection,langs={};
for(const r of u.repositories.nodes)for(const e of r.languages.edges)langs[e.node.name]=(langs[e.node.name]||0)+e.size;
fs.mkdirSync('profile/data',{recursive:true});
fs.writeFileSync('profile/data/github.json',JSON.stringify({
 commits:c.totalCommitContributions,prs:u.pullRequests.totalCount,issues:u.issues.totalCount,
 stars:u.repositories.nodes.reduce((a,r)=>a+r.stargazerCount,0),repos:u.repositories.totalCount,followers:u.followers.totalCount,
 total:c.contributionCalendar.totalContributions,days:c.contributionCalendar.weeks.flatMap(w=>w.contributionDays),langs}));
