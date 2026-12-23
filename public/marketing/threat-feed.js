(function(){
const T={ransomware:{label:'Ransomware',color:'#b2111a',drill:'Ransomware containment'},attack:{label:'Cyberattack',color:'#a85a12',drill:'Major incident response'},breach:{label:'Data breach',color:'#6b2a6e',drill:'Privacy breach notification'},kev:{label:'Exploited vuln',color:'#006767',drill:'Emergency patch & isolate'},advisory:{label:'Advisory',plural:'Advisories',color:'#3d6bff',drill:'Patch and isolate'},malware:{label:'Malware',plural:'Malware',color:'#d97706',drill:'Malware containment'}};
let rn;try{rn=new Intl.DisplayNames(['en'],{type:'region'})}catch(e){}
const cn=c=>{if(!c)return '';try{return rn?rn.of(String(c).toUpperCase()):c}catch(e){return c}};
const cap=s=>s?String(s).replace(/[_-]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase()):'';
const pd=s=>{if(!s)return null;let t=String(s).trim();if(/^\d{4}-\d\d-\d\d$/.test(t))t+='T12:00:00Z';else{if(/^\d{4}-\d\d-\d\d \d/.test(t))t=t.replace(' ','T');if(t.includes('T')&&!/[zZ]|[+-]\d\d:?\d\d$/.test(t))t+='Z'}const d=new Date(t);return isNaN(d)?null:d};
const ago=d=>{const m=Math.max(0,Math.round((Date.now()-d)/60000));if(m<60)return m+' min ago';const h=Math.round(m/60);if(h<48)return h+' h ago';return Math.round(h/24)+' d ago'};
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
async function get(url,ms=8000,headers){const c=new AbortController();const t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(url,{signal:c.signal,headers:headers||{}});if(!r.ok)throw new Error(r.status);return await r.json()}finally{clearTimeout(t)}}
const H=36e5,D=864e5,now=()=>Date.now();
const SRC={
ransomware:{name:'ransomware.live',href:'https://www.ransomware.live',async fetch(){const j=await get('https://api.ransomware.live/v2/recentvictims');const a=Array.isArray(j)?j:(j.victims||j.data||[]);return a.map(v=>{const s=cap(v.activity||v.sector||'');const c=(v.country||'').toUpperCase();return{type:'ransomware',title:(s&&!/not found|unknown/i.test(s)?s:'Organisation')+(c?' · '+cn(c):''),meta:'Ransomware claim'+(v.group||v.group_name?' by '+cap(v.group||v.group_name):'')+' · name withheld',d:pd(v.discovered||v.published||v.attackdate),c,s}})},
sample(){return[['Healthcare','US','Akira',1],['Manufacturing','DE','Qilin',3],['Financial Services','GB','Play',6],['Education','AU','Rhysida',9],['Logistics','IN','Lockbit5',13],['Retail','CA','Safepay',17],['Public Sector','FR','Medusa',21]].map(x=>({type:'ransomware',title:x[0]+' · '+cn(x[1]),meta:'Ransomware claim by '+x[2]+' · name withheld',d:new Date(now()-x[3]*H),c:x[1],s:x[0],sample:1}))}},
attack:{name:'ransomware.live press tracker',href:'https://www.ransomware.live',async fetch(){const j=await get('https://api.ransomware.live/v2/recentcyberattacks');const a=Array.isArray(j)?j:(j.data||j.attacks||[]);return a.map(v=>{const c=(v.country||'').toUpperCase();let host='';try{host=new URL(v.url||v.link).hostname.replace(/^www\./,'')}catch(e){}return{type:'attack',title:v.title||v.victim||'Reported cyberattack',meta:[cn(c),host?'via '+host:''].filter(Boolean).join(' · ')||'Press report',d:pd(v.date||v.added||v.published),url:v.url||v.link||'',c}}).filter(x=>x.title)},
sample(){return[['Regional hospital network diverts ambulances after cyberattack','US',2],['Port operator halts container systems following network intrusion','NL',8],['City council services offline after IT security incident','GB',15],['Airline check-in disrupted by third-party supplier breach','DE',27],['University suspends online exams after attack on IT systems','AU',40]].map(x=>({type:'attack',title:x[0],meta:cn(x[1])+' · press report',d:new Date(now()-x[2]*H),c:x[1],sample:1}))}},
breach:{name:'Have I Been Pwned',href:'https://haveibeenpwned.com/PwnedWebsites',async fetch(){const a=await get('https://haveibeenpwned.com/api/v3/breaches');return a.filter(v=>!v.IsSpamList).map(v=>({type:'breach',title:v.Title+' data breach',meta:(v.PwnCount||0).toLocaleString()+' accounts'+(v.DataClasses&&v.DataClasses.length?' · '+v.DataClasses.slice(0,3).join(', '):''),d:pd(v.AddedDate),n:v.PwnCount||0,url:'https://haveibeenpwned.com/PwnedWebsites#'+encodeURIComponent(v.Name)}))},
sample(){return[['Online retailer',1240000,'Email addresses, Names, Phone numbers',1],['Fitness app',3800000,'Email addresses, Passwords, Locations',4],['Ticketing platform',560000,'Email addresses, Purchases, Names',9],['Recruitment portal',910000,'Email addresses, Employers, Job titles',16]].map(x=>({type:'breach',title:x[0]+' data breach',meta:x[1].toLocaleString()+' accounts · '+x[2],d:new Date(now()-x[3]*D),n:x[1],sample:1}))}},
kev:{name:'CISA Known Exploited Vulnerabilities',href:'https://www.cisa.gov/known-exploited-vulnerabilities-catalog',async fetch(){const j=await get('https://raw.githubusercontent.com/cisagov/kev-data/main/known_exploited_vulnerabilities.json',10000);return(j.vulnerabilities||[]).map(v=>({type:'kev',title:v.cveID+' · '+v.vendorProject+' '+v.product,meta:v.vulnerabilityName+(v.knownRansomwareCampaignUse==='Known'?' · used in ransomware':''),d:pd(v.dateAdded),url:'https://nvd.nist.gov/vuln/detail/'+v.cveID,rw:v.knownRansomwareCampaignUse==='Known'}))},
sample(){return[['VPN appliance','Authentication bypass',1,1],['Email server','Remote code execution',2,0],['File transfer software','SQL injection',5,1],['Browser engine','Use-after-free',8,0],['Firewall OS','Command injection',12,1]].map(x=>({type:'kev',title:x[0]+' · '+x[1],meta:'Actively exploited'+(x[3]?' · used in ransomware':''),d:new Date(now()-x[2]*D),rw:!!x[3],sample:1}))}}
};
const EXTRA={
ghsa:{name:'GitHub Advisory Database',href:'https://github.com/advisories',async fetch(){const a=await get('https://api.github.com/advisories?per_page=20&type=reviewed&sort=published&direction=desc',10000,{Accept:'application/vnd.github+json'});const list=Array.isArray(a)?a:[];return list.filter(v=>v&&!v.withdrawn_at&&(v.severity==='critical'||v.severity==='high')).slice(0,12).map(v=>{const id=v.cve_id||v.ghsa_id||'Advisory';const url=v.html_url||'https://github.com/advisories';return{type:'advisory',title:id+' · '+(v.summary||'Security advisory'),meta:'GitHub advisory'+(v.severity?' · '+cap(v.severity):''),d:pd(v.published_at||v.updated_at),url,src:'GitHub Advisory Database',srcUrl:url}})},
sample(){return[['CVE-2026-1001','Remote code execution in a web framework','critical',1],['CVE-2026-1002','Authentication bypass in an identity service','high',2],['GHSA-xxxx-yyyy','Privilege escalation in a package manager','high',4]].map(x=>({type:'advisory',title:x[0]+' · '+x[1],meta:'GitHub advisory · '+cap(x[2]),d:new Date(now()-x[3]*D),src:'GitHub Advisory Database',srcUrl:'https://github.com/advisories',sample:1}))}},
circl:{name:'CIRCL CVE Search',href:'https://cve.circl.lu/',async fetch(){const j=await get('https://cve.circl.lu/api/last/20',10000);const list=Array.isArray(j)?j:(j&&Array.isArray(j.results)?j.results:j&&Array.isArray(j.data)?j.data:j&&Array.isArray(j.vulnerabilities)?j.vulnerabilities:[]);const pkgDesc=v=>{const pkgs=v&&v.packages;if(!pkgs||typeof pkgs!=='object')return '';for(const name of Object.keys(pkgs)){const d=pkgs[name]&&pkgs[name].description;if(d)return (name?name+': ':'')+d}return ''};return list.map(v=>{const meta=v.cveMetadata||{};const aliases=Array.isArray(v.aliases)?v.aliases:[];const cve=aliases.find(a=>/^CVE-\d{4}-\d+$/i.test(String(a)))||(/^CVE-\d{4}-\d+$/i.test(String(v.issue||''))?v.issue:'')||((String(v.id||'').match(/CVE-\d{4}-\d+/i)||[])[0]);const id=cve||meta.cveId||v.id||v.cve||'';const url=id?'https://cve.circl.lu/cve/'+encodeURIComponent(id):'https://cve.circl.lu/';const cna=v.containers&&v.containers.cna;const desc=cna&&Array.isArray(cna.descriptions)?cna.descriptions[0]:null;const summary=String(v.details||v.summary||v.title||v.description||(cna&&cna.title)||(desc&&desc.value)||pkgDesc(v)||'Newly published vulnerability').replace(/\s+/g,' ').trim();const when=v.published||v.Published||v.published_at||meta.datePublished||v.modified||v.Modified||meta.dateUpdated;return{type:'advisory',title:(id?id+' · ':'')+summary.slice(0,140),meta:'Newly published CVE'+(v.cvss?' · CVSS '+v.cvss:''),d:pd(when),url,src:'CIRCL CVE Search',srcUrl:url}}).filter(x=>x.title&&x.d).slice(0,12)},
sample(){return[['CVE-2026-2101','Out-of-bounds write in a VPN gateway',1],['CVE-2026-2102','SQL injection in a customer portal',2],['CVE-2026-2103','Path traversal in a file-sharing appliance',3]].map(x=>({type:'advisory',title:x[0]+' · '+x[1],meta:'Newly published CVE',d:new Date(now()-x[2]*D),src:'CIRCL CVE Search',srcUrl:'https://cve.circl.lu/',sample:1}))}},
ghmalware:{name:'GitHub Malware Advisories',href:'https://github.com/advisories?query=type%3Amalware',async fetch(){const a=await get('https://api.github.com/advisories?type=malware&per_page=20&sort=published&direction=desc',10000,{Accept:'application/vnd.github+json'});const list=Array.isArray(a)?a:[];return list.filter(v=>v&&!v.withdrawn_at).slice(0,12).map(v=>{const id=v.ghsa_id||v.cve_id||'Malware advisory';const url=v.html_url||'https://github.com/advisories?query=type%3Amalware';return{type:'malware',title:id+' · '+(v.summary||'Malware advisory'),meta:'GitHub malware advisory'+(v.severity?' · '+cap(v.severity):''),d:pd(v.published_at||v.updated_at),url,src:'GitHub Malware Advisories',srcUrl:url}})},
sample(){return[['GHSA-m001','Malicious package steals install tokens',1],['GHSA-m002','Typosquat library drops a loader',2],['GHSA-m003','Compromised release publishes a backdoor',3]].map(x=>({type:'malware',title:x[0]+' · '+x[1],meta:'GitHub malware advisory',d:new Date(now()-x[2]*D),src:'GitHub Malware Advisories',srcUrl:'https://github.com/advisories?query=type%3Amalware',sample:1}))}}
};
// tmb-backend already polls/dedupes/persists all 4 sources server-side
// (livethreats app, same Django service as everything else) -- try it
// first so this page doesn't call ransomware.live/HIBP/CISA straight
// from the browser (where HIBP/CISA block CORS anyway). Falls back to
// the old direct-fetch-per-source + sample behavior below if the
// backend isn't configured or can't be reached.
// No build step processes this plain file (unlike src/utils/threatFeed.ts,
// which reads VITE_API_BASE_URL), so the real backend URL is hardcoded
// here -- override by setting window.TMP_API_BASE before this script
// loads (see live-threats.html) if it ever needs to point elsewhere.
const API_BASE=(window.TMP_API_BASE||'https://tmb-backend.onrender.com').replace(/\/$/,'');
async function fromBackend(){
  if(!API_BASE)return null;
  try{
    const j=await get(API_BASE+'/api/threats?days=90');
    const rows=Array.isArray(j&&j.items)?j.items:[];
    if(!rows.length)return null;
    const items=rows.map(r=>({type:r.type,title:r.title,meta:r.meta,d:pd(r.d),url:r.url,c:r.c,s:r.s,n:r.n,rw:r.rw,src:r.src,srcUrl:r.srcUrl})).filter(x=>T[x.type]&&x.d);
    if(!items.length)return null;
    const status={};
    Object.keys(SRC).forEach(k=>{const st=(j.status||{})[k]||{};status[k]={live:!!st.live,count:st.count||0,name:SRC[k].name,href:SRC[k].href}});
    return{items,status};
  }catch(e){return null}
}
async function loadExtras(allowSample){
  const items=[],status={};
  await Promise.all(Object.keys(EXTRA).map(async k=>{
    let it=[],live=false;
    try{it=(await EXTRA[k].fetch()).filter(x=>x.d&&x.title);live=it.length>0}catch(e){}
    if(!live&&allowSample)it=EXTRA[k].sample();
    status[k]={live,count:live||allowSample?it.length:0,name:EXTRA[k].name,href:EXTRA[k].href,sample:!live&&!!allowSample};
    if(live||allowSample)items.push(...it);
  }));
  return{items,status}
}
async function loadAll(){
  const viaBackend=await fromBackend();
  const extra=await loadExtras(!viaBackend);
  if(viaBackend){viaBackend.items.push(...extra.items);Object.assign(viaBackend.status,extra.status);viaBackend.items.sort((a,b)=>b.d-a.d);return viaBackend}
  const out={items:[],status:{}};await Promise.all(Object.keys(SRC).map(async k=>{let it=[],live=false;try{it=(await SRC[k].fetch()).filter(x=>x.d);live=it.length>0}catch(e){}if(!live)it=SRC[k].sample();out.status[k]={live,count:it.length,name:SRC[k].name,href:SRC[k].href,sample:!live};out.items.push(...it)}));
  out.items.push(...extra.items);Object.assign(out.status,extra.status);out.items.sort((a,b)=>b.d-a.d);return out}
function stats(items){const w=(t,ms)=>items.filter(x=>x.type===t&&now()-x.d<ms);const b30=w('breach',30*D);return{rw24:w('ransomware',D).length,rwTotal:items.filter(x=>x.type==='ransomware').length,atk7:w('attack',7*D).length,br30:b30.length,acc30:b30.reduce((s,x)=>s+(x.n||0),0),kev30:w('kev',30*D).length,kevRw30:w('kev',30*D).filter(x=>x.rw).length,countries:new Set(items.map(x=>x.c).filter(Boolean)).size}}
const fmt=n=>n>=1e9?(n/1e9).toFixed(1)+'B':n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e3?Math.round(n/1e3)+'K':String(n);
const uid=x=>{let h=0;const s=x.type+'|'+x.title;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return 't-'+(h>>>0).toString(36)};
const samples=()=>Object.keys(SRC).flatMap(k=>SRC[k].sample()).concat(Object.keys(EXTRA).flatMap(k=>EXTRA[k].sample())).sort((a,b)=>b.d-a.d);
function srcOf(x){if(!x||x.sample)return null;if(x.srcUrl&&/^https?:\/\//.test(x.srcUrl))return{name:x.src||'Source',url:x.srcUrl};const S=SRC[x.type];if(!S)return null;if(x.type==='attack'&&x.url){let h='';try{h=new URL(x.url).hostname.replace(/^www\./,'')}catch(e){}return{name:h||S.name,url:x.url}}if(x.type==='breach'&&x.url)return{name:S.name,url:x.url};if(x.type==='kev'){const m=/^CVE-\d+-\d+/.exec(x.title||'');return{name:'CISA KEV',url:S.href+(m?'?search_api_fulltext='+m[0]:'')}}return{name:S.name,url:S.href}}
window.TMPFeed={T,id:uid,loadAll,samples,stats,ago,esc,fmt,D,H,src:srcOf,sourceOrder:[...Object.keys(SRC),...Object.keys(EXTRA)]};
})();
