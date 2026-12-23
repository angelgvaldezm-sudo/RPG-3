export const VERSION=2;
export const TYPES=['profile','area','habit','skill','project','season','quest','boss','enemy','reward','workout','exercise','meal','knowledge','journal','finance','idea','event','groupRef'];
export const AREAS=[['fitness','🏋️','Gimnasio'],['health','🌱','Bienestar'],['music','🎵','Música'],['video','🎬','Audiovisual'],['study','📚','Estudios'],['tech','💻','Programación'],['art','🎨','Arte'],['money','💰','Finanzas'],['social','🤝','Social'],['travel','🧭','Aventura'],['language','🗣️','Idiomas'],['cooking','🍳','Cocina'],['work','💼','Emprendimiento']];
export const xpByDifficulty={easy:10,medium:25,hard:40,epic:60};
export const labels={profile:'Perfil',area:'Área',habit:'Hábito',skill:'Habilidad',project:'Proyecto',season:'Temporada',quest:'Misión',boss:'Jefe',enemy:'Enemigo',reward:'Recompensa',workout:'Rutina',exercise:'Ejercicio',meal:'Plan de comida',knowledge:'Conocimiento',journal:'Entrada de diario',finance:'Objetivo de ahorro',idea:'Idea',event:'Registro',groupRef:'Grupo'};
export const icons={area:'🧭',habit:'⚡',skill:'🌿',project:'📁',season:'🗺️',quest:'📜',boss:'🐉',enemy:'👹',reward:'🎁',workout:'🏋️',exercise:'💪',meal:'🍽️',knowledge:'📚',journal:'📝',finance:'💰',idea:'💡',event:'✓'};
export const safeText=(v,max=300)=>String(v??'').trim().slice(0,max);
export const num=(v,min=0,max=1e6,def=0)=>Number.isFinite(Number(v))?Math.min(max,Math.max(min,Number(v))):def;
export const int=(v,min=0,max=1e6,def=0)=>Math.round(num(v,min,max,def));
export const id=()=>globalThis.crypto?.randomUUID?.()||'id-'+Date.now()+'-'+Math.random().toString(36).slice(2);
export const dateKey=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
export function localDate(key){const [y,m,d]=String(key).split('-').map(Number);return new Date(y,m-1,d,12)}
export function shift(key,n){const d=localDate(key);d.setDate(d.getDate()+n);return dateKey(d)}
export const today=()=>dateKey();
export const validDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')&&dateKey(localDate(d))===d;
export const weekStart=(d=today())=>shift(d,-((localDate(d).getDay()+6)%7));
export const within=(d,start,end)=>!!d&&(!start||d>=start)&&(!end||d<=end);
export const fmtDate=d=>validDate(d)?localDate(d).toLocaleDateString('es-MX',{day:'numeric',month:'short'}):'';
export const validId=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,240}$/.test(s);
export const item=(type,data={})=>({id:id(),type,created:Date.now(),updated:Date.now(),archived:false,...data});
export const list=(items,type,{archived=false}={})=>Object.values(items).filter(x=>x.type===type&&!x.deleted&&(archived||!x.archived)).sort((a,b)=>(a.created||0)-(b.created||0));
export const history=items=>list(items,'event',{archived:true}).filter(e=>!e.voided).sort((a,b)=>(b.date||'').localeCompare(a.date||'')||(b.created||0)-(a.created||0));
export function levels(xp){xp=num(xp,0,1e10);const threshold=l=>l<=1?0:Math.round(205*Math.pow(l-1,1.77)/10)*10;let l=Math.max(1,Math.floor(Math.pow(xp/205,1/1.77))+1);while(threshold(l+1)<=xp)l++;while(threshold(l)>xp&&l>1)l--;return {level:l,into:xp-threshold(l),needed:threshold(l+1)-threshold(l),progress:(xp-threshold(l))/(threshold(l+1)-threshold(l))}}
export const habitId=(habit,date)=>'h_'+habit+'_'+date;
export const questId=q=>'q_'+q;
export const projectId=p=>'p_'+p;
export const skillId=p=>'s_'+p;
export const workoutId=(p,date)=>'w_'+p+'_'+date;
export const groupEventId=(g,a,d)=>'g_'+g+'_'+a+'_'+d;
export function scheduled(h,d){if(h.start&&d<h.start)return false;if(h.frequency==='days')return (h.days||[]).includes(localDate(d).getDay());return true}
export function habitEvents(items,h){return history(items).filter(e=>e.action==='habit'&&e.sourceId===h.id)}
export function streak(items,h,asOf=today()){
 const dates=new Set(habitEvents(items,h).map(e=>e.date));
 if(h.frequency==='weekly'){let w=weekStart(asOf),count=0;const met=w=>[...dates].filter(d=>d>=w&&d<=shift(w,6)).length>=int(h.weekly,1,7,3);if(!met(w))w=shift(w,-7);while(met(w)&&count<1000){count++;w=shift(w,-7)}return {value:count,unit:'sem'};}
 let d=asOf,count=0;for(let i=0;i<3660;i++){if(scheduled(h,d)){if(dates.has(d))count++;else if(d!==asOf&&count===0){if(i>0)break;}else if(d!==asOf)break;}d=shift(d,-1)}return{value:count,unit:'d'};
}
export function habitPercent(items,h,asOf=today(),length=30){let start=shift(asOf,1-length);const done=new Set(habitEvents(items,h).map(e=>e.date));if(h.frequency==='weekly'){const target=int(h.weekly,1,7,3),w=weekStart(asOf);let count=0,total=0;for(let i=1;i<=4;i++){const d=shift(w,-7*i);if(h.start&&shift(d,6)<h.start)continue;total+=target;count+=Math.min(target,[...done].filter(x=>within(x,d,shift(d,6))).length)}return total?Math.round(count*100/total):0}let n=0,c=0;for(let d=start;d<=asOf;d=shift(d,1)){if(scheduled(h,d)){n++;if(done.has(d))c++}}return n?Math.round(c/n*100):0}
export function bossMetric(items,b){
 const entries=history(items).filter(e=>within(e.date,b.start,b.end)&&!e.legacy&&e.action!=='purchase'&&e.action!=='obstacle');
 const links=Array.isArray(b.links)?b.links:[];
 const matches=entries.filter(e=>b.mode==='project'?e.action==='project'&&e.sourceId===b.projectId:links.includes(e.sourceId));
 let n=num(b.base,0,1e6);
 if(b.mode==='minutes')n+=matches.reduce((s,e)=>s+(e.unit==='minutes'?num(e.amount,0,1440):0),0);
 else if(b.mode==='days')n+=new Set(matches.map(e=>e.date)).size;
 else n+=matches.length;
 const target=int(b.target,1,100000,10);return {current:n,target,complete:n>=target,progress:Math.min(1,n/target)};
}
export function stats(items){
 const events=history(items);let xp=0,coins=0,hp=100;for(const e of [...events].sort((a,b)=>(a.created||0)-(b.created||0))){hp=num(hp+num(e.hpDelta,-100,100),0,100);}
 for(const e of events){xp+=num(e.xp,0,1e9);coins+=num(e.coins,-1e9,1e9);}
 const won=Object.values(items).filter(x=>x.type==='boss').filter(b=>bossMetric(items,b).complete);
 for(const b of won){xp+=int(b.xp,0,5000,200);coins+=int(b.coins,0,2500,75)}
 return {xp:Math.round(xp),coins:Math.round(coins),hp,...levels(xp),won,activityCount:events.filter(e=>e.action!=='purchase'&&e.action!=='legacy'&&e.action!=='obstacle').length};
}
export function rewardFor(h,amount){let base=xpByDifficulty[h.difficulty]||25;let target=num(h.target,1,100000,1),min=num(h.minimum,1,target,1);return amount<min?{xp:0,coins:0}:amount<target?{xp:Math.max(5,Math.round(base*.4)),coins:Math.max(1,Math.round(base*.2))}:{xp:base,coins:Math.round(base*.48)}}
export function eventForHabit(h,date,amount,extra={}){
 if(!validDate(date)||date>today())throw Error('Selecciona hoy o un día anterior.');
 if(!scheduled(h,date))throw Error('El hábito no está programado ese día.');
 amount=num(amount,0,100000);const r=rewardFor(h,amount);if(amount<num(h.minimum,1,100000,1))throw Error('El registro no alcanza el mínimo configurado.');
 return item('event',{id:habitId(h.id,date),action:'habit',sourceId:h.id,title:h.name,date,amount,unit:h.unit||'check',...r,areaId:h.areaId||'',skillId:h.skillId||'',projectId:h.projectId||'',...extra});
}
export function blankProfile(name='Aventurero'){return item('profile',{id:'profile',name,emoji:'🎯',onboarded:false,energy:'normal',theme:'light',hpEnabled:true,className:'Aventurero',modules:{gym:true,finance:true,journal:true,knowledge:true,shop:true,groups:true},vision:'',activeSeason:'',activeProjectsLimit:3})}
export function initialize(name,selected=['fitness']){
 const p=blankProfile(name);p.onboarded=true;const rows=[p];for(const [key,emoji,label] of AREAS)if(selected.includes(key)||key==='fitness')rows.push(item('area',{id:'area_'+key,name:label,emoji}));
 rows.push(item('habit',{name:'Entrenar según mi rutina',emoji:'🏋️',areaId:'area_fitness',difficulty:'medium',frequency:'weekly',weekly:3,unit:'check',minimum:1,target:1,start:today(),priority:true,proof:'optional',skillId:'',projectId:''}));
 rows.push(item('reward',{name:'Poción simbólica',emoji:'🧪',cost:100,hpRestore:10,description:'Restaura 10 HP simbólicos. No sustituye el descanso.'}));
 rows.push(item('reward',{name:'Objeto cosmético',emoji:'🏅',cost:100,description:'Una recompensa simbólica para tu personaje.'}));
 return Object.fromEntries(rows.map(x=>[x.id,x]));
}
export function cleanRecord(raw){
 if(!raw||!validId(raw.id)||!TYPES.includes(raw.type))throw Error('Registro inválido en el archivo.');
 const obj=JSON.parse(JSON.stringify(raw));if(JSON.stringify(obj).length>700000)throw Error('Registro demasiado grande.');
 obj.created=num(obj.created,0,1e14,Date.now());obj.updated=num(obj.updated,0,1e14,Date.now());
 if(obj.name!==undefined)obj.name=safeText(obj.name,120);
 if(obj.type==='event'){if(!validDate(obj.date)||obj.date>today())throw Error('Fecha de actividad inválida.');obj.xp=int(obj.xp,0,obj.action==='legacy'?1e9:5000);obj.coins=int(obj.coins,obj.action==='legacy'?-1e9:-100000,obj.action==='legacy'?1e9:5000);obj.amount=num(obj.amount,0,1e6);obj.title=safeText(obj.title,160)}
 if(obj.image&&!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(obj.image))delete obj.image;
 return obj;
}
export function validateBackup(raw){
 if(!raw||raw.version!==VERSION||!Array.isArray(raw.items)||raw.items.length>20000)throw Error('El archivo no es un respaldo Life RPG 2.0 válido.');
 const records={};for(const r of raw.items){const x=cleanRecord(r);if(x.type==='groupRef')continue;records[x.id]=x;}
 if(!records.profile||records.profile.type!=='profile')throw Error('El respaldo no contiene un perfil.');
 return records;
}
export function legacyImport(raw,gallery=[]){
 if(!raw||!raw.user||!Array.isArray(raw.habits))throw Error('No se encontró un estado compatible con Life RPG v12.');
 const cat={Fitness:'fitness',Conocimiento:'study',Creatividad:'art',Aventura:'travel',Social:'social',Finanzas:'money'};
 const items=initialize(safeText(raw.user.name,80)||'Aventurero',Object.values(cat));const p=items.profile;p.emoji=safeText(raw.user.avatar,10)||'🎯';p.legacyLevel=true;p.legacyAchievements=(raw.achievements||[]).filter(a=>a.unlocked).map(a=>safeText(a.title,80));
 for(const x of Object.values(items))if(['habit','reward'].includes(x.type))delete items[x.id];
 const add=x=>{items[x.id]=x};const legacyId=(v,prefix)=>prefix+String(v||id()).replace(/[^a-zA-Z0-9_-]/g,'').slice(0,120);
 const hmap={};
 for(const h of raw.habits){const hid=legacyId(h.id,'oldh_');hmap[h.id]=hid;add(item('habit',{id:hid,name:safeText(h.name,120)||'Hábito',emoji:safeText(h.icon,10)||'⚡',areaId:'area_'+(cat[h.category]||'fitness'),difficulty:String(h.difficulty||'Medium').toLowerCase(),frequency:'daily',unit:'check',minimum:1,target:1,start:'',priority:false,proof:'optional'}))}
 let sum=(rows)=>Array.isArray(rows)?rows.reduce((s,x)=>s+(Number.isFinite(Number(x.amount))?Number(x.amount):0),0):0;
 add(item('event',{id:'legacy_balance',action:'legacy',date:today(),title:'Saldo histórico importado',hpDelta:int(raw.user.currentHP,0,100,100)-100,xp:int(sum(raw.xpLedger),0,1e9),coins:int(sum(raw.coinsLedger),-1e9,1e9),amount:0}));
 for(const [d,hs] of Object.entries(raw.completionsByDate||{}))if(validDate(d)&&d<=today()&&Array.isArray(hs))for(const h of new Set(hs)){if(!hmap[h])continue;const obj=items[hmap[h]];add(item('event',{id:habitId(obj.id,d),sourceId:obj.id,action:'habit',date:d,title:obj.name,xp:0,coins:0,amount:1,unit:'check',legacy:true,areaId:obj.areaId}));}
 for(const q of raw.quests||[]){const qid=legacyId(q.id,'oldq_');add(item('quest',{id:qid,name:safeText(q.title,120),description:safeText(q.description,600),areaId:'area_'+(cat[q.category]||'study'),xp:int(q.xp,0,500),coins:int(q.coins,0,250),status:q.status==='completed'?'done':'accepted',archived:q.status==='completed'}))}
 for(const e of raw.enemies||[])add(item('enemy',{name:safeText(e.name,120),emoji:safeText(e.icon,10),description:safeText(e.avoidanceCue,500)}))
 for(const r of raw.shopItems||[])if(r.type==='real')add(item('reward',{name:safeText(r.name,120),emoji:safeText(r.icon,10),description:safeText(r.desc,500),cost:int(r.cost,1,100000,100)}))
 if(raw.boss?.name){const b=raw.boss;add(item('boss',{name:safeText(b.name,120),description:safeText(b.description,500),start:today(),end:shift(today(),30),mode:'count',links:raw.habits.filter(h=>h.linkedToBoss||h.category===b.category).map(h=>hmap[h.id]),base:int(b.currentMetric,0,100000),target:int(b.targetMetric,1,100000,10),xp:b.completed?0:int(b.xpReward,0,5000,200),coins:b.completed?0:int(b.coinReward,0,2500,75),archived:!!b.completed}))}
 for(const g of Array.isArray(gallery)?gallery:[]){if(!g.imageUrl||!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(g.imageUrl)||g.imageUrl.length>500000)continue;let d=new Date(g.timestamp||Date.now());if(!Number.isFinite(d.getTime()))d=new Date();add(item('event',{action:'memory',title:safeText(g.title,120)||'Recuerdo',date:dateKey(d)>today()?today():dateKey(d),xp:0,coins:0,image:g.imageUrl,note:safeText(g.note,1000),legacy:true,amount:0}))}
 return items;
}
export function groupMetric(group,entries){
 const b=group?.boss;if(!b)return {current:0,target:0,progress:0,complete:false};const valid=entries.filter(e=>!e.voided&&within(e.date,b.start,b.end)&&(!b.activityIds?.length||b.activityIds.includes(e.activityId)));
 const count=new Set(valid.map(e=>e.uid+'|'+e.activityId+'|'+e.date)).size,target=int(b.target,1,100000,20);return{current:count,target,progress:Math.min(1,count/target),complete:count>=target};
}
