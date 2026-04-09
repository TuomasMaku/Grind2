export const CH_COLORS = ['var(--orange)','var(--accent)','var(--green)','var(--blue)','var(--pink)'];

export const setTxt = (id,val) => {
  const el=document.getElementById(id);
  if(el) el.textContent=val;
};

export const setHTML = (id,val) => {
  const el=document.getElementById(id);
  if(el) el.innerHTML=val;
};

export const setW = (id,val) => {
  const el=document.getElementById(id);
  if(el) el.style.width=val;
};

export const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
};

export const makeRankBadge = (label, bg, fg = '#000') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="18" fill="${bg}"/><rect x="8" y="8" width="84" height="84" rx="14" fill="none" stroke="rgba(0,0,0,0.25)" stroke-width="4"/><text x="50" y="60" text-anchor="middle" font-size="42" font-weight="900" font-family="Arial, sans-serif" fill="${fg}">${label}</text></svg>`;
  return 'image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
};

export function getRank(streak, RANKS){
  return RANKS.find(r => streak >= r.min && streak <= r.max) || RANKS[0];
}

export function updateRankUI(streak, RANKS, RANK_IMGS){
  const rank = getRank(streak, RANKS);
  const next = RANKS[RANKS.indexOf(rank)+1];
  const badgeEl = document.getElementById('rankBadge');

  if(badgeEl) {
    badgeEl.innerHTML = `<img src="${RANK_IMGS[rank.imgIdx]}" style="width:100px;height:100px;image-rendering:pixelated;display:block;border-radius:4px">`;
  }

  setTxt('rankName', rank.name);

  const rankBar = document.getElementById('rankBar');
  if(rankBar) rankBar.style.background = rank.color;

  if(next){
    const progress = Math.round(((streak - rank.min) / (next.min - rank.min)) * 100);
    setTxt('rankNext', `${streak - rank.min}/${next.min - rank.min} jours → ${next.name}`);
    if(rankBar) rankBar.style.width = Math.min(progress, 100)+'%';
  } else {
    setTxt('rankNext', 'Rang maximum atteint 🏆');
    if(rankBar) rankBar.style.width = '100%';
  }
}

export function renderDaysUI(DAYS, progState, updateHome, CIRC){
  const gridEl = document.getElementById('daysGrid');
  if(!gridEl) return;

  gridEl.innerHTML='';

  DAYS.forEach((day,i)=>{
    const card = document.createElement('div');
    card.className = 'day-card';

    const totalExos = day.sections.reduce((a,s)=>a+s.exercises.length,0);
    const secTags = day.tags.map(t=>`<span class="tag tag-secondary">${t}</span>`).join('');
    const secHTML = day.sections.map((sec,si)=>
      `<div class="detail-section"><h3>${sec.title}</h3>${
        sec.exercises.map((ex,ei)=>
          `<div class="ex-row ${progState[`d${i}s${si}e${ei}`]?'done':''}" data-key="d${i}s${si}e${ei}">
            <span class="ex-name">${ex.name}</span>
            <span class="ex-sets">${ex.sets}</span>
            <span class="ex-check">✓</span>
          </div>`
        ).join('')
      }</div>`
    ).join('');

    card.innerHTML = `
      <div class="day-header">
        <div class="day-badge">
          <div class="lbl">Jour</div>
          <div class="ring-wrap">
            <svg width="36" height="36" viewBox="0 0 36 36">
              <circle class="ring-bg" cx="18" cy="18" r="15"/>
              <circle class="ring-fill" id="ring-${i}" cx="18" cy="18" r="15"/>
            </svg>
            <div class="ring-num" id="rnum-${i}">${String(day.num).padStart(2,'0')}</div>
          </div>
          <div class="wd" id="daywd-${i}">${day.weekday}</div>
        </div>
        <div class="day-info">
          <div class="day-tags">
            <span class="tag tag-primary">${day.type.toUpperCase()}</span>
            ${secTags}
            <span class="cur-tag">Aujourd'hui</span>
          </div>
          <div class="day-title-text">${day.title}</div>
          <div class="day-meta-row">
            <span class="meta-item">⏱ ${day.duration}</span>
            <span class="meta-item">⚡ ${day.intensity}</span>
          </div>
        </div>
        <div class="chevron">▾</div>
      </div>
      <div class="day-detail">
        ${secHTML}
        <div class="note-box">${day.note}</div>
      </div>`;

    card.querySelector('.day-header').addEventListener('click',()=>{
      const open=card.classList.contains('open');
      document.querySelectorAll('.day-card.open').forEach(c=>c.classList.remove('open'));
      if(!open) card.classList.add('open');
    });

    card.addEventListener('click',e=>{
      const row=e.target.closest('.ex-row');
      if(!row) return;

      e.stopPropagation();
      const wasDone=row.classList.contains('done');
      row.classList.toggle('done');

      const key=row.dataset.key;
      if(!wasDone) progState[key]=true;
      else delete progState[key];

      refreshRing(i,card,totalExos,CIRC);
      updateHome();
      localStorage.setItem('progState', JSON.stringify(progState));
    });

    gridEl.appendChild(card);
    refreshRing(i,card,totalExos,CIRC);
  });
}

function refreshRing(i,card,totalExos,CIRC){
  const done=card.querySelectorAll('.ex-row.done').length;
  document.getElementById('ring-'+i).style.strokeDashoffset = CIRC-CIRC*(done/totalExos);
  document.getElementById('rnum-'+i).textContent = done===totalExos?'✓':String(i+1).padStart(2,'0');
}

export function renderChallengesUI(CHALLENGES, dailyState, onChange, chCont){
  if(!chCont) return;

  document.getElementById('totalTarget').textContent = CHALLENGES.reduce((a,c)=>a+c.target,0);
  chCont.innerHTML='';

  CHALLENGES.forEach((ch,i)=>{
    const card=document.createElement('div');
    card.className='challenge-card';
    card.dataset.color=ch.color;

    card.innerHTML=`
      <div class="ch-icon">${ch.icon}</div>
      <div class="ch-body">
        <div class="ch-name">${ch.name}</div>
        <div class="ch-detail">${ch.detail}</div>
        <div class="ch-bar-wrap"><div class="ch-bar" id="bar-${i}"></div></div>
      </div>
      <div class="ch-right">
        <div class="ch-count" id="cnt-${i}">0</div>
        <div class="ch-target">/ ${ch.target}${ch.name==='Gainage (sec)'?' sec':' reps'}</div>
      </div>
      <div class="done-badge">✓ Done</div>`;

    const btns=document.createElement('div');
    btns.className='ch-btns';

    const minus=document.createElement('button');
    minus.className='ch-btn minus';
    minus.textContent='−'+ch.step;

    const plus=document.createElement('button');
    plus.className='ch-btn primary';
    plus.textContent='+'+ch.step;

    function renderCh(){
      const v=dailyState.reps[i];
      const p=Math.min(v/ch.target*100,100);
      document.getElementById('cnt-'+i).textContent=v;
      document.getElementById('bar-'+i).style.width=p+'%';
      card.style.setProperty('--fill',p+'%');
      card.classList.toggle('completed',v>=ch.target);
    }

    plus.addEventListener('click',()=>{
      dailyState.reps[i]=Math.min(dailyState.reps[i]+ch.step,ch.target);
      renderCh();
      onChange();
    });

    minus.addEventListener('click',()=>{
      dailyState.reps[i]=Math.max(dailyState.reps[i]-ch.step,0);
      renderCh();
      onChange();
    });

    btns.appendChild(minus);
    btns.appendChild(plus);
    chCont.appendChild(card);
    chCont.appendChild(btns);
    renderCh();
  });
}

export function renderStatsUI(historyData, streakData, CHALLENGES, MOIS){
  const heatEl = document.getElementById('heatmapGrid');
  if(heatEl){ heatEl.innerHTML=''; }

  const totalDays = historyData.length;
  const perfectDays = historyData.filter(d=>d.done).length;
  const totalReps = historyData.reduce((a,d)=>a+((d.reps||[]).reduce((b,v)=>b+v,0)),0);
  const discScore = totalDays>0 ? Math.round((perfectDays/totalDays)*100) : 0;

  setTxt('statDaysDone', perfectDays);
  setTxt('statBestStreak', streakData.best||0);
  setTxt('statTotalReps', totalReps>=1000?(totalReps/1000).toFixed(1)+'k':totalReps);
  setTxt('statDiscipline', totalDays>0 ? discScore+'%' : '—');

  const exTotals = CHALLENGES.map((_,i)=>
    historyData.reduce((a,d)=>a+(((d.reps||[])[i])||0),0)
  );

  const maxEx = Math.max(...exTotals, 1);
  const exEl = document.getElementById('exTotals');
  if(exEl) exEl.innerHTML='';

  CHALLENGES.forEach((ch,i)=>{
    const pct=Math.round(exTotals[i]/maxEx*100);
    const row=document.createElement('div');
    row.className='ex-total-row';
    row.innerHTML=`
      <div class="ex-total-icon">${ch.icon}</div>
      <div class="ex-total-body">
        <div class="ex-total-name">${ch.name}</div>
        <div class="ex-total-bar-wrap">
          <div class="ex-total-bar" style="width:${pct}%;background:${CH_COLORS[i]}"></div>
        </div>
      </div>
      <div class="ex-total-right">
        <div class="ex-total-val" style="color:${CH_COLORS[i]}">${exTotals[i]>=1000?(exTotals[i]/1000).toFixed(1)+'k':exTotals[i]}</div>
        <div class="ex-total-unit">${ch.name==='Gainage (sec)'?'sec':'reps'}</div>
      </div>`;
    exEl?.appendChild(row);
  });

  const histEl = document.getElementById('historyList');
  if(histEl) histEl.innerHTML='';
  if(!histEl) return;

  if(historyData.length===0){
    histEl.innerHTML = '<div class="history-empty">Aucune séance enregistrée.<br>Commence ton défi daily !</div>';
    return;
  }

  historyData.slice(0,60).forEach((entry,idx)=>{
    const d = new Date(entry.date);
    const chips = CHALLENGES.map((ch,i)=>{
      const v = entry.reps[i]||0;
      if(v===0) return '';
      return `<span class="hist-ex-chip">${ch.icon} ${v}</span>`;
    }).join('');

    const row = document.createElement('div');
    row.className = 'hist-row '+(entry.done?'full':'partial');
    row.innerHTML = `
      <div class="hist-date-block">
        <div class="hist-day">${d.getDate()}</div>
        <div class="hist-month">${MOIS[d.getMonth()]}</div>
      </div>
      <div class="hist-body">
        <div class="hist-exercises">${chips||'<span style="color:var(--muted);font-size:12px">—</span>'}</div>
        <div class="hist-bar-wrap"><div class="hist-bar" style="width:${entry.pct}%"></div></div>
      </div>
      <div class="hist-right">
        <div class="hist-pct">${entry.pct}%</div>
        <div class="hist-badge">${entry.done?'✓ Complet':'En cours'}</div>
      </div>`;
    histEl.appendChild(row);
  });
}
