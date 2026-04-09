export const store = {
  _m:{},
  get(k,d){ try{ const v=localStorage.getItem(k); return v!==null ? JSON.parse(v) : d; } catch { return this._m[k]!==undefined ? this._m[k] : d; } },
  set(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); } catch {} this._m[k]=v; }
};

export function loadState(challenges){
  return {
    progState: store.get('progState', {}),
    cycleStart: store.get('cycleStart', null),
    cycleOffset: store.get('cycleOffset', 0),
    dailyState: store.get('dailyState', {date:'', reps:challenges.map(()=>0)}),
    streakData: store.get('streakData', {count:0, lastDate:'', best:0}),
    historyData: store.get('historyData', []),
    hardcoreMode: store.get('hardcoreMode', false),
    rankState: store.get('rankState', {lastRank:''}),
  };
}

export function saveKey(k,v){ store.set(k,v); }

export function exportData(data){
  const json = JSON.stringify(data, null, 2);
  const d = new Date();
  const filename = `training-backup-${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}.json`;
  const blob = new Blob([json], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); document.body.removeChild(a);
  setTimeout(()=>URL.revokeObjectURL(url), 1000);
}

export function importData(file){
  return new Promise((resolve, reject)=>{
    const reader = new FileReader();
    reader.onload = e => {
      try { resolve(JSON.parse(e.target.result)); }
      catch(err){ reject(err); }
    };
    reader.onerror = reject;
    reader.readAsText(file);
  });
}
