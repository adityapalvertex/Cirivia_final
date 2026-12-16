(function(){
"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ICON={
home:'<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
chat:'<path d="M4 5h16v11H9.5L4 20z"/>',
users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-4 3.2-6 6.5-6s6 2 6.5 6"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.6 0 4.2 1.7 4.5 5"/>',
circles:'<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/>',
cal:'<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
pin:'<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
feed:'<path d="M4 6h16M4 12h16M4 18h10"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4.5 4-6.5 8-6.5s7.2 2 8 6.5"/>',
bell:'<path d="M6 17v-6a6 6 0 0 1 12 0v6l1.5 2h-15z"/><path d="M10 21.5h4"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
send:'<path d="M4 12l16-8-6 17-3-7z"/>',
heart:'<path d="M12 20s-8-4.8-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.2 12 20 12 20z"/>',
check:'<path d="M5 12.5l4.5 4.5L19 7"/>',
x:'<path d="M6 6l12 12M18 6L6 18"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>',
moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
back:'<path d="M15 5l-7 7 7 7"/>',
search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
bolt:'<path d="M13 3L5 13h6l-1 8 8-10h-6z"/>',
lock:'<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/>',
more:'<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
info:'<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.1"/>',
trash:'<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>'
};
const ic=(n,s=20)=>`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;
const logo=(s=30)=>`<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true"><circle cx="11.5" cy="14" r="8" fill="none" stroke="var(--accent)" stroke-width="2.6"/><circle cx="20.5" cy="14" r="8" fill="none" stroke="var(--ink)" stroke-width="2.6" opacity=".85"/><path d="M16 8.2a8 8 0 0 1 0 11.6 8 8 0 0 1 0-11.6z" fill="var(--sun)"/></svg>`;

/* ---------- time helpers (sample week: Mon 14 - Sun 20 Dec 2026) ---------- */
const DN=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],DL=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const dl=d=>`${DN[d]} ${14+d} Dec`;
const tf=h=>h%24===0?'12 am':h<12?h+' am':h===12?'12 pm':(h-12)+' pm';
const tr=(s,e)=>{const a=tf(s).split(' '),b=tf(e).split(' ');return a[1]===b[1]?`${a[0]}–${b[0]} ${b[1]}`:`${tf(s)}–${tf(e)}`};
const NOW_D=0,NOW_H=11;
const clock=()=>new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit'});
const nid=()=>'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const desktop=()=>matchMedia('(min-width:861px)').matches;

/* ---------- sample data ---------- */
const spec=(s)=>{const g=Array.from({length:7},()=>Array(24).fill(false));s.split(',').forEach(t=>{t=t.trim();if(!t)return;const m=t.match(/^(\w{3}) (\d+)-(\d+)$/);const d=DN.indexOf(m[1]);for(let h=+m[2];h<+m[3];h++)g[d][h]=true});return g};
const mk=(id,first,last,hue,handle,bio,status,note,free)=>({id,first,last,name:first+' '+last,hue,handle,bio,status,note,g:spec(free)});
const P={};
[
mk('me','Aanya','Rao',165,'@aanya','Product designer and chai loyalist. Always up for a long walk.','free','Free after 6','Mon 19-22,Tue 12-14,Tue 19-22,Wed 18-22,Thu 12-14,Thu 19-21,Fri 17-22,Sat 10-22,Sun 9-20'),
mk('kabir','Kabir','Mehta',25,'@kabirm','Runs the Sunday Table. Will research a brunch menu for three days.','busy','In a workshop until 4','Mon 18-22,Tue 19-22,Wed 8-12,Wed 19-22,Thu 19-22,Fri 18-22,Sat 12-18,Sun 9-18'),
mk('zoya','Zoya','Khan',340,'@zoyak','Brand strategist. Believes every problem can be solved with a second chai.','free','Out of calls at 5','Mon 20-22,Tue 12-14,Tue 20-22,Wed 17-22,Thu 20-22,Fri 16-22,Sat 14-22,Sun 10-16'),
mk('meera','Meera','Nair',200,'@meeran','Architect. Collects filter coffee spots and unfinished sketchbooks.','free','Around Jayanagar','Mon 19-21,Wed 18-22,Thu 18-22,Fri 19-22,Sat 9-20,Sun 11-19'),
mk('dev','Dev','Sharma',270,'@devs','Backend engineer. Weekend cyclist. Terrible at deciding where to eat.','away','Travelling, back Wed','Tue 18-22,Wed 20-22,Fri 18-22,Sat 11-22,Sun 8-14'),
mk('rohan','Rohan','Iyer',130,'@rohan.i','Trail lead. Leaves at 4:30 am and calls it reasonable.','busy','Sleeping early','Mon 18-22,Wed 19-22,Sat 8-18,Sun 8-12'),
mk('ishita','Ishita','Bose',310,'@ishitab','Doctor in training. Currently sleeping in 40 minute increments.','busy','On shift till 8 pm','Tue 19-22,Thu 19-22,Fri 17-22,Sat 10-20,Sun 12-20'),
mk('arjun','Arjun','Pillai',60,'@arjunp','Photographer. Will stop mid-trail for a good shadow.','free','Free this evening','Mon 20-22,Fri 18-22,Sat 8-16,Sun 8-12')
].forEach(p=>P[p.id]=p);
const FRIENDS=['kabir','zoya','meera','dev','rohan','ishita','arjun'];
const CIRCLES=[
{id:'sunday',name:'Sunday Table',hue:38,members:['me','kabir','zoya','meera','dev'],blurb:'Brunch, slowly. Every other Sunday, somewhere new.'},
{id:'trail',name:'Trail Crew',hue:150,members:['me','rohan','arjun','kabir','ishita'],blurb:'Early starts, long walks, a good breakfast after.'},
{id:'flat',name:'Flat 4B',hue:325,members:['me','zoya','ishita','meera'],blurb:'Four years of one fridge. Still the chat that never sleeps.'}
];
const C=id=>CIRCLES.find(c=>c.id===id);
const MEMORIES={
sunday:[
 {title:'Pesarattu in the rain',date:'29 Nov',place:'Malleshwaram',note:'Nobody planned for the rain and nobody left. Dev ordered a third round and denied it.',who:['me','kabir','zoya','meera','dev']},
 {title:'The brunch that became lunch',date:'15 Nov',place:'Indiranagar',note:'Booked for 11, sat down at 12:20, left at 4. Zoya now has a reputation.',who:['me','kabir','zoya','meera']},
 {title:'Kabir\'s birthday table',date:'25 Oct',place:'Kabir\'s terrace',note:'Eleven dishes, one cake, zero plates left.',who:['me','kabir','zoya','meera','dev']}],
trail:[
 {title:'Savandurga at first light',date:'8 Nov',place:'Savandurga',note:'Left at 4:30. The fog lifted at 6:40 and everybody stopped talking for a minute.',who:['me','rohan','arjun','ishita']},
 {title:'Nandi Hills, take one',date:'11 Oct',place:'Nandi Hills',note:'Clouds. Excellent breakfast, though.',who:['me','rohan','arjun','kabir']}],
flat:[
 {title:'Diwali, flat edition',date:'8 Nov',place:'Koramangala',note:'Rangoli by committee. Meera redid it twice.',who:['me','zoya','ishita','meera']},
 {title:'Four year reunion',date:'2 Aug',place:'The old terrace',note:'Same chairs, same fridge noise, different jobs.',who:['me','zoya','ishita','meera']}]
};
const S={
 view:'today',circleOpen:null,chat:null,notifOpen:false,modal:null,opener:null,enter:false,
 fFilter:'all',fq:'',feedFilter:'all',theme:'system',
 avail:{mode:'overlap',sel:['kabir','zoya','meera','dev']},
 drafts:{},draft:{t:'',aud:null,mood:''},pfd:null,replying:null,replyText:'',
 convos:[
  {id:'dm-zoya',type:'dm',who:'zoya',unread:1,msgs:[
    {f:'zoya',d:'Today',t:'9:12 am',x:'Three hours of reviews survived. I need a chai and a human.'},
    {f:'me',d:'Today',t:'9:20 am',x:'Depends who else is free.'},
    {f:'zoya',d:'Today',t:'10:31 am',x:'Meera maybe. Third Wave at 5:30?'}]},
  {id:'g-sunday',type:'group',circle:'sunday',unread:3,msgs:[
    {f:'kabir',d:'Yesterday',t:'6:10 pm',x:'Found a place with a courtyard. Looks perfect for Sunday.'},
    {f:'meera',d:'Yesterday',t:'6:22 pm',x:'Is there filter coffee or only the fancy kind?'},
    {f:'kabir',d:'Yesterday',t:'6:25 pm',x:'Both. I checked the menu three times.'},
    {f:'kabir',d:'Today',t:'8:05 am',card:'m1'},
    {f:'dev',d:'Today',t:'8:40 am',x:'Back Wednesday, so Sunday works. Vote counted, I promise.'}]},
  {id:'g-trail',type:'group',circle:'trail',unread:0,msgs:[
    {f:'rohan',d:'Yesterday',t:'5:02 pm',x:'Route recced. Parking is a nightmare, so carpool or suffer.'},
    {f:'arjun',d:'Yesterday',t:'5:40 pm',x:'I will bring the good camera. And thermos.'},
    {f:'rohan',d:'Today',t:'7:50 am',card:'m2'}]},
  {id:'dm-kabir',type:'dm',who:'kabir',unread:0,msgs:[
    {f:'me',d:'Sat',t:'4:12 pm',x:'Can you do the Cubbon thing on the 19th?'},
    {f:'kabir',d:'Sat',t:'4:30 pm',x:'Yes. Bringing the good bat this time.'}]},
  {id:'g-flat',type:'group',circle:'flat',unread:0,msgs:[
    {f:'ishita',d:'Yesterday',t:'9:15 pm',x:'Someone please bring the Monopoly board that ruined us all.'},
    {f:'zoya',d:'Yesterday',t:'9:31 pm',x:'I will bring snacks. You bring the board and your apology.'}]},
  {id:'dm-meera',type:'dm',who:'meera',unread:0,msgs:[
    {f:'meera',d:'Fri',t:'6:00 pm',x:'Found a filter coffee place. Taking applications for Saturday.'},
    {f:'me',d:'Fri',t:'6:20 pm',x:'Applying. Cover letter attached.'}]}
 ],
 meetups:[
  {id:'m1',title:'Sunday brunch at a new place',circle:'sunday',host:'kabir',place:'Courtyard cafe, Indiranagar',status:'voting',note:'Kabir found a place with a courtyard. Pick every time that works for you.',
   options:[{id:'o1',day:'Sun 20 Dec',time:'11 am–1 pm',d:6,s:11,e:13,votes:['kabir','zoya']},{id:'o2',day:'Sun 20 Dec',time:'12–2 pm',d:6,s:12,e:14,votes:['kabir','meera','dev']},{id:'o3',day:'Sat 19 Dec',time:'11 am–1 pm',d:5,s:11,e:13,votes:[]}]},
  {id:'m2',title:'Nandi Hills sunrise',circle:'trail',host:'rohan',place:'Nandi Hills, east gate',status:'voting',note:'Carpool from Hebbal at 3:45 am. Yes, am.',
   options:[{id:'o1',day:'Sat 26 Dec',time:'4:45 am',votes:['rohan','arjun','ishita']},{id:'o2',day:'Sun 27 Dec',time:'4:45 am',votes:['rohan']}]},
  {id:'m3',title:'Pickup cricket at Cubbon Park',circle:'trail',host:'me',place:'Cubbon Park, bandstand gate',status:'confirmed',when:'Sat 19 Dec · 4–6 pm',slot:{d:5,s:16,e:18},going:['me','rohan','arjun','kabir'],maybe:['ishita'],myRsvp:'going',note:'Bring water. Kabir is bringing the good bat.',options:[]}
 ],
 pulse:{incoming:[{id:'p1',from:'zoya',text:'Chai at Third Wave, 5:30?',place:'Third Wave, Indiranagar',when:'Today · 5:30 pm',going:['zoya','meera'],resp:null}],sent:[]},
 requests:[{id:'neha',first:'Neha',last:'Kulkarni',hue:95,handle:'@nehak',mutual:['Zoya','Meera'],bio:'Illustrator and sourdough hobbyist.'},{id:'vikram',first:'Vikram',last:'Shetty',hue:230,handle:'@vikrams',mutual:['Rohan'],bio:'Runs half marathons for the snacks.'}],
 sentInv:[],
 notifs:[
  {id:'n1',ic:'bolt',cat:'pulse',x:'Zoya is free now and asked: chai at 5:30?',t:'12 min ago',u:true,go:'today'},
  {id:'n2',ic:'pin',cat:'meetups',x:'Rohan started a poll: Nandi Hills sunrise',t:'2 h ago',u:true,go:'meetups'},
  {id:'n3',ic:'pin',cat:'meetups',x:'Sunday Table: 3 of 5 have voted on brunch',t:'3 h ago',u:true,go:'meetups'},
  {id:'n4',ic:'feed',cat:'feed',x:'Ishita posted to Flat 4B',t:'Yesterday',u:false,go:'feed'}],
 posts:[
  {id:'f1',by:'meera',when:'1 h ago',aud:'sunday',mood:'Caffeinated',x:'Found the best filter coffee in Jayanagar. Taking applications for a Saturday run.',likes:['kabir','zoya'],cm:[{by:'zoya',x:'Applying. Cover letter attached.'}]},
  {id:'f2',by:'zoya',when:'3 h ago',aud:'all',mood:'Drained',x:'Four hours of back-to-back calls. If anyone is near Indiranagar at six, I will pay in chai.',likes:['meera'],cm:[]},
  {id:'f3',by:'rohan',when:'Yesterday',aud:'trail',mood:'Prepared',x:'Recced the Nandi route. Gate opens at 5, parking is a nightmare. Carpool or suffer.',likes:['arjun','ishita','me'],cm:[{by:'arjun',x:'Suffering is part of the brand.'}]},
  {id:'f4',by:'ishita',when:'Yesterday',aud:'flat',mood:'Nostalgic',x:'Flat 4B reunion energy. Someone please bring the Monopoly board that ruined us all.',likes:['zoya','meera'],cm:[]},
  {id:'f5',by:'kabir',when:'Sat',aud:'all',mood:'Smug',x:'Day three of no-meeting Fridays. Highly recommend.',likes:['dev'],cm:[]}
 ],
 priv:{avail:'Friends in my circles',feed:'One circle at a time',discover:true,receipts:true,showFree:true,memories:'Circle members only'},
 notifPref:{meetups:true,pulse:true,chat:true,feed:false,digest:true}
};

/* ---------- persistence (this browser only, versioned) ---------- */
const KEY='cirvia-demo-v3';let canStore=true,saveT=0;
const snap=()=>JSON.parse(JSON.stringify({v:3,P,FRIENDS,CIRCLES,MEMORIES,s:{convos:S.convos,meetups:S.meetups,pulse:S.pulse,requests:S.requests,sentInv:S.sentInv,notifs:S.notifs,posts:S.posts,priv:S.priv,notifPref:S.notifPref,avail:S.avail}}));
const INITIAL=snap();
function valid(d){try{return !!(d&&d.v===3&&d.P&&d.P.me&&Array.isArray(d.FRIENDS)&&Array.isArray(d.CIRCLES)&&d.CIRCLES.every(c=>c&&c.id&&Array.isArray(c.members))&&d.MEMORIES&&d.s&&['convos','meetups','requests','sentInv','notifs','posts'].every(k=>Array.isArray(d.s[k]))&&d.s.pulse&&Array.isArray(d.s.pulse.incoming)&&Array.isArray(d.s.pulse.sent)&&d.s.priv&&d.s.notifPref&&d.s.avail&&Array.isArray(d.s.avail.sel)&&Object.values(d.P).every(p=>p&&Array.isArray(p.g)&&p.g.length===7))}catch(e){return false}}
function apply(d){Object.keys(P).forEach(k=>delete P[k]);Object.assign(P,d.P);FRIENDS.splice(0,FRIENDS.length,...d.FRIENDS);CIRCLES.splice(0,CIRCLES.length,...d.CIRCLES);Object.keys(MEMORIES).forEach(k=>delete MEMORIES[k]);Object.assign(MEMORIES,d.MEMORIES);Object.assign(S,d.s)}
function save(){clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(snap()))}catch(e){canStore=false}},250)}
function flush(){clearTimeout(saveT);try{localStorage.setItem(KEY,JSON.stringify(snap()))}catch(e){canStore=false}}
window.addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')flush()});
function load(){try{const r=localStorage.getItem(KEY);if(!r)return;const d=JSON.parse(r);if(valid(d))apply(d);else localStorage.removeItem(KEY)}catch(e){canStore=false}}

/* ---------- availability logic ---------- */
const booked=(i,d,h)=>S.meetups.some(m=>m.status==='confirmed'&&m.slot&&m.slot.d===d&&h>=m.slot.s&&h<m.slot.e&&m.going.includes(i));
const bookedBy=(i,d,h)=>S.meetups.find(m=>m.status==='confirmed'&&m.slot&&m.slot.d===d&&h>=m.slot.s&&h<m.slot.e&&m.going.includes(i));
const free=(i,d,h)=>!!(P[i]&&P[i].g[d][h])&&!booked(i,d,h);
function windows(ids,min=2){const out=[];for(let d=0;d<7;d++){let s=null;for(let h=8;h<=22;h++){const ok=h<22&&(d>NOW_D||h>=NOW_H)&&ids.every(i=>free(i,d,h));if(ok&&s===null)s=h;if(!ok&&s!==null){if(h-s>=min)out.push({d,s,e:h,len:h-s});s=null}}}return out}
const best=(ids,n=5)=>windows(ids).sort((a,b)=>b.len-a.len||a.d-b.d||a.s-b.s).slice(0,n);
const nextWith=id=>windows(['me',id]).sort((a,b)=>a.d-b.d||a.s-b.s)[0];
const freeHours=id=>{let n=0;for(let d=0;d<7;d++)for(let h=8;h<22;h++)if(free(id,d,h))n++;return n};

/* ---------- small components ---------- */
const av=(id,sz=40,ring=true)=>{const p=P[id];if(!p)return '';const f=ring&&p.status==='free'&&(id!=='me'||S.priv.showFree);return `<span class="av${f?' free':''}" style="--sz:${sz}px;--h:${p.hue}" title="${esc(p.name)}">${esc(p.first[0]+p.last[0])}</span>`};
const stack=(ids,sz=28,max=5)=>`<span class="stack">${ids.slice(0,max).map(i=>av(i,sz,false)).join('')}${ids.length>max?`<span class="av more-n" style="--sz:${sz}px">+${ids.length-max}</span>`:''}</span>`;
const cdot=c=>c?`<span class="cdot" style="--h:${c.hue}"></span>`:'';
const cico=(c,sz=40)=>`<span class="circ-ico" style="--h:${c.hue};width:${sz}px;height:${sz}px">${ic('circles',Math.round(sz*.5))}</span>`;
const nm=id=>id==='me'?'You':(P[id]?P[id].first:'Someone');
const sw=(on,act,arg,label)=>`<button class="sw" role="switch" aria-checked="${on}" aria-label="${esc(label)}" data-act="${act}" data-arg="${arg||''}"></button>`;
const empty=(art,h,p,btn='')=>`<div class="empty"><div class="art">${art}</div><h3>${h}</h3><p>${p}</p>${btn}</div>`;
const emptyArt=()=>`<svg width="96" height="64" viewBox="0 0 96 64" aria-hidden="true"><circle cx="36" cy="32" r="22" fill="none" stroke="var(--accent)" stroke-width="3" stroke-dasharray="3 6" stroke-linecap="round"/><circle cx="60" cy="32" r="22" fill="none" stroke="var(--ink2)" stroke-width="3" stroke-dasharray="3 6" stroke-linecap="round" opacity=".6"/><path d="M48 12.6a22 22 0 0 1 0 38.8 22 22 0 0 1 0-38.8z" fill="var(--sun)" opacity=".85"/></svg>`;
const unreadChat=()=>S.convos.reduce((n,c)=>n+c.unread,0);
const needVote=()=>S.meetups.filter(m=>m.status==='voting'&&!m.options.some(o=>o.votes.includes('me')));
const visNotifs=()=>S.notifs.filter(n=>S.notifPref[n.cat]!==false);
const audName=a=>a==='all'?'All friends':(C(a)?C(a).name:'Circle');
const toast=t=>{const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),2800)};
const root=document.documentElement,HOST_THEME=root.getAttribute('data-theme');
const isDark=()=>{const a=root.getAttribute('data-theme');return a?a==='dark':matchMedia('(prefers-color-scheme: dark)').matches};

/* ---------- views ---------- */
const NAV=[['today','Today','home'],['messages','Messages','chat'],['friends','Friends','users'],['circles','Circles','circles'],['availability','Free time','cal'],['meetups','Meetups','pin'],['feed','Feed','feed'],['profile','You','user']];
const VIEWS={};

VIEWS.today=()=>{
 const sun=C('sunday')||CIRCLES[0];const w=sun?best(sun.members)[0]:null;
 const hr=new Date().getHours();const hi=hr<12?'Good morning':hr<18?'Good afternoon':'Good evening';
 const freeNow=FRIENDS.filter(i=>P[i].status==='free');
 const nv=needVote();const inv=S.pulse.incoming.filter(p=>!p.resp);
 const conf=S.meetups.filter(m=>m.status==='confirmed'&&m.myRsvp!=='no');
 const mem=(MEMORIES.sunday||[])[1];
 const orbit=w?`<div class="orbit"><svg viewBox="0 0 300 190" aria-hidden="true"><circle cx="105" cy="95" r="70" fill="none" stroke="var(--bg)" stroke-opacity=".5" stroke-width="2.5"/><circle cx="195" cy="95" r="70" fill="none" stroke="var(--bg)" stroke-opacity=".5" stroke-width="2.5"/><path d="M150 36.5a70 70 0 0 1 0 117 70 70 0 0 1 0-117z" fill="var(--sun)"/></svg>
  <div class="who" style="left:12%;top:36%">${stack(sun.members.slice(0,3),34,3)}</div><div class="who" style="right:12%;top:36%">${stack(sun.members.slice(3),34,3)}</div></div>`:'';
 return `<div class="page">
 <div class="ph"><div><div class="eyebrow">${DL[NOW_D]}, 14 December · sample week</div><h1>${hi}, ${esc(P.me.first)}.</h1><p>${inv.length?`${inv.length} spontaneous invite waiting. `:''}${nv.length?`${nv.length} meetup${nv.length>1?'s':''} need your vote.`:'You are caught up on votes.'}</p></div>
  <button class="btn pri" data-act="modal" data-arg="pulse">${ic('bolt',18)} Free right now?</button></div>
 ${sun?`<section class="hero" aria-label="Best time this week">
  <div><div class="eyebrow">Best shared time this week · ${esc(sun.name)}</div>
  ${w?`<h2>${dl(w.d)}, ${tr(w.s,w.e)}</h2><p>All ${sun.members.length} of you are free for ${w.len} hours. Locked-in plans are already taken out.</p>
  <div class="actions"><button class="btn sun" data-act="newmeet" data-arg="${sun.id}:${w.d}:${w.s}:${w.e}">Plan something</button><button class="btn ghost" data-act="seeoverlap" data-arg="${sun.id}">See the overlap</button></div>`
  :`<h2>No shared stretch yet</h2><p>Nobody in ${esc(sun.name)} overlaps for two hours this week. Ask the group to open a weekend slot.</p><div class="actions"><button class="btn ghost" data-act="seeoverlap" data-arg="${sun.id}">See the overlap</button></div>`}</div>${orbit}</section>`:''}
 <div class="today-grid"><div class="stackcol">
  <section class="card"><h2>Free right now</h2>
   ${freeNow.length?`<div class="freestrip">${freeNow.map(i=>`<button data-act="modal" data-arg="pulse:${i}" aria-label="Ask ${esc(P[i].first)}">${av(i,52)}<span class="nm">${esc(P[i].first)}</span><span class="muted small" style="font-weight:500">${esc(P[i].note)}</span></button>`).join('')}</div>`
   :empty(emptyArt(),'Nobody is marked free','Switch on “I’m free” and friends who can see your status get a marigold ring around your photo.')}</section>
  <section class="card"><h2>Needs your vote</h2>
   ${nv.length?nv.map(m=>`<div class="item"><span class="circ-ico" style="--h:${(C(m.circle)||{hue:150}).hue}">${ic('pin',20)}</span><div class="grow"><b>${esc(m.title)}</b><span class="muted small">${esc(audName(m.circle))} · ${m.options.length} time options</span></div><button class="btn sm pri" data-act="go" data-arg="meetups">Vote</button></div>`).join('')
   :empty(emptyArt(),'All votes are in','New polls from your circles will show up here.')}</section>
  <section class="card"><h2>Coming up</h2>
   ${conf.length?conf.map(m=>`<div class="item"><span class="circ-ico" style="--h:${(C(m.circle)||{hue:150}).hue}">${ic('cal',20)}</span><div class="grow"><b>${esc(m.title)}</b><span class="muted small">${esc(m.when)} · ${esc(m.place)}</span></div>${stack(m.going,28,4)}</div>`).join(''):empty(emptyArt(),'Nothing on the calendar','Lock in a time on any poll and it lands here.')}</section>
 </div><div class="stackcol">
  ${inv.map(p=>`<div class="invite">${av(p.from,44,false)}<div class="grow" style="flex:1"><b>${esc(P[p.from].first)} · ${esc(p.when)}</b><div style="margin:2px 0 10px">${esc(p.text)} <span style="opacity:.75">${esc(p.place)}</span></div><div class="row"><button class="btn sm pri" data-act="pulse-resp" data-arg="${p.id}:yes">I’m in</button><button class="btn sm" data-act="pulse-resp" data-arg="${p.id}:no">Can’t today</button></div></div></div>`).join('')}
  ${S.pulse.incoming.filter(p=>p.resp).map(p=>`<div class="card"><div class="row"><span class="pill ${p.resp==='yes'?'acc':''}">${p.resp==='yes'?'You’re in':'Passed'}</span><span class="muted small">${esc(P[p.from].first)}: ${esc(p.text)}</span></div></div>`).join('')}
  ${S.pulse.sent.map(p=>`<div class="card"><div class="eyebrow">You asked · ${esc(p.when)}</div><div style="margin:6px 0 10px">${esc(p.text)}</div><div class="row">${stack(p.to,28,5)}<span class="muted small">No replies in this demo</span></div></div>`).join('')}
  <section class="card"><h2>From your circles</h2>${S.posts.slice(0,2).map(postMini).join('')}<button class="btn ghost sm" style="margin-top:8px" data-act="go" data-arg="feed">Open feed</button></section>
  ${mem?`<section class="card"><div class="eyebrow">On this day · Sunday Table</div><div class="memory-q">${esc(mem.title)}</div><p class="muted small">${esc(mem.note)}</p><div class="row sp" style="margin-top:12px">${stack(mem.who,28)}<button class="btn sm ghost" data-act="opencircle" data-arg="sunday">Memories</button></div></section>`:''}
 </div></div><p class="proto">Prototype. Sample data for the week of 14 December. Nothing is sent to anyone. <button class="linkbtn" data-act="modal" data-arg="about">What is real and what is simulated</button></p></div>`;
};
function postMini(p){return `<div class="item"><span>${av(p.by,36,false)}</span><div class="grow"><b>${esc(nm(p.by))} <span class="muted small" style="font-weight:500">· ${esc(audName(p.aud))}</span></b><span class="muted small">${esc(p.x)}</span></div></div>`}

VIEWS.friends=()=>{
 const q=S.fq.trim().toLowerCase();
 let list=FRIENDS.filter(i=>!q||(P[i].name+P[i].handle).toLowerCase().includes(q));
 if(S.fFilter==='free')list=list.filter(i=>P[i].status==='free');
 else if(S.fFilter!=='all'&&C(S.fFilter))list=list.filter(i=>C(S.fFilter).members.includes(i));
 const card=i=>{const p=P[i],n=nextWith(i);const shared=CIRCLES.filter(c=>c.members.includes(i));
  return `<button class="card fcard" data-act="modal" data-arg="friend:${i}"><div class="row">${av(i,52)}<div style="flex:1;min-width:0"><b style="font:650 18px var(--fd)">${esc(p.name)}</b><div class="muted small">${esc(p.note)}</div></div></div>
   <div class="row wrap">${shared.map(c=>`<span class="pill">${cdot(c)}${esc(c.name)}</span>`).join('')||'<span class="muted small">No shared circle yet</span>'}</div>
   ${n?`<div class="nx">${ic('clock',16)} Both free ${dl(n.d)}, ${tr(n.s,n.e)}</div>`:`<div class="nx none">${ic('clock',16)} No shared 2 hour window this week</div>`}</button>`};
 return `<div class="page"><div class="ph"><div><h1>Friends</h1><p>${FRIENDS.length} people. Each card shows the next time you are both free.</p></div><button class="btn pri" data-act="modal" data-arg="addfriend">${ic('plus',18)} Add friend</button></div>
 ${S.requests.length?`<section class="card" style="margin-bottom:22px"><h2>Friend requests</h2>${S.requests.map(r=>`<div class="req"><span class="av" style="--sz:44px;--h:${r.hue}">${esc(r.first[0]+r.last[0])}</span><div style="flex:1;min-width:0"><b>${esc(r.first+' '+r.last)}</b><div class="muted small">${esc(r.handle)} · Mutual: ${esc(r.mutual.join(', '))}</div></div><button class="btn sm pri" data-act="accept" data-arg="${r.id}" aria-label="Accept ${esc(r.first)}">Accept</button><button class="btn sm" data-act="decline" data-arg="${r.id}" aria-label="Decline ${esc(r.first)}">Decline</button></div>`).join('')}</section>`
 :`<div class="card" style="margin-bottom:22px;padding:6px 20px">${empty(emptyArt(),'No pending requests','New requests appear here. Add a friend by handle to try the flow.')}</div>`}
 <div class="row wrap" style="margin-bottom:18px"><div class="search">${ic('search',18)}<input type="text" id="fq" placeholder="Search friends" value="${esc(S.fq)}" aria-label="Search friends"></div>
  <div class="chips"><button class="chip" aria-pressed="${S.fFilter==='all'}" data-act="ffilter" data-arg="all">Everyone</button><button class="chip" aria-pressed="${S.fFilter==='free'}" data-act="ffilter" data-arg="free">Free now</button>${CIRCLES.map(c=>`<button class="chip" aria-pressed="${S.fFilter===c.id}" data-act="ffilter" data-arg="${c.id}">${cdot(c)}${esc(c.name)}</button>`).join('')}</div></div>
 ${list.length?`<div class="fgrid">${list.map(card).join('')}</div>`:`<div class="card">${empty(emptyArt(),'No one matches','Try a different name, or clear the filter to see everyone.',`<button class="btn" data-act="clearf">Clear filters</button>`)}</div>`}</div>`;
};

function convMeta(c){if(c.type==='dm'){const p=P[c.who];return {name:p.name,sub:p.note,lead:av(c.who,42)}}const ci=C(c.circle)||{name:'Circle',hue:150,members:[]};return {name:ci.name,sub:`${ci.members.length} members`,lead:cico(ci,42)}}
const lastTxt=c=>{const m=c.msgs[c.msgs.length-1];if(!m)return 'No messages yet';const pre=m.f==='me'?'You: ':c.type==='group'?nm(m.f)+': ':'';return pre+(m.card?'Shared a meetup poll':m.x)};
VIEWS.messages=()=>{
 const cur=S.convos.find(c=>c.id===S.chat);
 const dms=S.convos.filter(c=>c.type==='dm'),gs=S.convos.filter(c=>c.type==='group');
 const row=c=>{const m=convMeta(c);const l=c.msgs[c.msgs.length-1];return `<button class="conv" data-act="openchat" data-arg="${c.id}" aria-current="${c.id===S.chat}">${m.lead}<div class="grow"><b><span>${esc(m.name)}</span><time>${l?esc(l.d==='Today'?l.t:l.d):''}</time></b><p>${esc(lastTxt(c))}</p></div>${c.unread?`<span class="un" role="img" aria-label="${c.unread} unread"></span>`:''}</button>`};
 let thread='';
 if(!cur)thread=`<div class="thread">${empty(emptyArt(),'Pick a conversation','Threads here are local to this demo. Groups are your circles, so a new circle gets a chat automatically.')}</div>`;
 else{const m=convMeta(cur);let lastDay='';
  const body=cur.msgs.length?cur.msgs.map((x,i)=>{let h='';if(x.d!==lastDay){lastDay=x.d;h=`<div class="day">${esc(x.d)}</div>`}
   const who=cur.type==='group'&&x.f!=='me'&&(i===0||cur.msgs[i-1].f!==x.f||cur.msgs[i-1].d!==x.d)?`<div class="mwho">${esc(nm(x.f))}</div>`:'';
   if(x.card){const mu=S.meetups.find(k=>k.id===x.card);if(!mu)return `${h}${who}<div class="m">Shared a meetup poll that no longer exists.</div>`;return `${h}${who}<button class="mcard" data-act="go" data-arg="meetups"><span class="pill ${mu.status==='confirmed'?'acc':'sun'}">${mu.status==='confirmed'?'Locked in':'Poll'}</span><div style="font:650 17px var(--fd);margin:8px 0 2px">${esc(mu.title)}</div><div class="muted small">${mu.status==='confirmed'?esc(mu.when):`${mu.options.length} time options · ${mu.options.reduce((n,o)=>n+o.votes.length,0)} votes`}</div></button>`}
   return `${h}${who}<div class="m${x.f==='me'?' me':''}">${esc(x.x)}<span class="mt">${esc(x.t)}</span></div>`}).join('')
   :empty(emptyArt(),'Say hello','This is the start of your thread with '+esc(m.name)+'. In this demo it stays in your browser.');
  const planArg=cur.type==='group'?`${cur.circle}:-1`:`friend:${cur.who}:-1`;
  thread=`<div class="thread"><div class="thead"><button class="iconbtn back" data-act="closechat" aria-label="Back to conversations">${ic('back')}</button>${m.lead}<div class="grow"><b>${esc(m.name)}</b><span class="muted small">${esc(m.sub)}</span></div>
   <button class="btn sm" data-act="newmeet" data-arg="${planArg}">${ic('pin',16)} Plan</button></div>
   <div class="msgs" id="msgs" role="log" aria-label="Messages with ${esc(m.name)}">${body}</div>
   <form class="composer" id="composer"><input type="text" id="msg" maxlength="1000" placeholder="Message ${esc(m.name)}" autocomplete="off" aria-label="Message" value="${esc(S.drafts[cur.id]||'')}"><button class="send" aria-label="Send message">${ic('send',18)}</button></form></div>`}
 return `<div class="page"><div class="ph"><div><h1>Messages</h1><p>Direct threads and your circle chats. Stored in this browser only.</p></div></div>
 <div class="chat${cur?' open':''}"><div class="clist"><h3>Direct</h3>${dms.map(row).join('')}<h3>Circles</h3>${gs.map(row).join('')}</div>${thread}</div></div>`;
};

VIEWS.circles=()=>{
 if(S.circleOpen&&C(S.circleOpen)){const c=C(S.circleOpen);const mus=S.meetups.filter(m=>m.circle===c.id);const mem=MEMORIES[c.id]||[];const w=best(c.members,1)[0];
  return `<div class="page"><button class="btn ghost sm" data-act="opencircle" data-arg="">${ic('back',16)} All circles</button>
  <div class="ph" style="margin-top:18px"><div class="row" style="align-items:center">${cico(c,56)}<div><h1>${esc(c.name)}</h1><p>${esc(c.blurb)}</p></div></div>
   <div class="row wrap"><button class="btn" data-act="openchat" data-arg="g-${c.id}">${ic('chat',16)} Open chat</button><button class="btn pri" data-act="newmeet" data-arg="${c.id}:-1">${ic('plus',16)} Plan a meetup</button></div></div>
  <div class="today-grid"><div class="stackcol">
   <section class="card"><h2>Memories</h2><form id="memform" style="margin:0 0 20px;display:flex;flex-direction:column;gap:10px" data-c="${c.id}"><div class="grid2"><input type="text" id="mt" maxlength="60" placeholder="Memory title" aria-label="Memory title"><input type="text" id="mp" maxlength="40" placeholder="Where" aria-label="Where"></div><input type="text" id="mn" maxlength="160" placeholder="A line to remember it by" aria-label="Note"><div><button class="btn sm pri">Add to timeline</button></div></form>
    ${mem.length?`<div class="tl" style="--h:${c.hue}">${mem.map(e=>`<div class="ev"><span class="muted small">${esc(e.date)} · ${esc(e.place)}</span><b>${esc(e.title)}</b><p class="muted">${esc(e.note)}</p>${stack(e.who,26,6)}</div>`).join('')}</div>`:empty(emptyArt(),'No memories yet','After a meetup, add a line or two here. The timeline is the circle’s shared history.')}</section></div>
   <div class="stackcol"><section class="card"><h2>Members</h2>${c.members.map(i=>`<div class="item"><span>${av(i,38)}</span><div class="grow"><b>${esc(P[i].name)}${i==='me'?' (you)':''}</b><span class="muted small">${esc(P[i].note)}</span></div></div>`).join('')}</section>
    <section class="card"><h2>Next shared time</h2>${w?`<div class="win"><div><b>${dl(w.d)}</b>${tr(w.s,w.e)} · everyone</div><button class="btn sm" data-act="newmeet" data-arg="${c.id}:${w.d}:${w.s}:${w.e}">Plan</button></div>`:'<p class="muted">No two hour overlap this week.</p>'}
    <h2 style="margin-top:18px">Plans</h2>${mus.length?mus.map(m=>`<div class="item"><div class="grow"><b>${esc(m.title)}</b><span class="muted small">${m.status==='confirmed'?esc(m.when):'Voting open'}</span></div><span class="pill ${m.status==='confirmed'?'acc':'sun'}">${m.status==='confirmed'?'Locked':'Voting'}</span></div>`).join(''):'<p class="muted">No plans yet.</p>'}</section></div></div></div>`}
 return `<div class="page"><div class="ph"><div><h1>Circles</h1><p>Small, private-by-design groups. Each one has a chat, a shared calendar overlap and a memory timeline.</p></div><button class="btn pri" data-act="modal" data-arg="newcircle">${ic('plus',18)} New circle</button></div>
 <div class="cgrid">${CIRCLES.map(c=>{const w=best(c.members,1)[0];return `<button class="card ccard" data-act="opencircle" data-arg="${c.id}"><div class="cband" style="--h:${c.hue}"><svg viewBox="0 0 300 96" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><circle cx="105" cy="48" r="52" fill="none" stroke="hsl(${c.hue} 55% 38%)" stroke-opacity=".45" stroke-width="2"/><circle cx="165" cy="48" r="52" fill="none" stroke="hsl(${c.hue} 55% 38%)" stroke-opacity=".45" stroke-width="2"/><circle cx="225" cy="48" r="52" fill="none" stroke="hsl(${c.hue} 55% 38%)" stroke-opacity=".45" stroke-width="2"/></svg></div>
  <div class="cbody"><h3>${esc(c.name)}</h3><p class="muted">${esc(c.blurb)}</p><div class="row sp">${stack(c.members,30,5)}<span class="pill ${w?'sun':''}">${w?'Free '+DN[w.d]+' '+tr(w.s,w.e):'No overlap'}</span></div></div></button>`}).join('')}</div></div>`;
};

VIEWS.availability=()=>{
 const a=S.avail;const ids=['me',...a.sel];const edit=a.mode==='edit';
 const wins=best(ids,5);
 let cells='';
 for(let h=8;h<22;h++){cells+=`<div class="hl" aria-hidden="true">${tf(h)}</div>`;for(let d=0;d<7;d++){cells+=cellHtml(d,h,ids,edit)}}
 const heads=DN.map((n,d)=>`<div class="dh${d===0?' today':''}" aria-hidden="${!edit}">${n}<b>${14+d}</b></div>`).join('');
 return `<div class="page"><div class="ph"><div><h1>Free time</h1><p>${edit?'Paint the hours you are open to plans. Drag across cells, or use the arrow keys and Space.':'Marigold blocks are hours when everyone you picked is free. Plans you locked in count as busy.'}</p></div>
  <div class="seg" role="group" aria-label="Mode"><button aria-pressed="${!edit}" data-act="amode" data-arg="overlap">Overlap</button><button aria-pressed="${edit}" data-act="amode" data-arg="edit">Edit mine</button></div></div>
 <div class="av-wrap"><section class="card"><div class="chips" style="margin-bottom:16px">
   ${edit?`<span class="pill acc" id="fh">${freeHours('me')} free hours this week</span>`:`${CIRCLES.map(c=>`<button class="chip" data-act="aselcircle" data-arg="${c.id}">${cdot(c)}${esc(c.name)}</button>`).join('')}${FRIENDS.map(i=>`<button class="chip" aria-pressed="${a.sel.includes(i)}" data-act="asel" data-arg="${i}">${esc(P[i].first)}</button>`).join('')}`}</div>
  <div class="agrid${edit?' edit':''}" id="agrid" ${edit?'role="group" aria-label="Your weekly availability. Arrow keys move, Space toggles."':'role="presentation"'}><div></div>${heads}${cells}</div>
  ${edit?'<p class="muted small" style="margin-top:12px">On a touch screen, scroll by dragging outside the grid.</p>':'<p class="sr">The grid is visual. The shared stretches are listed next to it as text.</p>'}
  <div class="legend">${edit?`<span><i style="background:var(--accent-soft);box-shadow:inset 0 0 0 1.5px var(--accent)"></i>You are free</span><span><i style="background:var(--surface2)"></i>Busy or private</span><span><i class="bk"></i>Locked-in plan</span>`:`<span><i style="background:var(--sun)"></i>Everyone free</span><span><i style="background:color-mix(in srgb,var(--accent) 35%,var(--surface2))"></i>Some free</span><span><i style="background:var(--surface2)"></i>Nobody</span>`}</div></section>
 <aside class="stackcol"><section class="card" id="wins">${winsHtml(wins,ids,edit)}</section>
  <section class="card"><div class="row"><span style="color:var(--accent)">${ic('lock',20)}</span><div><b>Who sees your grid</b><div class="muted small">Setting: ${esc(S.priv.avail)}. It is a stored preference here. Enforcing it needs a server.</div></div></div><button class="btn ghost sm" style="margin-top:12px" data-act="go" data-arg="profile">Privacy settings</button></section></aside></div></div>`;
};
function cellHtml(d,h,ids,edit){const past=d===NOW_D&&h<NOW_H;
 if(edit){const on=P.me.g[d][h],bk=bookedBy('me',d,h);const cls=bk?' booked':on?' on':'';
  return `<div class="cell${cls}${past?' past':''}" role="checkbox" aria-checked="${on&&!bk}" ${bk||past?'aria-disabled="true"':''} tabindex="${d===0&&h===8?0:-1}" data-d="${d}" data-h="${h}" aria-label="${dl(d)} ${tf(h)}${bk?', locked in: '+esc(bk.title):''}" ${bk?`title="${esc(bk.title)}"`:''}></div>`}
 const n=ids.filter(i=>free(i,d,h)).length,t=ids.length;
 const cls=n===t?' all':n>0?' part':'';return `<div class="cell${cls}${past?' past':''}" style="--a:${n/t}" aria-hidden="true" title="${n} of ${t} free"></div>`}
function winsHtml(wins,ids,edit){
 if(edit)return `<h2>Your week</h2><p class="muted">Changes apply instantly in this tab. Plans you lock in are shown as locked and removed from the overlap automatically.</p>`;
 if(ids.length<2)return `<h2>Shared stretches</h2>${empty(emptyArt(),'Pick at least one friend','Choose a circle or tap names above to see where your free time lines up.')}`;
 return `<h2>Shared stretches</h2>${wins.length?wins.map(w=>`<div class="win"><div><b>${dl(w.d)}</b>${tr(w.s,w.e)} · ${w.len} h</div><button class="btn sm" data-act="newmeet" data-arg="adhoc:${w.d}:${w.s}:${w.e}">Plan</button></div>`).join('')
 :empty(emptyArt(),'No shared two hour window','Try removing one person, or ask the group to open up a weekend slot.')}
 <p class="muted small">Counting you and ${ids.length-1} ${ids.length===2?'friend':'friends'}.</p>`}

VIEWS.meetups=()=>{
 const voting=S.meetups.filter(m=>m.status==='voting'),conf=S.meetups.filter(m=>m.status==='confirmed');
 return `<div class="page"><div class="ph"><div><h1>Meetups</h1><p>Propose a few times, let the circle vote, lock in the winner.</p></div><div class="row wrap"><button class="btn" data-act="modal" data-arg="pulse">${ic('bolt',16)} Spontaneous</button><button class="btn pri" data-act="newmeet" data-arg="">${ic('plus',16)} New meetup</button></div></div>
 <h2 style="font-size:20px;margin-bottom:14px">Open polls</h2>${voting.length?`<div class="mlist">${voting.map(muCard).join('')}</div>`:`<div class="card">${empty(emptyArt(),'No open polls','Start one from a shared stretch in Free time, or pick a circle and suggest a few times.',`<button class="btn pri" data-act="newmeet" data-arg="">New meetup</button>`)}</div>`}
 <h2 style="font-size:20px;margin:30px 0 14px">Locked in</h2>${conf.length?`<div class="mlist">${conf.map(muCard).join('')}</div>`:`<div class="card">${empty(emptyArt(),'Nothing locked in yet','Once a poll has a winner, it moves here and blocks that time in everyone’s overlap.')}</div>`}</div>`;
};
function muCard(m){const c=C(m.circle)||{name:'Circle',hue:150,members:['me']},tot=Math.max(1,c.members.length);
 if(m.status==='confirmed'){const rs=m.myRsvp;return `<article class="card mu"><div class="row sp"><span class="pill">${cdot(c)}${esc(c.name)}</span><span class="pill acc">${ic('check',14)} Locked in</span></div><h3>${esc(m.title)}</h3><div class="muted">${esc(m.when)}<br>${esc(m.place)}</div>${m.note?`<p style="margin-top:10px">${esc(m.note)}</p>`:''}
  <div class="row sp wrap" style="margin-top:14px"><div class="row">${stack(m.going,30,5)}<span class="muted small">${m.going.length} going${m.maybe&&m.maybe.length?` · ${m.maybe.length} maybe`:''}</span></div>
  <div class="row"><button class="btn sm ${rs==='going'?'pri':''}" aria-pressed="${rs==='going'}" data-act="rsvp" data-arg="${m.id}:going">Going</button><button class="btn sm ${rs==='no'?'pri':''}" aria-pressed="${rs==='no'}" data-act="rsvp" data-arg="${m.id}:no">Can’t</button></div></div></article>`}
 const maxv=Math.max(0,...m.options.map(o=>o.votes.length));const voted=new Set(m.options.flatMap(o=>o.votes)).size;
 return `<article class="card mu"><div class="row sp"><span class="pill">${cdot(c)}${esc(c.name)}</span><span class="pill sun">Voting</span></div><h3>${esc(m.title)}</h3><div class="muted">${esc(m.place)} · hosted by ${esc(nm(m.host))}</div>${m.note?`<p style="margin-top:8px">${esc(m.note)}</p>`:''}
  ${m.options.map(o=>{const mine=o.votes.includes('me');const lead=maxv>0&&o.votes.length===maxv;return `<button class="opt${mine?' mine':''}${lead?' lead':''}" data-act="vote" data-arg="${m.id}:${o.id}" aria-pressed="${mine}"><span class="bar" style="width:${Math.min(100,o.votes.length/tot*100)}%"></span><span class="tick">${ic('check',13)}</span><span class="when">${esc(o.day)}<small>${esc(o.time)}${lead?' · leading':''}</small></span>${stack(o.votes,24,3)}<b>${o.votes.length}<span class="sr"> votes</span></b></button>`}).join('')}
  <div class="meter" aria-hidden="true"><i style="width:${Math.min(100,voted/tot*100)}%"></i></div><div class="row sp wrap"><span class="muted small">${voted} of ${tot} have voted</span>
  ${m.host==='me'?`<button class="btn sm sun" data-act="lock" data-arg="${m.id}" ${maxv?'':'disabled'}>Lock in leading time</button>`:`<span class="muted small">${esc(nm(m.host))} locks the time</span>`}</div></article>`}

VIEWS.feed=()=>{
 const f=S.feedFilter;const list=S.posts.filter(p=>f==='all'||p.aud===f);
 const circleOnly=S.priv.feed==='One circle at a time';
 let aud=S.draft.aud;if(!aud||(circleOnly&&aud==='all')||(aud!=='all'&&!C(aud)))aud=circleOnly?(CIRCLES[0]||{id:'all'}).id:'all';
 return `<div class="page"><div class="ph"><div><h1>Feed</h1><p>A small place for daily updates. Every post has an audience you choose.</p></div></div>
 <div class="feedcols"><div class="feedlist"><form class="card" id="postform"><div class="row" style="align-items:flex-start">${av('me',44,false)}<textarea id="ptext" maxlength="500" placeholder="What is happening today?" aria-label="New post">${esc(S.draft.t)}</textarea></div>
   <div class="row sp wrap" style="margin-top:12px"><div class="row wrap"><select id="paud" aria-label="Audience" style="width:auto">${circleOnly?'':`<option value="all"${aud==='all'?' selected':''}>All friends</option>`}${CIRCLES.map(c=>`<option value="${c.id}"${aud===c.id?' selected':''}>${esc(c.name)}</option>`).join('')}</select><select id="pmood" aria-label="Mood" style="width:auto">${['','Happy','Tired','Hungry','Restless'].map(o=>`<option value="${o}"${S.draft.mood===o?' selected':''}>${o||'No mood'}</option>`).join('')}</select></div><button class="btn pri">Post</button></div></form>
  <div class="chips"><button class="chip" aria-pressed="${f==='all'}" data-act="feedf" data-arg="all">All</button>${CIRCLES.map(c=>`<button class="chip" aria-pressed="${f===c.id}" data-act="feedf" data-arg="${c.id}">${cdot(c)}${esc(c.name)}</button>`).join('')}</div>
  ${list.length?list.map(postHtml).join(''):`<div class="card">${empty(emptyArt(),'Nothing here yet','Posts shared with this circle will show up here. Be the first.')}</div>`}</div>
  <aside class="feedside stackcol"><section class="card"><h2>Free now</h2>${FRIENDS.filter(i=>P[i].status==='free').map(i=>`<div class="item"><span>${av(i,38)}</span><div class="grow"><b>${esc(P[i].first)}</b><span class="muted small">${esc(P[i].note)}</span></div><button class="btn sm" data-act="modal" data-arg="pulse:${i}" aria-label="Ask ${esc(P[i].first)}">Ask</button></div>`).join('')||'<p class="muted">Nobody is marked free right now.</p>'}</section>
  <section class="card"><div class="row"><span style="color:var(--accent)">${ic('lock',20)}</span><p class="small muted">Audience labels are part of the design. In this prototype nothing is shared with anyone, so they are not enforced.</p></div></section></aside></div></div>`;
};
function postHtml(p){const liked=p.likes.includes('me');const mine=p.by==='me';return `<article class="card post">${av(p.by,44)}<div class="body"><div class="row wrap" style="gap:8px"><b>${esc(P[p.by]?P[p.by].name:'Someone')}</b><span class="muted small">${esc(p.when)}</span><span class="pill">${p.aud==='all'?ic('users',13):cdot(C(p.aud))}${esc(audName(p.aud))}</span>${p.mood?`<span class="mood">${esc(p.mood)}</span>`:''}</div>
 <p class="t">${esc(p.x)}</p><div class="acts"><button class="act${liked?' on':''}" data-act="like" data-arg="${p.id}" aria-pressed="${liked}" aria-label="Like, ${p.likes.length} so far">${ic('heart',16)} ${p.likes.length}</button><button class="act" data-act="reply" data-arg="${p.id}" aria-expanded="${S.replying===p.id}">${ic('chat',16)} ${p.cm.length||'Reply'}</button>${mine?`<button class="act" data-act="delpost" data-arg="${p.id}" aria-label="Delete your post">${ic('trash',16)}</button>`:''}</div>
 ${p.cm.map(c=>`<div class="cm"><b>${esc(nm(c.by))}</b> ${esc(c.x)}</div>`).join('')}
 ${S.replying===p.id?`<form class="rf" data-p="${p.id}"><input type="text" id="rtext" maxlength="300" placeholder="Reply to ${esc(nm(p.by))}" aria-label="Reply" value="${esc(S.replyText)}" style="border-radius:999px"><button class="btn sm pri">Reply</button></form>`:''}</div></article>`}

VIEWS.profile=()=>{const p=P.me,pv=S.priv,np=S.notifPref,d=S.pfd||{};
 const v=(k,fallback)=>esc(d[k]!==undefined?d[k]:fallback);
 const tag=(on)=>`<span class="tag${on?' on':''}">${on?'Applied in demo':'Needs a server'}</span>`;
 const SL={avail:'Who sees my free time',feed:'Feed audience',memories:'Memories visible to'};
 const sel=(k,opts)=>`<select data-sel="${k}" aria-label="${SL[k]}">${opts.map(o=>`<option${pv[k]===o?' selected':''}>${o}</option>`).join('')}</select>`;
 return `<div class="page"><div class="ph"><div><h1>You</h1><p>Profile, privacy and notifications. Tags show which settings change this demo and which only a real server could enforce.</p></div></div>
 <div class="grid2" style="align-items:start"><div class="stackcol"><form class="card" id="profform"><div class="row" style="margin-bottom:18px">${av('me',64)}<div><b style="font:650 22px var(--fd)">${esc(p.name)}</b><div class="muted">${esc(p.handle)}</div></div></div>
  <div style="display:flex;flex-direction:column;gap:14px"><div class="grid2"><label class="f">First name<input type="text" id="pf" maxlength="24" value="${v('pf',p.first)}"></label><label class="f">Last name<input type="text" id="pl" maxlength="24" value="${v('pl',p.last)}"></label></div>
  <label class="f">Handle<input type="text" id="ph" maxlength="25" value="${v('ph',p.handle)}"></label><label class="f">Bio<textarea id="pb" maxlength="160">${v('pb',p.bio)}</textarea></label><label class="f">Status line<input type="text" id="pn" maxlength="40" value="${v('pn',p.note)}"></label>
  <div class="f"><span>Avatar tone</span><div class="swatches">${[165,200,270,340,25,60].map(h=>`<button type="button" class="swatch" style="--h:${h}" aria-pressed="${p.hue===h}" data-act="hue" data-arg="${h}" aria-label="Tone ${h}">${ic('check',16)}</button>`).join('')}</div></div></div>
  <div style="margin-top:18px"><button class="btn pri">Save profile</button></div></form>
  <section class="card"><h2>Appearance</h2><div class="seg" role="group" aria-label="Theme">${[['system','Match app'],['light','Light'],['dark','Dark']].map(([t,l])=>`<button aria-pressed="${S.theme===t}" data-act="theme" data-arg="${t}">${l}</button>`).join('')}</div></section>
  <section class="card"><h2>Demo data</h2><p class="muted small" style="margin-bottom:12px">${canStore?'Changes are saved in this browser only, so they survive a reload but never reach another device or person.':'This browser blocked storage, so changes last until you reload.'}</p><div class="row wrap"><button class="btn ghost sm" data-act="modal" data-arg="about">${ic('info',16)} What is simulated</button><button class="btn ghost sm" data-act="modal" data-arg="reset">Reset demo data</button></div></section></div>
 <div class="stackcol"><section class="card"><h2>Privacy</h2>
  <div class="set"><div><b>Who sees my free time</b><small>Controls the overlap grid for friends. Nobody sees why you are busy.</small>${tag(false)}</div>${sel('avail',['All friends','Friends in my circles','Only people I pick','Nobody'])}</div>
  <div class="set"><div><b>Feed audience</b><small>“One circle at a time” removes “All friends” from the post composer.</small>${tag(true)}</div>${sel('feed',['One circle at a time','All friends allowed'])}</div>
  <div class="set"><div><b>Memories visible to</b><small>Who can open shared notes after a meetup.</small>${tag(false)}</div>${sel('memories',['Circle members only','Attendees only'])}</div>
  <div class="set"><div><b>Show “free now” ring</b><small>A marigold ring on your photo when you are marked free.</small>${tag(true)}</div>${sw(pv.showFree,'priv','showFree','Show free now ring')}</div>
  <div class="set"><div><b>Read receipts</b><small>Let people see when you opened a message.</small>${tag(false)}</div>${sw(pv.receipts,'priv','receipts','Read receipts')}</div>
  <div class="set"><div><b>Findable by handle</b><small>If off, people need your invite link to send a request.</small>${tag(true)}</div>${sw(pv.discover,'priv','discover','Findable by handle')}</div></section>
 <section class="card"><h2>Notifications</h2><p class="muted small" style="margin-bottom:6px">Turning a type off hides it from the bell list. There are no push notifications in this prototype.</p>
  ${[['meetups','New polls and locked plans'],['pulse','Spontaneous invites'],['chat','Messages'],['feed','Feed posts'],['digest','Friday summary of free time']].map(([k,t])=>`<div class="set"><b>${t}</b>${sw(np[k],'npref',k,t)}</div>`).join('')}</section></div></div>
 </div>`;
};

/* ---------- shell ---------- */
function renderShell(){
 const unread=unreadChat(),nv=needVote().length;
 const hasN=visNotifs().some(n=>n.u);
 const bell=`<button class="iconbtn" data-act="notif" aria-label="Notifications${hasN?', unread':''}" aria-haspopup="dialog" aria-expanded="${S.notifOpen}">${ic('bell')}${hasN?'<span class="dot"></span>':''}</button>`;
 $('#side').innerHTML=`<div class="side-head"><div class="brand">${logo()}Cirvia</div>${bell}</div>
 <nav class="nav" aria-label="Primary">${NAV.map(([id,l,i])=>`<a href="#${id}" data-act="go" data-arg="${id}" ${S.view===id?'aria-current="page"':''}>${ic(i)}${l}${id==='messages'&&unread?`<span class="badge" aria-label="${unread} unread">${unread}</span>`:''}${id==='meetups'&&nv?`<span class="badge sun" aria-label="${nv} need your vote">${nv}</span>`:''}</a>`).join('')}</nav>
 <div class="side-foot"><div class="free-toggle"><div id="ft-l">I’m free<small>${P.me.status==='free'?'Ring shown on your photo':'Ring hidden'}</small></div><button class="sw" role="switch" aria-checked="${P.me.status==='free'}" aria-labelledby="ft-l" data-act="mefree"></button></div>
 <button class="me-card" data-act="go" data-arg="profile">${av('me',38)}<span><b>${esc(P.me.name)}</b><small>${esc(P.me.handle)}</small></span></button>
 <div class="row"><button class="btn ghost sm" data-act="theme-cycle" style="flex:1">${ic(isDark()?'sun':'moon',16)} ${isDark()?'Light':'Dark'}</button><button class="btn ghost sm" data-act="modal" data-arg="about" aria-label="About this prototype">${ic('info',16)}</button></div></div>`;
 $('#top').innerHTML=`<div class="brand">${logo(26)}Cirvia</div><div class="row" style="gap:2px"><button class="iconbtn" data-act="theme-cycle" aria-label="Switch to ${isDark()?'light':'dark'} theme">${ic(isDark()?'sun':'moon')}</button>${bell}</div>`;
 const tabs=[['today','Today','home'],['messages','Chat','chat'],['availability','Free time','cal'],['meetups','Meetups','pin']];
 const moreOn=['friends','circles','feed','profile'].includes(S.view);
 $('#tabs').innerHTML=tabs.map(([id,l,i])=>`<a href="#${id}" data-act="go" data-arg="${id}" ${S.view===id?'aria-current="page"':''}>${ic(i,22)}${l}${id==='messages'&&unread?`<span class="badge" aria-label="${unread} unread">${unread}</span>`:''}${id==='meetups'&&nv?`<span class="badge" aria-label="${nv} need your vote">${nv}</span>`:''}</a>`).join('')+`<button data-act="modal" data-arg="more" class="tabbtn" ${moreOn?'aria-current="page"':''}>${ic('more',22)}More</button>`;
}
function renderPop(){
 const el=$('#pop');if(!S.notifOpen){el.innerHTML='';return}
 const list=visNotifs();
 el.innerHTML=`<div class="panel" role="dialog" aria-label="Notifications"><div class="row sp" style="padding:8px 12px 4px"><b style="font:650 18px var(--fd)">Notifications</b><button class="btn sm ghost" data-act="readall">Mark all read</button></div>
 ${list.length?list.map(n=>`<button class="nt" data-act="ngo" data-arg="${n.id}"><span class="u${n.u?'':' r'}" aria-hidden="true"></span><span style="color:var(--accent)">${ic(n.ic,18)}</span><span style="flex:1"><span>${esc(n.x)}</span><br><small>${n.u?'Unread · ':''}${esc(n.t)}</small></span></button>`).join(''):empty(emptyArt(),'Nothing new','Notification types you switch off in settings stay hidden here.')}</div>`;
}
function modalHtml(m){let h='';
 if(m.type==='more')h=`<h2>More</h2><div class="morelist" style="margin-top:12px">${[['friends','Friends','users'],['circles','Circles','circles'],['feed','Feed','feed'],['profile','You and settings','user']].map(([id,l,i])=>`<a href="#${id}" data-act="go" data-arg="${id}">${ic(i,22)}${l}</a>`).join('')}</div>
  <div class="set" style="margin-top:8px"><div id="mf-l"><b>I’m free</b><small>Ring shown on your photo</small></div><button class="sw" role="switch" aria-checked="${P.me.status==='free'}" aria-labelledby="mf-l" data-act="mefree"></button></div>
  <div class="foot" style="justify-content:flex-start"><button class="btn ghost sm" data-act="modal" data-arg="about">${ic('info',16)} About this prototype</button></div>`;
 if(m.type==='about')h=`<h2>About this prototype</h2><p class="muted">Cirvia runs entirely in your browser. It looks and behaves like an app, but there is no server.</p>
  <div class="stackf"><div><div class="eyebrow">Works for real here</div><ul class="plain"><li>Navigation, theme, and every form and switch</li><li>Free-time overlap maths, including plans you lock in</li><li>Votes, locking, RSVPs, posts, replies, and chat messages you type</li><li>Saved to this browser so a reload keeps your changes</li></ul></div>
  <div><div class="eyebrow">Simulated</div><ul class="plain"><li>Other people. Every friend is sample data and never replies</li><li>Sending: invites, requests, messages and notifications reach nobody</li><li>Accounts and sign-in. You are always “Aanya”</li><li>Privacy rules. Audiences and visibility settings are labels, not locks</li><li>Time. The week and “now” are fixed at Monday 14 December, 11 am</li></ul></div>
  <p class="muted small">Do not enter anything sensitive. Stored data is plain text in this browser and anyone using this device can read it.</p></div><div class="foot"><button class="btn ghost" data-act="modal" data-arg="reset">Reset demo data</button><button class="btn pri" data-act="closem">Close</button></div>`;
 if(m.type==='reset')h=`<h2>Reset demo data?</h2><p class="muted">This clears everything you changed in this browser: messages, votes, posts, new circles, friends you accepted and settings. Sample data comes back.</p><div class="foot"><button class="btn" data-act="closem">Keep my changes</button><button class="btn pri" data-act="doreset">Reset</button></div>`;
 if(m.type==='friend'){const p=P[m.id],n=nextWith(m.id);const shared=CIRCLES.filter(c=>c.members.includes(m.id));
  h=`<div class="row" style="gap:16px">${av(m.id,68)}<div><h2>${esc(p.name)}</h2><div class="muted">${esc(p.handle)}</div></div></div><p style="margin-top:16px">${esc(p.bio)}</p>
  <div class="row wrap" style="margin-top:12px"><span class="pill ${p.status==='free'?'sun':''}">${p.status==='free'?'Free now':p.status==='busy'?'Busy':'Away'} · ${esc(p.note)}</span>${shared.map(c=>`<span class="pill">${cdot(c)}${esc(c.name)}</span>`).join('')}</div>
  <div class="win" style="margin-top:18px">${ic('clock',22)}<div>${n?`<b>${dl(n.d)}</b>${tr(n.s,n.e)} · both free`:'<b>No shared window</b>Nothing over two hours this week'}</div></div>
  <div class="foot"><button class="btn" data-act="msgfriend" data-arg="${m.id}">${ic('chat',16)} Message</button><button class="btn pri" data-act="newmeet" data-arg="${n?`friend:${m.id}:${n.d}:${n.s}:${n.e}`:`friend:${m.id}:-1`}">Plan something</button></div>`}
 if(m.type==='addfriend')h=`<h2>Add a friend</h2><p class="muted">Enter a handle. In this demo nobody exists to receive it, so the request stays pending.${S.priv.discover?'':' You are hidden from handle search, so others would need your invite link.'}</p><div class="stackf"><label class="f">Handle<input type="text" id="ahandle" data-f="handle" maxlength="25" placeholder="@name" value="${esc(m.handle||'')}"></label>${S.sentInv.length?`<div><div class="eyebrow">Pending</div>${S.sentInv.map((x,i)=>`<div class="item"><div class="grow"><b>${esc(x)}</b></div><button class="btn sm ghost" data-act="cancelinv" data-arg="${i}">Cancel</button></div>`).join('')}</div>`:''}</div><div class="foot"><button class="btn" data-act="closem">Close</button><button class="btn pri" data-act="sendinvite">Save request</button></div>`;
 if(m.type==='newcircle')h=`<h2>New circle</h2><p class="muted">A circle is a small group with its own chat, free-time overlap and memory timeline.</p><div class="stackf"><label class="f">Name<input type="text" id="cname" data-f="name" maxlength="30" value="${esc(m.name)}" placeholder="Book club, Climbing gang..."></label><label class="f">One line about it<input type="text" data-f="blurb" id="cblurb" maxlength="90" value="${esc(m.blurb)}"></label>
  <div><div class="eyebrow" style="margin-bottom:8px">Members</div><div class="chips">${FRIENDS.map(i=>`<button class="chip" aria-pressed="${m.sel.includes(i)}" data-act="csel" data-arg="${i}">${esc(P[i].first)}</button>`).join('')}</div></div></div><div class="foot"><button class="btn" data-act="closem">Cancel</button><button class="btn pri" data-act="createcircle">Create circle</button></div>`;
 if(m.type==='pulse'){const sel=m.sel;h=`<h2>Free right now?</h2><p class="muted">A quick, casual ask. People see it as a nudge, not a poll.</p><div class="stackf">
  <div><div class="eyebrow" style="margin-bottom:8px">Who</div><div class="chips">${FRIENDS.map(i=>`<button class="chip" aria-pressed="${sel.includes(i)}" data-act="psel" data-arg="${i}">${esc(P[i].first)}</button>`).join('')}</div></div>
  <label class="f">Message<input type="text" id="ptxt" data-f="text" maxlength="80" value="${esc(m.text)}"></label>
  <div class="grid2"><label class="f">When<select data-f="when" id="pwhen">${['Right now','In 30 minutes','Tonight, 7 pm','Tomorrow morning'].map(o=>`<option${m.when===o?' selected':''}>${o}</option>`).join('')}</select></label><label class="f">Where<input type="text" data-f="place" id="pplace" maxlength="50" value="${esc(m.place)}" placeholder="A place or “anywhere”"></label></div></div>
  <div class="foot"><button class="btn" data-act="closem">Cancel</button><button class="btn sun" data-act="sendpulse" ${sel.length?'':'disabled'}>${ic('bolt',16)} Send invite</button></div>`}
 if(m.type==='lock'){const mu=S.meetups.find(x=>x.id===m.id);h=`<h2>Two times are tied</h2><p class="muted">Pick which one to lock in for “${esc(mu.title)}”.</p><div class="stackf" style="gap:0">${m.ids.map(oid=>{const o=mu.options.find(x=>x.id===oid);return `<button class="opt" data-act="lockopt" data-arg="${mu.id}:${o.id}"><span class="when">${esc(o.day)}<small>${esc(o.time)}</small></span>${stack(o.votes,24,3)}<b>${o.votes.length}</b></button>`}).join('')}</div><div class="foot"><button class="btn" data-act="closem">Cancel</button></div>`}
 if(m.type==='newmeet'){const c=C(m.circle);const base=m.friend?['me',m.friend]:(c?c.members:['me']);const taken=w=>m.options.some(o=>o.day===dl(w.d)&&o.time===tr(w.s,w.e));const sug=best(base,4).filter(w=>!taken(w));
  const missing=m.friend&&c&&!c.members.includes(m.friend);
  h=`<h2>New meetup</h2><p class="muted">Add a few times. Your circle votes, then you lock in the winner.</p><div class="stackf">
  <label class="f">What are you planning?<input type="text" data-f="title" id="mtitle" maxlength="70" value="${esc(m.title)}" placeholder="Brunch, hike, board games..."></label>
  <div class="grid2"><label class="f">Circle<select data-f="circle" id="mcircle" data-rerender="1">${CIRCLES.map(x=>`<option value="${x.id}"${m.circle===x.id?' selected':''}>${esc(x.name)}</option>`).join('')}</select></label><label class="f">Place<input type="text" data-f="place" id="mplace" maxlength="60" value="${esc(m.place)}" placeholder="Somewhere nice"></label></div>
  ${missing?`<p class="small" style="color:var(--sun-ink);background:var(--sun-soft);padding:8px 12px;border-radius:10px">${esc(P[m.friend].first)} is not in ${esc(c.name)}, so they would not see this poll. Pick a circle you share.</p>`:''}
  <div><div class="eyebrow" style="margin-bottom:8px">Time options</div>
   ${m.options.length?m.options.map((o,i)=>`<div class="opt" style="cursor:default"><span class="when">${esc(o.day)}<small>${esc(o.time)}</small></span><button class="iconbtn" data-act="rmopt" data-arg="${i}" aria-label="Remove ${esc(o.day)} ${esc(o.time)}">${ic('x',16)}</button></div>`).join(''):`<p class="muted small">No options yet.</p>`}
   ${sug.length?`<div class="eyebrow" style="margin:14px 0 8px">Suggested from ${m.friend?'your and '+esc(P[m.friend].first)+'’s':'everyone’s'} free time</div>${sug.map(w=>`<div class="win"><div><b>${dl(w.d)}</b>${tr(w.s,w.e)}</div><button class="btn sm" data-act="addsug" data-arg="${w.d}:${w.s}:${w.e}">Add</button></div>`).join('')}`:''}
   <div class="row wrap" style="margin-top:12px"><select data-f="cd" id="cd" aria-label="Day" style="width:auto">${DN.map((n,d)=>`<option value="${d}"${+m.cd===d?' selected':''}>${dl(d)}</option>`).join('')}</select><select data-f="cs" id="cs" aria-label="Start time" style="width:auto">${[...Array(14)].map((_,i)=>`<option value="${i+8}"${+m.cs===i+8?' selected':''}>${tf(i+8)}</option>`).join('')}</select><span class="muted">to</span><select data-f="ce" id="ce" aria-label="End time" style="width:auto">${[...Array(14)].map((_,i)=>`<option value="${i+9}"${+m.ce===i+9?' selected':''}>${tf(i+9)}</option>`).join('')}</select><button class="btn sm" data-act="addcustom">Add</button></div></div></div>
  <div class="foot"><button class="btn" data-act="closem">Cancel</button><button class="btn pri" data-act="createmeet" ${m.options.length&&m.title.trim()?'':'disabled'}>Start voting</button></div>`}
 return h;
}
function renderModal(){
 const m=S.modal,el=$('#modal');if(!m){el.innerHTML='';return}
 el.innerHTML=`<div class="scrim" data-act="scrim"><div class="sheet" role="dialog" aria-modal="true" tabindex="-1">${modalHtml(m)}</div></div>`;
 const sheet=$('.sheet',el),h2=$('h2',sheet);if(h2){h2.id='mh';sheet.setAttribute('aria-labelledby','mh')}else sheet.setAttribute('aria-label','Details');
 if(!m.keep){const first=$('input,select',sheet)||$('button,a',sheet);(first||sheet).focus({preventScroll:true})}
 else{const k=m.focusKey&&$(m.focusKey,sheet);if(k)k.focus({preventScroll:true})}
}
function fkey(el){if(!el||el===document.body||!el.dataset)return null;if(el.id)return '#'+el.id;if(el.dataset.act)return `[data-act="${el.dataset.act}"][data-arg="${(el.dataset.arg||'').replace(/"/g,'\\"')}"]`;return null}
function render(){
 const k=fkey(document.activeElement),inModal=document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#modal');
 const main=$('#main'),st=main.scrollTop;
 renderShell();
 main.innerHTML=VIEWS[S.view]();
 const pg=main.firstElementChild;if(pg&&S.enter){pg.classList.add('enter');S.enter=false}
 main.scrollTop=st;
 if(S.view==='messages'){const ms=$('#msgs');if(ms)ms.scrollTop=ms.scrollHeight}
 renderPop();
 if(S.modal&&inModal)S.modal.focusKey=k;
 renderModal();
 if(!S.modal&&k&&!inModal){try{const t=$(k);if(t&&t!==document.activeElement)t.focus({preventScroll:true})}catch(e){}}
 save();
}
function setView(v){S.view=v;S.notifOpen=false;S.modal=null;S.enter=true;if(v!=='circles')S.circleOpen=null;
 if(v==='messages'&&!S.chat&&desktop()&&S.convos[0]){S.chat=S.convos[0].id;S.convos[0].unread=0}
 render();const m=$('#main');m.scrollTop=0;m.focus({preventScroll:true})}
function navigate(v){if(location.hash==='#'+v){if(v==='circles')S.circleOpen=null;setView(v)}else location.hash=v}

/* ---------- availability painting (listeners bound once) ---------- */
let paint=null;
const cellAt=e=>{const t=document.elementFromPoint(e.clientX,e.clientY);return t&&t.closest?t.closest('#agrid.edit .cell'):null};
function paintCell(c){const d=+c.dataset.d,h=+c.dataset.h;if(c.classList.contains('booked')||c.classList.contains('past'))return;if(P.me.g[d][h]===paint)return;P.me.g[d][h]=paint;c.classList.toggle('on',paint);c.setAttribute('aria-checked',String(paint));const fh=$('#fh');if(fh)fh.textContent=freeHours('me')+' free hours this week'}
document.addEventListener('pointerdown',e=>{const c=e.target.closest&&e.target.closest('#agrid.edit .cell');if(!c)return;e.preventDefault();if(c.classList.contains('booked')||c.classList.contains('past')){toast(c.classList.contains('booked')?'That hour is locked in by a plan':'That hour has already passed');return}paint=!P.me.g[+c.dataset.d][+c.dataset.h];paintCell(c)});
document.addEventListener('pointermove',e=>{if(paint===null)return;const c=cellAt(e);if(c)paintCell(c)});
const endPaint=()=>{if(paint!==null){paint=null;save()}};
document.addEventListener('pointerup',endPaint);document.addEventListener('pointercancel',endPaint);
document.addEventListener('keydown',e=>{const c=e.target.closest&&e.target.closest('#agrid.edit .cell');if(!c)return;
 const d=+c.dataset.d,h=+c.dataset.h;let nd=d,nh=h;
 if(e.key==='ArrowRight')nd=Math.min(6,d+1);else if(e.key==='ArrowLeft')nd=Math.max(0,d-1);else if(e.key==='ArrowDown')nh=Math.min(21,h+1);else if(e.key==='ArrowUp')nh=Math.max(8,h-1);
 else if(e.key===' '||e.key==='Enter'){e.preventDefault();if(c.classList.contains('booked')||c.classList.contains('past')){toast(c.classList.contains('booked')?'That hour is locked in by a plan':'That hour has already passed');return}paint=!P.me.g[d][h];paintCell(c);paint=null;save();return}
 else return;
 e.preventDefault();const n=$(`#agrid .cell[data-d="${nd}"][data-h="${nh}"]`);if(n){c.tabIndex=-1;n.tabIndex=0;n.focus()}});

/* ---------- actions ---------- */
function applyTheme(){if(S.theme==='system'){HOST_THEME?root.setAttribute('data-theme',HOST_THEME):root.removeAttribute('data-theme')}else root.setAttribute('data-theme',S.theme);try{localStorage.setItem('cirvia-theme',S.theme)}catch(e){}}
function openModal(m){if(!S.modal)S.opener=fkey(document.activeElement);S.modal=m;S.notifOpen=false;render()}
function closeModal(){S.modal=null;render();const o=S.opener;S.opener=null;if(o){try{const t=$(o);if(t)t.focus({preventScroll:true})}catch(e){}}}
function openMeet(arg){
 const p=(arg||'').split(':');const m={type:'newmeet',circle:CIRCLES[0]?CIRCLES[0].id:'',title:'',place:'',options:[],cd:5,cs:14,ce:16};
 let d=-1,s=NaN,e=NaN;
 if(p[0]==='friend'){m.friend=p[1];const sh=CIRCLES.find(c=>c.members.includes('me')&&c.members.includes(p[1]));if(sh)m.circle=sh.id;d=p[2]===undefined?-1:+p[2];s=+p[3];e=+p[4]}
 else if(p[0]==='adhoc'){const sel=S.avail.sel;let bc=CIRCLES[0],bn=-1;CIRCLES.forEach(c=>{const n=c.members.filter(i=>sel.includes(i)).length;if(n>bn){bn=n;bc=c}});if(bc)m.circle=bc.id;d=+p[1];s=+p[2];e=+p[3]}
 else{if(C(p[0]))m.circle=p[0];d=p[1]===undefined?-1:+p[1];s=+p[2];e=+p[3]}
 if(d>=0&&!isNaN(s)&&!isNaN(e))m.options.push({day:dl(d),time:tr(s,e),d,s,e});
 openModal(m);
}
function createMeet(){const m=S.modal;const id=nid();
 S.meetups.unshift({id,title:m.title.trim(),circle:m.circle,host:'me',place:m.place.trim()||'To be decided',status:'voting',note:'',options:m.options.map((o,i)=>({id:'o'+i,day:o.day,time:o.time,d:o.d,s:o.s,e:o.e,votes:[]}))});
 const cv=S.convos.find(c=>c.circle===m.circle);if(cv)cv.msgs.push({f:'me',d:'Today',t:clock(),card:id});
 S.modal=null;toast('Poll created. Nobody can vote in this demo except you.');navigate('meetups')}
function lockWith(mid,oid){const m=S.meetups.find(x=>x.id===mid),o=m.options.find(x=>x.id===oid);
 m.status='confirmed';m.when=o.day+' · '+o.time;m.going=[...new Set([...o.votes,'me'])];m.maybe=[];m.myRsvp='going';m.slot=o.d!==undefined&&o.d>=0?{d:o.d,s:o.s,e:o.e}:null;
 const cv=S.convos.find(c=>c.circle===m.circle);if(cv)cv.msgs.push({f:'me',d:'Today',t:clock(),x:`Locked in: ${m.title}, ${o.day} ${o.time}.`});
 S.modal=null;toast('Locked in: '+o.day);render()}
const hueList=[38,150,325,200,270,10];

const A={
 go:a=>navigate(a),
 skip:()=>$('#main').focus(),
 modal:a=>{const [t,x]=a.split(':');
  if(t==='friend')openModal({type:'friend',id:x});
  else if(t==='pulse')openModal({type:'pulse',sel:x?[x]:FRIENDS.filter(i=>P[i].status==='free').slice(0,2),text:'Free for a quick chai?',when:'Right now',place:''});
  else if(t==='newcircle')openModal({type:'newcircle',name:'',blurb:'',sel:[]});
  else if(t==='addfriend')openModal({type:'addfriend',handle:''});
  else openModal({type:t})},
 closem:()=>closeModal(),
 scrim:(a,el,ev)=>{if(ev.target===el)closeModal()},
 notif:()=>{S.notifOpen=!S.notifOpen;render();if(S.notifOpen){const b=$('#pop .nt,#pop button');if(b)b.focus()}},
 readall:()=>{S.notifs.forEach(n=>n.u=false);render()},
 ngo:a=>{const n=S.notifs.find(x=>x.id===a);n.u=false;S.notifOpen=false;navigate(n.go)},
 theme:a=>{S.theme=a;applyTheme();render()},
 'theme-cycle':()=>{S.theme=isDark()?'light':'dark';applyTheme();render()},
 mefree:()=>{P.me.status=P.me.status==='free'?'busy':'free';toast(P.me.status==='free'?'You are marked free':'Free ring hidden');render()},
 ffilter:a=>{S.fFilter=a;render()},
 clearf:()=>{S.fFilter='all';S.fq='';render()},
 accept:a=>{const r=S.requests.find(x=>x.id===a);if(!r)return;S.requests=S.requests.filter(x=>x.id!==a);P[r.id]={id:r.id,first:r.first,last:r.last,name:r.first+' '+r.last,hue:r.hue,handle:r.handle,bio:r.bio,status:'busy',note:'Just joined',g:spec('Fri 18-22,Sat 10-18,Sun 10-18')};if(!FRIENDS.includes(r.id))FRIENDS.push(r.id);toast(r.first+' is now a friend');render()},
 decline:a=>{S.requests=S.requests.filter(x=>x.id!==a);render()},
 msgfriend:a=>{let c=S.convos.find(x=>x.type==='dm'&&x.who===a);if(!c){c={id:'dm-'+a,type:'dm',who:a,unread:0,msgs:[]};S.convos.unshift(c)}S.chat=c.id;S.modal=null;navigate('messages')},
 sendinvite:()=>{const m=S.modal;const raw=(m.handle||'').trim().replace(/^@/,'').toLowerCase();
  if(!/^[a-z0-9._]{3,24}$/.test(raw)){toast('Handles use 3 to 24 letters, numbers, dots or underscores');return}
  const h='@'+raw;
  if(h===P.me.handle.toLowerCase()){toast('That is your own handle');return}
  if(FRIENDS.some(i=>P[i].handle.toLowerCase()===h)){toast('You are already friends');return}
  if(S.sentInv.includes(h)||S.requests.some(r=>r.handle.toLowerCase()===h)){toast('That request is already pending');return}
  S.sentInv.push(h);m.handle='';toast('Request saved. Nothing is sent in this demo.');m.keep=1;render()},
 cancelinv:a=>{S.sentInv.splice(+a,1);S.modal.keep=1;render()},
 openchat:a=>{S.chat=a;const c=S.convos.find(x=>x.id===a);if(c)c.unread=0;if(S.view!=='messages')navigate('messages');else render()},
 closechat:()=>{S.chat=null;render()},
 opencircle:a=>{S.circleOpen=a||null;if(S.view!=='circles')navigate('circles');else{render();$('#main').scrollTop=0}},
 csel:a=>{const s=S.modal.sel;S.modal.sel=s.includes(a)?s.filter(x=>x!==a):[...s,a];S.modal.keep=1;S.modal.focusKey=null;render()},
 createcircle:()=>{const m=S.modal,name=m.name.trim();
  if(!name){toast('Give the circle a name');return}
  if(CIRCLES.some(c=>c.name.toLowerCase()===name.toLowerCase())){toast('A circle with that name already exists');return}
  if(!m.sel.length){toast('Pick at least one member');return}
  const id='c'+nid();CIRCLES.push({id,name,hue:hueList[CIRCLES.length%hueList.length],members:['me',...m.sel],blurb:m.blurb.trim()||'A new circle.'});
  MEMORIES[id]=[];S.convos.push({id:'g-'+id,type:'group',circle:id,unread:0,msgs:[]});S.modal=null;S.circleOpen=id;toast(name+' created');if(S.view==='circles')render();else navigate('circles')},
 seeoverlap:a=>{S.avail={mode:'overlap',sel:C(a).members.filter(i=>i!=='me')};navigate('availability')},
 amode:a=>{S.avail.mode=a;render()},
 asel:a=>{const s=S.avail.sel;S.avail.sel=s.includes(a)?s.filter(x=>x!==a):[...s,a];render()},
 aselcircle:a=>{S.avail.sel=C(a).members.filter(i=>i!=='me');render()},
 newmeet:a=>openMeet(a),
 psel:a=>{const s=S.modal.sel;S.modal.sel=s.includes(a)?s.filter(x=>x!==a):[...s,a];S.modal.keep=1;render()},
 sendpulse:()=>{const m=S.modal;S.pulse.sent.unshift({id:nid(),text:m.text.trim()||'Free for a quick chai?',to:m.sel,when:m.when+(m.place.trim()?' · '+m.place.trim():'')});S.modal=null;toast('Invite saved for '+m.sel.length+' friend'+(m.sel.length>1?'s':'')+'. Nothing is sent in this demo.');navigate('today')},
 'pulse-resp':a=>{const[id,r]=a.split(':');const p=S.pulse.incoming.find(x=>x.id===id);if(!p)return;p.resp=r;if(r==='yes'&&!p.going.includes('me'))p.going.push('me');toast(r==='yes'?'You told '+P[p.from].first+' you are in':'Passed on this one');render()},
 vote:a=>{const[mid,oid]=a.split(':');const m=S.meetups.find(x=>x.id===mid);if(!m||m.status!=='voting')return;const o=m.options.find(x=>x.id===oid);o.votes=o.votes.includes('me')?o.votes.filter(x=>x!=='me'):[...o.votes,'me'];render()},
 lock:a=>{const m=S.meetups.find(x=>x.id===a);if(!m||m.host!=='me')return;const mx=Math.max(0,...m.options.map(o=>o.votes.length));if(!mx){toast('Get at least one vote first');return}const lead=m.options.filter(o=>o.votes.length===mx);if(lead.length>1)openModal({type:'lock',id:m.id,ids:lead.map(o=>o.id)});else lockWith(m.id,lead[0].id)},
 lockopt:a=>{const[mid,oid]=a.split(':');lockWith(mid,oid)},
 rsvp:a=>{const[id,r]=a.split(':');const m=S.meetups.find(x=>x.id===id);m.myRsvp=r;m.going=m.going.filter(x=>x!=='me');if(r==='going')m.going.push('me');render()},
 rmopt:a=>{S.modal.options.splice(+a,1);S.modal.keep=1;S.modal.focusKey=null;render()},
 addsug:a=>{const[d,s,e]=a.split(':').map(Number);S.modal.options.push({day:dl(d),time:tr(s,e),d,s,e});S.modal.keep=1;S.modal.focusKey=null;render()},
 addcustom:()=>{const m=S.modal,d=+m.cd,s=+m.cs,e=+m.ce;
  if(e<=s){toast('End time must be after the start');return}
  if(d===NOW_D&&s<NOW_H){toast('That time has already started');return}
  if(m.options.some(o=>o.day===dl(d)&&o.time===tr(s,e))){toast('That option is already in the list');return}
  m.options.push({day:dl(d),time:tr(s,e),d,s,e});m.keep=1;m.focusKey=null;render()},
 createmeet:()=>createMeet(),
 like:a=>{const p=S.posts.find(x=>x.id===a);p.likes=p.likes.includes('me')?p.likes.filter(x=>x!=='me'):[...p.likes,'me'];render()},
 reply:a=>{S.replying=S.replying===a?null:a;S.replyText='';render();if(S.replying)$('#rtext')&&$('#rtext').focus()},
 delpost:a=>{S.posts=S.posts.filter(p=>!(p.id===a&&p.by==='me'));toast('Post deleted');render()},
 feedf:a=>{S.feedFilter=a;render()},
 hue:a=>{P.me.hue=+a;render()},
 priv:a=>{S.priv[a]=!S.priv[a];render()},
 npref:a=>{S.notifPref[a]=!S.notifPref[a];render()},
 doreset:()=>{try{localStorage.removeItem(KEY)}catch(e){}apply(JSON.parse(JSON.stringify(INITIAL)));S.chat=null;S.circleOpen=null;S.drafts={};S.draft={t:'',aud:null,mood:''};S.pfd=null;S.replying=null;S.modal=null;toast('Demo data reset');navigate('today');if(S.view==='today')render()}
};

document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');
 if(!el){if(S.notifOpen&&!e.target.closest('#pop')){S.notifOpen=false;render()}return}
 if(el.tagName==='A')e.preventDefault();
 const fn=A[el.dataset.act];if(fn)fn(el.dataset.arg===undefined?'':el.dataset.arg,el,e)});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(S.modal){closeModal()}else if(S.notifOpen){S.notifOpen=false;render();const b=$('[data-act="notif"]');if(b)b.focus()}return}
 if(e.key==='Tab'&&S.modal){const sh=$('#modal .sheet');if(!sh)return;const f=$$('a[href],button:not([disabled]),input,select,textarea,[tabindex="0"]',sh).filter(x=>x.offsetParent!==null);if(!f.length)return;const a=f[0],z=f[f.length-1];
  if(e.shiftKey&&(document.activeElement===a||document.activeElement===sh)){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}});
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='fq'){S.fq=t.value;const pos=t.selectionStart;render();const n=$('#fq');if(n){n.focus();n.setSelectionRange(pos,pos)}return}
 if(t.id==='msg'&&S.chat){S.drafts[S.chat]=t.value;return}
 if(t.id==='ptext'){S.draft.t=t.value;return}
 if(t.id==='rtext'){S.replyText=t.value;return}
 if(t.closest&&t.closest('#profform')&&t.id){S.pfd=S.pfd||{};S.pfd[t.id]=t.value;return}
 if(S.modal&&t.dataset.f){S.modal[t.dataset.f]=t.value;if(t.dataset.f==='title'){const b=$('[data-act="createmeet"]');if(b)b.disabled=!(S.modal.options.length&&S.modal.title.trim())}}});
document.addEventListener('change',e=>{const t=e.target;
 if(t.id==='paud'){S.draft.aud=t.value;return}
 if(t.id==='pmood'){S.draft.mood=t.value;return}
 if(S.modal&&t.dataset.f){S.modal[t.dataset.f]=t.value;if(t.dataset.rerender){S.modal.keep=1;S.modal.focusKey='#mcircle';render()}}
 if(t.dataset.sel){S.priv[t.dataset.sel]=t.value;toast('Saved');render()}});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;
 if(f.id==='composer'){const v=$('#msg').value.trim();if(!v)return;const c=S.convos.find(x=>x.id===S.chat);if(!c)return;c.msgs.push({f:'me',d:'Today',t:clock(),x:v.slice(0,1000)});S.drafts[c.id]='';S.convos.splice(S.convos.indexOf(c),1);S.convos.unshift(c);render();$('#msg')&&$('#msg').focus()}
 else if(f.id==='postform'){const v=S.draft.t.trim();if(!v){toast('Write something first');return}const aud=$('#paud').value;S.posts.unshift({id:nid(),by:'me',when:'Just now',aud,mood:$('#pmood').value,x:v,likes:[],cm:[]});S.draft={t:'',aud:S.draft.aud,mood:''};render();toast('Posted to '+audName(aud))}
 else if(f.classList.contains('rf')){const v=S.replyText.trim();if(!v)return;const p=S.posts.find(x=>x.id===f.dataset.p);if(!p)return;p.cm.push({by:'me',x:v});S.replying=null;S.replyText='';render()}
 else if(f.id==='profform'){const d=S.pfd||{};const first=(d.pf!==undefined?d.pf:P.me.first).trim(),last=(d.pl!==undefined?d.pl:P.me.last).trim();let h=(d.ph!==undefined?d.ph:P.me.handle).trim().replace(/^@/,'').toLowerCase();
  if(!first||!last){toast('First and last name are required');return}
  if(!/^[a-z0-9._]{3,24}$/.test(h)){toast('Handles use 3 to 24 letters, numbers, dots or underscores');return}
  P.me.first=first;P.me.last=last;P.me.name=first+' '+last;P.me.handle='@'+h;if(d.pb!==undefined)P.me.bio=d.pb;if(d.pn!==undefined)P.me.note=d.pn;S.pfd=null;render();toast('Profile saved')}
 else if(f.id==='memform'){const t=$('#mt').value.trim();if(!t){toast('Give the memory a title');return}MEMORIES[f.dataset.c].unshift({title:t,date:'14 Dec',place:$('#mp').value.trim()||'Somewhere good',note:$('#mn').value.trim()||'Saved to the timeline.',who:['me']});render();toast('Memory added')}});
window.addEventListener('hashchange',()=>{const h=location.hash.slice(1);const v=h===''?'today':h;if(VIEWS[v]&&v!==S.view)setView(v)});
new MutationObserver(()=>renderShell()).observe(root,{attributes:true,attributeFilter:['data-theme']});
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>renderShell())}catch(e){}

/* ---------- boot ---------- */
try{const t=localStorage.getItem('cirvia-theme');if(['system','light','dark'].includes(t))S.theme=t}catch(e){canStore=false}
load();
applyTheme();
{const h=location.hash.slice(1);if(VIEWS[h])S.view=h}
if(S.view==='messages'&&!S.chat&&desktop()&&S.convos[0]){S.chat=S.convos[0].id;S.convos[0].unread=0}
S.enter=true;
render();
})();
