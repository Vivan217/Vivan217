import fs from 'node:fs';
import crypto from 'node:crypto';
import sharp from 'sharp';
import * as icons from 'simple-icons';
import subset from 'subset-font';
const cfg=JSON.parse(fs.readFileSync('profile/config.json'));
const sample=!fs.existsSync('profile/data/github.json');
const data=sample?{commits:120,prs:6,issues:4,stars:8,repos:12,total:180,langs:{Python:55,TypeScript:25,JavaScript:12,'C++':8},
 days:Array.from({length:365},(_,i)=>({date:new Date(Date.UTC(2026,0,1+i)).toISOString().slice(0,10),contributionCount:(i*7+i%11)%5}))}
 :JSON.parse(fs.readFileSync('profile/data/github.json'));
const font=fs.readFileSync('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2');
const themes={light:{card:'#FBF3EC',line:'#EAD3CC',text:'#1E0B0C',sub:'#7A5E5A',sq:['#F1E2DD','#F7C6BF','#F08A80','#E1141A','#9A0B10']},
 dark:{card:'#140A0B',line:'#2E1A1C',text:'#FBF3EC',sub:'#A98F8B',sq:['#24100F','#5A0D12','#9A1218','#E1141A','#FF5A5E']}};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
let T,used;
const text=(x,y,s,size=22,fill=T.text,extra='')=>{used+=s;return `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${esc(s)}</text>`};
const sq=(x,y,s,fill,d,cls='p')=>`<rect class="${cls}" style="animation-delay:${d.toFixed(2)}s" x="${x}" y="${y}" width="${s}" height="${s}" rx="${s/5}" fill="${fill}"/>`;
const group=(d,body,cls='p')=>`<g class="${cls}" style="animation-delay:${d.toFixed(2)}s">${body}</g>`;
const note=w=>sample?text(w-24,28,'Sample data',14,T.sub,'text-anchor="end"'):'';
const glyphs='7E1111117E 7F49494936 3E41414122 7F4141221C 7F49494941 7F09090901 3E4149497A 7F0808087F 00417F4100 2040413F01 7F08142241 7F40404040 7F020C027F 7F0408107F 3E4141413E 7F09090906 3E4151215E 7F09192946 4649494931 01017F0101 3F4040403F 1F2040201F 3F4038403F 6314081463 0708700807 6151494543'.split(' ');
const icon=(name,x,y,s,d)=>{const key=name.toLowerCase().replace(/\+/g,'plus').replace(/[^a-z0-9]/g,'');
 const i=Object.values(icons).find(v=>v.slug===key);
 return i?`<path transform="translate(${x} ${y}) scale(${s/24})" fill="${T.sq[3]}" d="${i.path}"/>`
 :`<rect x="${x+4}" y="${y+4}" width="${s-8}" height="${s-8}" rx="6" fill="none" stroke="${T.sq[3]}" stroke-width="3"/>`};

async function face(dark){
 const f='profile/avatar.jpg';if(!fs.existsSync(f))return null;
 return sharp(f).resize(40,40,{fit:'cover',position:'attention'}).flatten({background:'#fff'}).grayscale().normalise().raw().toBuffer({resolveWithObject:true});
}
async function header(dark){
 const px=await face(dark);let o='';
 for(let y=0;y<40;y++)for(let x=0;x<40;x++){
  let l=0;
  if(px){const v=px.data[(y*40+x)*px.info.channels];const k=v>238?0:dark?v/255:1-v/255;l=Math.round(k*4);}
  else{const head=(x-20)**2+(y-15)**2<70,body=((x-20)/14)**2+((y-38)/12)**2<1;l=head||body?3:0;}
  o+=sq(30+x*9,30+y*9,8,T.sq[l],(x+y)*.02);
 }
 const name=cfg.name.toUpperCase().slice(0,8),cols=name.length*6+1,c=Math.min(22,Math.floor(830/cols));
 for(let x=0;x<cols;x++)for(let y=0;y<9;y++){
  const g=glyphs[name.charCodeAt(Math.floor((x-1)/6))-65],col=(x-1)%6;
  const on=x>0&&g&&col<5&&y>0&&y<8&&(parseInt(g.substr(col*2,2),16)>>(y-1)&1);
  const X=420+x*c,Y=60+y*c;
  o+=sq(X,Y,c-3,T.sq[(x*5+y*3)%7===0?1:0],x*.01)+(on?sq(X,Y,c-3,T.sq[4],.8+x*.05):'');
 }
 return [1280,420,o+text(420,320,cfg.role,28)+text(420,362,cfg.location,20,T.sub)];
}
function about(){
 let o=text(32,48,'git log --graph',20,T.sub);
 cfg.about.forEach(([m,date],i)=>{const y=100+i*48,h=crypto.createHash('sha1').update(m).digest('hex').slice(0,7);
  o+=group(i*.45,(i?`<path d="M42 ${y-46}V${y-16}" stroke="${T.sq[3]}" stroke-width="3"/>`:'')+`<rect x="35" y="${y-15}" width="14" height="14" rx="3" fill="${T.sq[3]}"/>`
   +text(70,y,h,20,T.sub)+text(180,y,(i?'':'(HEAD -> main) ')+m,20)+text(1248,y,date,18,T.sub,'text-anchor="end"'));});
 return [1280,100+cfg.about.length*48,o];
}
function stack(){
 let o=text(32,48,'stack',20,T.sub);
 cfg.stack.slice(0,16).forEach((n,i)=>{const x=32+(i%8)*154,y=72+Math.floor(i/8)*154;
  o+=group(i*.15,`<rect x="${x}" y="${y}" width="138" height="138" rx="14" fill="${T.sq[0]}"/>`+icon(n,x+45,y+26,48)+text(x+69,y+114,n,16,T.text,'text-anchor="middle"'),'f');});
 return [1280,90+Math.ceil(Math.min(cfg.stack.length,16)/8)*154,o];
}
function stats(){
 let o=text(24,40,'stats',20,T.sub)+note(630);
 [['commits',data.commits],['PRs',data.prs],['issues',data.issues],['stars',data.stars],['repos',data.repos]].forEach(([n,v],i)=>{
  const h=v?Math.max(1,Math.round(Math.log10(v+1)*4)):0,x=45+i*118;
  for(let k=0;k<Math.min(h,10);k++)o+=sq(x+20,300-k*22,20,T.sq[1+k%4],i*.2+k*.1,'d')+sq(x+42,300-k*22,20,T.sq[1+k%4],i*.2+k*.1,'d');
  o+=text(x+41,300-Math.min(h,10)*22,String(v),24,T.text,'text-anchor="middle"')+text(x+41,348,n,16,T.sub,'text-anchor="middle"');});
 return [630,370,o];
}
function languages(){
 const all=Object.entries(data.langs).sort((a,b)=>b[1]-a[1]),sum=all.reduce((a,b)=>a+b[1],0)||1;
 const top=all.slice(0,4);if(all.length>4)top.push(['Other',all.slice(4).reduce((a,b)=>a+b[1],0)]);
 const exact=top.map(([,v])=>v/sum*100),n=exact.map(Math.floor);
 exact.map((v,i)=>[v-n[i],i]).sort((a,b)=>b[0]-a[0]).slice(0,all.length?100-n.reduce((a,b)=>a+b,0):0).forEach(([,i])=>n[i]++);
 const cells=n.flatMap((c,i)=>Array(c).fill(i));
 let o=text(24,40,'languages',20,T.sub)+note(630);
 for(let i=0;i<100;i++)o+=sq(24+(i%10)*29,62+Math.floor(i/10)*29,25,i<cells.length?T.sq[4-cells[i]]:T.sq[0],i*.03);
 top.forEach(([name],i)=>{o+=sq(345,80+i*40,18,T.sq[4-i],i*.2)+text(375,96+i*40,`${name} ${n[i]}%`,18);});
 return [630,370,o];
}
function streak(){
 const days=data.days;let best=[0,0],run=0,cur=0;
 days.forEach((d,i)=>{run=d.contributionCount?run+1:0;if(run>best[0])best=[run,i];});
 let j=days.length-1;if(j>=0&&!days[j].contributionCount)j--;while(j>=0&&days[j].contributionCount){cur++;j--;}
 const first=new Date(days[0].date).getUTCDay(),start=best[1]-best[0]+1;
 let o=text(32,42,'contributions, past year',20,T.sub)+note(1280);
 days.forEach((d,i)=>{const p=i+first,x=32+Math.floor(p/7)*17,y=70+(p%7)*17,c=d.contributionCount;
  o+=sq(x,y,14,T.sq[c?Math.min(3,Math.ceil(c/2)):0],Math.floor(p/7)*.02);
  if(best[0]&&i>=start&&i<=best[1])o+=sq(x,y,14,T.sq[4],1.5+(i-start)*Math.min(.15,3/best[0]));});
 o+=text(970,90,`${data.total} total`,28)+text(970,135,`current streak: ${cur}d`,20)+text(970,170,`longest streak: ${best[0]}d`,20);
 if(best[0])o+=text(970,200,`${days[start].date} to ${days[best[1]].date}`,14,T.sub);
 return [1280,220,o];
}
const project=p=>()=>[630,190,text(28,52,p.name,28,T.sq[3])+text(28,95,p.text,17)+sq(28,132,14,T.sq[3],.3)+text(52,145,p.lang,16,T.sub)
 +p.tags.map((t,i)=>group(.5+i*.2,text(220+i*150,145,'#'+t,16,T.sub))).join('')];
const link=n=>()=>[300,80,(n==='Email'?icon('maildotru',60,26,28):n==='LinkedIn'?text(62,49,'in',28,T.sq[3]):icon(n,60,26,28))+text(108,49,n,22)];
function footer(){
 let o=text(32,48,'$ git push origin main',22);
 for(let i=0;i<50;i++)o+=sq(32+i*24.4,70,20,T.sq[3],.4+i*.07);
 return [1280,150,o+group(4.2,text(32,128,'Everything up-to-date',20,T.sub))];
}
const css=`.p,.d,.f{animation:p 12s infinite backwards;transform-box:fill-box;transform-origin:center}.d{animation-name:d}.f{animation-name:f}
@keyframes p{0%{opacity:0;transform:scale(.3)}5%,90%{opacity:1;transform:none}95%,100%{opacity:0}}
@keyframes d{0%{opacity:0;transform:translateY(-120px)}6%,90%{opacity:1;transform:none}95%,100%{opacity:0}}
@keyframes f{0%{opacity:0;transform:scaleX(0)}6%,90%{opacity:1;transform:none}95%,100%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
async function card(id,alt,fn,width,href){
 for(const [mode,t] of Object.entries(themes)){
  T=t;used='';const [w,h,body]=await fn(mode==='dark');
  const b64=(await subset(font,used||' ',{targetFormat:'woff2'})).toString('base64');
  fs.writeFileSync(`profile/cards/${id}-${mode}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(alt)}"><style>@font-face{font-family:M;src:url(data:font/woff2;base64,${b64}) format('woff2')}text{font-family:M,monospace}${css}</style><rect x="1" y="1" width="${w-2}" height="${h-2}" rx="16" fill="${T.card}" stroke="${T.line}" stroke-width="2"/>${body}</svg>`);
 }
 const pic=`<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${id}-dark.svg"><img src="profile/cards/${id}-light.svg" width="${width}" alt="${esc(alt)}"></picture>`;
 return href?`<a href="${esc(href)}">${pic}</a>`:pic;
}
const out=[await card('header',`${cfg.name}, ${cfg.role}`,header,'100%'),
 await card('about','About: '+cfg.about.map(a=>a[0]).join('; '),about,'100%'),
 await card('stack','Stack: '+cfg.stack.join(', '),stack,'100%'),
 await card('stats','GitHub stats',stats,'49%')+'\n'+await card('languages','Languages used',languages,'49%'),
 await card('streak','Contribution streak',streak,'100%'),
 await card('projects-title','Projects',()=>[1280,70,text(32,44,'projects',24)],'100%')];
const pj=[];for(const [i,p] of cfg.projects.entries())pj.push(await card(`project-${i}`,`${p.name}: ${p.text}`,project(p),'49%',p.link));
out.push(pj.join('\n'));
const ls=[];for(const [n,url] of Object.entries(cfg.links))if(url)ls.push(await card(`link-${n.toLowerCase()}`,n,link(n),'23%',n==='Email'?'mailto:'+url:url));
out.push(ls.join('\n'),await card('footer','git push origin main: everything up to date',footer,'100%'));
fs.writeFileSync('README.md',out.map(x=>`<p align="center">\n${x}\n</p>`).join('\n')+'\n');
