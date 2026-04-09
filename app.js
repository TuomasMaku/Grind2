import { DAYS, CHALLENGES, PHRASES, RANKS, SKIP_MESSAGES, HARDCORE_FAIL_MESSAGES, JOURS_SEMAINE, MOIS, CIRC } from './data.js';
import { store, loadState, saveKey, exportData, importData } from './storage.js';
import { setTxt, setHTML, setW, makeRankBadge, todayStr, getRank, updateRankUI, renderStatsUI, renderChallengesUI, renderDaysUI } from './ui.js';

const RANK_IMGS = [
  makeRankBadge('R', '#a8ff78'),
  makeRankBadge('S', '#e8ff47'),
  makeRankBadge('W', '#ff6b35'),
  makeRankBadge('B', '#47c8ff'),
  makeRankBadge('M', '#ff47a3', '#fff'),
];

const totalTarget = CHALLENGES.reduce((a,c)=>a+c.target,0);

let state = loadState(CHALLENGES);
let { progState, cycleStart, cycleOffset, dailyState, streakData, historyData, hardcoreMode, rankState } = state;

function saveState(){
  saveKey('progState', progState);
  saveKey('cycleStart', cycleStart);
  saveKey('cycleOffset', cycleOffset);
  saveKey('dailyState', dailyState);
  saveKey('streakData', streakData);
  saveKey('historyData', historyData);
  saveKey('hardcoreMode', hardcoreMode);
  saveKey('rankState', rankState);
}

function getCurDayIdx(){
  if(!cycleStart) return -1;
  const start = new Date(cycleStart);
  const today = new Date(todayStr());
  const diff = Math.floor((today - start) / 86400000) + cycleOffset;
  return diff < 0 ? -1 : diff % 8;
}

function updateWeekdays(){
  if(!cycleStart){
    DAYS.forEach((day,i)=>{
      const el = document.getElementById('daywd-'+i);
      if(el) el.textContent = day.weekday;
    });
    return;
  }
  const start = new Date(cycleStart);
  DAYS.forEach((day,i)=>{
    const d = new Date(start);
    d.setDate(start.getDate() + i + cycleOffset);
    const el = document.getElementById('daywd-'+i);
    if(el) el.textContent = JOURS_SEMAINE[d.getDay()].toUpperCase();
  });
}

function refreshCurDay(){
  updateWeekdays();
  const cur = getCurDayIdx();
  document.querySelectorAll('.day-card').forEach((c,i)=>{
    c.classList.toggle('cur-day-card', i===cur);
    if(i!==cur) c.classList.remove('open');
  });
  const curCard = document.querySelectorAll('.day-card')[cur];
  if(cur>=0 && curCard) curCard.classList.add('open');
}

function isCurrentWorkoutDone(){
  const cur = getCurDayIdx();
  const cards = document.querySelectorAll('.day-card');
  if(cur<0 || !cards[cur]) return false;
  const rows = cards[cur].querySelectorAll('.ex-row');
  if(!rows.length) return false;
  return [...rows].every(r=>r.classList.contains('done'));
}

function saveToHistory(){
  const reps = [...dailyState.reps];
  const total = reps.reduce((a,v)=>a+v,0);
  if(total===0) return;
  const pct = Math.round(total/totalTarget*100);
  const done = reps.every((r,i)=>r>=CHALLENGES[i].target);
  const existing = historyData.find(d=>d.date===todayStr());
  if(existing && (existing.done || existing.pct >= pct)) return;
  const entry = {date:todayStr(), reps, pct, done};
  historyData = historyData.filter(d=>d.date!==entry.date);
  historyData.unshift(entry);
  if(historyData.length>90) historyData = historyData.slice(0,90);
  saveKey('historyData', historyData);
}

function switchTab(name){
  document.querySelectorAll('.tab-content').forEach(t=>t.classList.remove('active'));
  document.querySelectorAll('.nav-btn').forEach(b=>b.classList.remove('active'));
  document.getElementById('tab-'+name)?.classList.add('active');
  document.getElementById('btn-'+name)?.classList.add('active');
  saveKey('lastTab', name);
  if(name==='home') updateHome();
  if(name==='stats') renderStats();
}
window.switchTab = switchTab;

function checkLevelUp(){
  const currentRank = getRank(streakData.count, RANKS);
  if(!rankState.lastRank){
    rankState.lastRank = currentRank.name;
    saveKey('rankState', rankState);
    return;
  }
  if(rankState.lastRank !== currentRank.name){
    rankState.lastRank = currentRank.name;
    saveKey('rankState', rankState);
    showLevelUpModal(currentRank);
  }
}

function showLevelUpModal(rank){
  const overlay = document.getElementById('levelUpOverlay');
  const rankEl = document.getElementById('levelUpRank');
  const imgEl = document.getElementById('levelUpImg');
  const subEl = document.getElementById('levelUpSub');
  if(!overlay) return;
  rankEl.textContent = rank.name.toUpperCase();
  imgEl.src = RANK_IMGS[rank.imgIdx];
  const subs = {
    Rookie: 'Le voyage commence. Prouve ce que tu vaux.',
    Soldier: 'T\'es plus un débutant. Continue à bosser.',
    Warrior: 'Mi-chemin vers le sommet. Lâche rien.',
    Beast: 'Peu de gens arrivent là. T\'en fais partie.',
    Monster: 'Niveau max atteint. Tu es une machine. 🧬'
  };
  subEl.innerHTML = (subs[rank.name]||'Niveau supérieur atteint.');
  overlay.classList.add('show');
}
window.closeLevelUpModal = ()=>document.getElementById('levelUpOverlay')?.classList.remove('show');

function triggerHardcoreFail(){
  const msg = HARDCORE_FAIL_MESSAGES[Math.floor(Math.random()*HARDCORE_FAIL_MESSAGES.length)];
  setTxt('hcTitle', msg.title);
  setTxt('hcSub', msg.sub);
  streakData.count = 0;
  saveKey('streakData', streakData);
  document.getElementById('hardcoreOverlay')?.classList.add('show');
}
window.closeHardcoreFail = ()=>{ document.getElementById('hardcoreOverlay')?.classList.remove('show'); updateHome(); };
window.toggleHardcore = ()=>{
  hardcoreMode = !hardcoreMode;
  saveKey('hardcoreMode', hardcoreMode);
  document.getElementById('hardcoreToggle')?.classList.toggle('on', hardcoreMode);
  setTxt('hardcoreSub', hardcoreMode ? '🔴 ACTIF — Skip ou daily incomplet = streak reset' : 'Skip = streak reset. Zéro pitié.');
};

if(dailyState.date !== todayStr()){
  if(hardcoreMode && dailyState.date && dailyState.reps.some(v=>v>0)){
    const wasComplete = dailyState.reps.every((r,i)=>r>=CHALLENGES[i].target);
    if(!wasComplete) setTimeout(()=>triggerHardcoreFail(), 600);
  }
  if(dailyState.date && dailyState.reps.some(v=>v>0)){
    const prevDate = dailyState.date;
    const reps = [...dailyState.reps];
    const pct = Math.round(reps.reduce((a,v)=>a+v,0)/totalTarget*100);
    const done = reps.every((r,i)=>r>=CHALLENGES[i].target);
    const existing = historyData.find(d=>d.date===prevDate);
    if(!existing||(!existing.done && existing.pct<pct)){
      historyData = historyData.filter(d=>d.date!==prevDate);
      historyData.unshift({date:prevDate,reps,pct,done});
      if(historyData.length>90) historyData=historyData.slice(0,90);
      saveKey('historyData',historyData);
    }
  }
  dailyState={date:todayStr(), reps:CHALLENGES.map(()=>0)};
  saveKey('dailyState',dailyState);
}

renderDaysUI(DAYS, progState, updateHome, CIRC);
renderChallengesUI(CHALLENGES, dailyState, ()=>{ updateGlobalRing(); saveState(); }, document.getElementById('challenges'));

function renderStats(){
  renderStatsUI(historyData, streakData, CHALLENGES, MOIS);
}

function updateGlobalRing(){
  const total = dailyState.reps.reduce((a,v)=>a+v,0);
  const pct = Math.round(total/totalTarget*100);
  setTxt('totalDone', total);
  setTxt('ringPct', pct+'%');
  document.getElementById('ringFill').style.strokeDashoffset = 188-(188*pct/100);
  const allDone = dailyState.reps.every((r,i)=>r>=CHALLENGES[i].target);
  if(allDone && streakData.lastDate!==todayStr()){
    const yd=new Date(); yd.setDate(yd.getDate()-1);
    const ydStr=yd.toISOString().slice(0,10);
    streakData.count = (streakData.lastDate===ydStr) ? streakData.count+1 : 1;
    streakData.best = Math.max(streakData.best||0, streakData.count);
    streakData.lastDate = todayStr();
    saveKey('streakData',streakData);
    checkLevelUp();
  }
  saveKey('dailyState',dailyState);
  saveToHistory();
  updateHome();
}

function updateHome(){
  const now = new Date();
  setTxt('homeDate', JOURS_SEMAINE[now.getDay()]+' '+now.getDate()+' '+MOIS[now.getMonth()]+' '+now.getFullYear());
  const h=now.getHours();
  const gr=h<12?'Bonjour':h<18?'Bon après-midi':'Bonsoir';
  setHTML('homeTitle', gr+'<span style="color:var(--accent)"> Thomas 💪</span>');
  const dayIndex = now.getDate() % PHRASES.length;
  const motiEl = document.getElementById('motiText');
  if(motiEl){ motiEl.textContent=PHRASES[dayIndex]; motiEl.className='moti-text active'; }
  const isPerfect = dailyState.reps.every((r,i)=>r>=CHALLENGES[i].target);
  const badge = document.getElementById('perfectBadge');
  if(badge){ badge.className = isPerfect?'perfect-badge done':'perfect-badge progress'; badge.textContent = isPerfect?'🟢 Jour clean':'🟠 En cours'; }
  const totalDaysH = historyData.length;
  const perfectDaysH = historyData.filter(d=>d.done).length;
  const discScore = totalDaysH>0 ? Math.round(perfectDaysH/totalDaysH*100) : null;
  const discEl = document.getElementById('discScore');
  const discBar = document.getElementById('discBar');
  if(discEl) discEl.textContent = discScore!==null ? discScore+'%' : '—';
  if(discBar){ discBar.style.width = discScore!==null ? discScore+'%' : '0%'; discBar.style.background = discScore>=80?'var(--green)':discScore>=50?'var(--accent)':'var(--orange)'; }
  updateRankUI(streakData.count, RANKS, RANK_IMGS);
  document.getElementById('hardcoreToggle')?.classList.toggle('on', hardcoreMode);
  setTxt('hardcoreSub', hardcoreMode ? '🔴 ACTIF — Skip ou daily incomplet = streak reset' : 'Skip = streak reset. Zéro pitié.');
  setTxt('streakNum', streakData.count);
  setTxt('streakSub', streakData.count===0?'Complète le défi daily pour commencer':streakData.count===1?'Bien démarré — continue demain':streakData.count+' jours sans faillir — keep going');
  setTxt('streakFire', streakData.count===0?'🌱':streakData.count<7?'🔥':streakData.count<30?'⚡':'🏆');
  const allExos=DAYS.reduce((a,d)=>a+d.sections.reduce((b,s)=>b+s.exercises.length,0),0);
  const doneExos=Object.keys(progState).length;
  const cp=allExos>0?Math.round(doneExos/allExos*100):0;
  setTxt('homeCyclePct', cp+'%');
  setTxt('homeCycleSub', doneExos+' / '+allExos+' exos');
  const dailyTotal=dailyState.reps.reduce((a,v)=>a+v,0);
  const dp=Math.round(dailyTotal/totalTarget*100);
  setTxt('homeDailyPct', dp+'%');
  setW('homeDailyBar', dp+'%');
  const cur=getCurDayIdx();
  setTxt('cyclePctLabel', cur>=0?'J'+(cur+1):'Non démarré');
  const btn=document.getElementById('startCycleBtn');
  if(btn) btn.textContent = cycleStart ? '⟳ Redémarrer le cycle depuis aujourd\'hui' : '⟳ Démarrer un nouveau cycle aujourd\'hui';
  const skipBtn=document.getElementById('skipBtn');
  if(skipBtn) skipBtn.style.display = cycleStart ? 'block' : 'none';
  const dotsEl=document.getElementById('cycleDots');
  if(dotsEl){
    dotsEl.innerHTML='';
    for(let d=0;d<8;d++){
      const dot=document.createElement('div');
      dot.className='cycle-dot';
      if(d<cur) dot.classList.add('done-day');
      else if(d===cur) dot.classList.add('cur-day');
      dotsEl.appendChild(dot);
    }
  }
  const ni=cur>=0?cur:0;
  const nd=DAYS[ni];
  const tc={push:'var(--push)',pull:'var(--pull)',cardio:'var(--cardio)',legs:'var(--legs)',run:'var(--run)',rest:'var(--rest)'};
  const nc=document.getElementById('nextCard');
  if(nc) nc.style.borderLeftColor=tc[nd.type]||'var(--muted)';
  setHTML('nextTitle', `<span style="background:${tc[nd.type]};color:#000;padding:2px 8px;font-size:12px">${nd.type.toUpperCase()}</span> ${nd.title}`);
  const workoutDone = isCurrentWorkoutDone();
  setTxt('nextMeta', workoutDone ? '✅ Séance du jour terminée — bon boulot' : 'Jour '+nd.num+' · '+nd.weekday+' · ⏱ '+nd.duration+' · ⚡ '+nd.intensity);
}

window.handleImport = async (event)=>{
  const file = event.target.files[0];
  if(file){
    const data = await importData(file);
    Object.entries(data).forEach(([k,v])=>saveKey(k,v));
    location.reload();
  }
  event.target.value='';
};

window.exportData = ()=>exportData({ progState, cycleStart, cycleOffset, dailyState, streakData, historyData });

window.startTimer = (seconds)=>{
  if(window._timerInterval){ clearInterval(window._timerInterval); window._timerInterval=null; }
  window._timerRemaining = seconds;
  const disp = document.getElementById('timerDisplay');
  disp.className = 'timer-display running';
  const render = ()=>{
    const m=Math.floor(window._timerRemaining/60);
    const s=window._timerRemaining%60;
    disp.textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');
  };
  render();
  window._timerInterval = setInterval(()=>{
    window._timerRemaining--;
    if(window._timerRemaining <= 0){
      window._timerRemaining = 0;
      clearInterval(window._timerInterval);
      window._timerInterval = null;
      disp.className = 'timer-display done';
      disp.textContent = 'OK !';
      setTimeout(()=>{
        disp.textContent='00:00';
        disp.className='timer-display';
      },2000);
      return;
    }
    render();
  },1000);
};

window.stopTimer = ()=>{
  if(window._timerInterval){
    clearInterval(window._timerInterval);
    window._timerInterval=null;
  }
  const disp=document.getElementById('timerDisplay');
  disp.textContent='00:00';
  disp.className='timer-display';
};

function doStartCycle(){
  cycleStart=todayStr();
  cycleOffset=0;
  progState={};
  saveState();
  document.querySelectorAll('.ex-row.done').forEach(r=>r.classList.remove('done'));
  DAYS.forEach((_,i)=>{
    document.getElementById('ring-'+i).style.strokeDashoffset=CIRC;
    document.getElementById('rnum-'+i).textContent=String(i+1).padStart(2,'0');
  });
  document.querySelectorAll('.day-card.open').forEach(c=>c.classList.remove('open'));
  refreshCurDay();
  updateHome();
}

document.getElementById('startCycleBtn')?.addEventListener('click',()=>{
  if(cycleStart){
    document.getElementById('modalCycleOverlay')?.classList.add('show');
  } else {
    doStartCycle();
  }
});

document.getElementById('modalCycleCancel')?.addEventListener('click',()=>document.getElementById('modalCycleOverlay')?.classList.remove('show'));
document.getElementById('modalCycleConfirm')?.addEventListener('click',()=>{
  document.getElementById('modalCycleOverlay')?.classList.remove('show');
  doStartCycle();
});

document.getElementById('skipBtn')?.addEventListener('click',()=>{
  const msg=SKIP_MESSAGES[Math.floor(Math.random()*SKIP_MESSAGES.length)];
  setTxt('modalSkipTitle', msg.title);
  setTxt('modalSkipSub', msg.sub);
  document.getElementById('modalSkipOverlay')?.classList.add('show');
});

document.getElementById('modalSkipCancel')?.addEventListener('click',()=>document.getElementById('modalSkipOverlay')?.classList.remove('show'));

document.getElementById('modalSkipConfirm')?.addEventListener('click',()=>{
  document.getElementById('modalSkipOverlay')?.classList.remove('show');
  if(hardcoreMode) triggerHardcoreFail();
  cycleOffset++;
  saveKey('cycleOffset', cycleOffset);
  refreshCurDay();
  updateHome();
});

document.getElementById('resetStats')?.addEventListener('click',()=>document.getElementById('modalStatsOverlay')?.classList.add('show'));
document.getElementById('modalStatsCancel')?.addEventListener('click',()=>document.getElementById('modalStatsOverlay')?.classList.remove('show'));
document.getElementById('modalStatsConfirm')?.addEventListener('click',()=>{
  document.getElementById('modalStatsOverlay')?.classList.remove('show');
  historyData=[];
  streakData={count:0,lastDate:'',best:0};
  saveState();
  renderStats();
  updateHome();
});

document.getElementById('resetAll')?.addEventListener('click',()=>document.getElementById('modalOverlay')?.classList.add('show'));
document.getElementById('modalCancel')?.addEventListener('click',()=>document.getElementById('modalOverlay')?.classList.remove('show'));
document.getElementById('modalConfirm')?.addEventListener('click',()=>location.reload());

document.getElementById('resetProg')?.addEventListener('click',()=>{
  progState={};
  cycleStart=null;
  cycleOffset=0;
  saveState();
  location.reload();
});

document.getElementById('resetDefi')?.addEventListener('click',()=>{
  dailyState={date:todayStr(), reps:CHALLENGES.map(()=>0)};
  saveState();
  location.reload();
});

refreshCurDay();
updateHome();
updateGlobalRing();

const lastTab = store.get('lastTab','home');
if(lastTab !== 'home') switchTab(lastTab);

document.getElementById('hardcoreToggle')?.classList.toggle('on', hardcoreMode);
