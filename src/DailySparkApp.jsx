import React, { useState, useEffect, useMemo } from 'react';
import { Trophy, Moon, Film, Smile, Meh, Frown, Flame, Zap, Sun, Sunrise, Sunset, Thermometer, Lock, Eye } from 'lucide-react';

const OWNER_PIN = 'syll2025';
const TORONTO = { lat: 43.7001, lon: -79.4163, tz: 'America/Toronto' };

function getSolarAltitude(date, lat, lon) {
  const toR = d => d * Math.PI / 180;
  const toD = r => r * 180 / Math.PI;
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const dayOfYear = Math.floor((date - new Date(date.getFullYear(),0,0))/86400000);
  const decl = toR(23.45*Math.sin(toR(360/365*(dayOfYear-81))));
  const tzOffMin = -new Date().toLocaleString('en',{timeZone:TORONTO.tz,timeZoneName:'shortOffset'})
    .match(/GMT([+-]\d+(?::\d+)?)/)?.[1]
    ?.split(':').reduce((h,m,i)=>i===0?Number(h)*60:Number(h)+Number(m),0) || -240;
  const tzOffHr = -tzOffMin/60;
  const utcH = date.getUTCHours()+date.getUTCMinutes()/60;
  const solarTime = utcH + tzOffHr + (lon/15 - tzOffHr);
  const ha = toR(15*(solarTime-12));
  const sinAlt = Math.sin(toR(lat))*Math.sin(decl)+Math.cos(toR(lat))*Math.cos(decl)*Math.cos(ha);
  return toD(Math.asin(clamp(sinAlt,-1,1)));
}

function getTorontoDate() {
  const now = new Date();
  const p = new Intl.DateTimeFormat('en', {
    timeZone: TORONTO.tz,
    year: 'numeric', month: 'numeric', day: 'numeric',
    hour: 'numeric', minute: 'numeric', second: 'numeric', hour12: false
  }).formatToParts(now).reduce((a,v)=>(a[v.type]=parseInt(v.value,10),a),{});
  return new Date(p.year, p.month-1, p.day, p.hour, p.minute, p.second);
}

function getTorontoTimeStr() {
  return new Date().toLocaleTimeString('en-CA',{timeZone:TORONTO.tz,hour:'2-digit',minute:'2-digit',hour12:false});
}

function getTorontoDateParts() {
  const d = getTorontoDate();
  const days = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return { weekday:days[d.getDay()], month:months[d.getMonth()], day:d.getDate(), year:d.getFullYear(), dow:d.getDay() };
}

function torontoTodayKey() {
  const d = getTorontoDate();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}

function lerpHex(a,b,t) {
  const p=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
  const [ar,ag,ab]=p(a),[br,bg,bb]=p(b);
  const r=n=>Math.round(n).toString(16).padStart(2,'0');
  return `#${r(ar+(br-ar)*t)}${r(ag+(bg-ag)*t)}${r(ab+(bb-ab)*t)}`;
}

function skyTheme(alt) {
  const mk = (phase,isLight,bg,glowT,glowB,card,cardBd,text,sub,bb,bbBd,track,grain,SunIco,label,quoteBg,quoteBd,quoteText,statBg,statBd,statText,statSub) =>
    ({phase,isLight,bg,glowT,glowB,card,cardBd,text,sub,bb,bbBd,track,grain,SunIco,label,quoteBg,quoteBd,quoteText,statBg,statBd,statText,statSub});

  if (alt>=45) return mk('noon',true,
    'linear-gradient(180deg,#7ec8f0 0%,#c9e9fb 50%,#eef7ff 100%)',
    'radial-gradient(circle,#fff9c480 0%,transparent 65%)','radial-gradient(circle,#b8e0ff50 0%,transparent 65%)',
    'rgba(255,255,255,0.58)','rgba(255,255,255,0.85)','#0f2942','#3a6b99',
    'rgba(255,255,255,0.55)','rgba(80,150,220,0.25)','rgba(0,0,0,0.07)',0.018,Sun,'Midday',
    'rgba(255,255,255,0.55)','rgba(15,41,66,0.15)','#1a3a5c',
    'rgba(255,255,255,0.60)','rgba(15,41,66,0.12)','#0f2942','#3a6b99');

  if (alt>=10) { const t=(alt-10)/35; return mk('day',true,
    `linear-gradient(180deg,${lerpHex('#3d8ec9','#7ec8f0',t)} 0%,${lerpHex('#88c5ef','#c9e9fb',t)} 60%,${lerpHex('#d4eefb','#eef7ff',t)} 100%)`,
    'radial-gradient(circle,#ffe56640 0%,transparent 65%)','radial-gradient(circle,#a8d8f040 0%,transparent 65%)',
    'rgba(255,255,255,0.48)','rgba(255,255,255,0.72)','#0d2840','#3a6b99',
    'rgba(255,255,255,0.48)','rgba(60,130,200,0.22)','rgba(0,0,0,0.06)',0.02,Sun,'Daytime',
    'rgba(255,255,255,0.50)','rgba(15,41,66,0.12)','#1a3a5c',
    'rgba(255,255,255,0.50)','rgba(15,41,66,0.10)','#0d2840','#3a6b99'); }

  if (alt>=-6) { const t=(alt+6)/16; return mk('golden',false,
    `linear-gradient(180deg,${lerpHex('#130826','#e8531a',t)} 0%,${lerpHex('#200a38','#f5a623',t)} 55%,${lerpHex('#080d14','#fde3a0',t)} 100%)`,
    'radial-gradient(circle,#ff8c0055 0%,transparent 65%)','radial-gradient(circle,#ffd16640 0%,transparent 65%)',
    'rgba(255,160,60,0.10)','rgba(255,200,100,0.22)','#ffe4b0','#d4934a',
    'rgba(255,190,70,0.12)','rgba(255,170,50,0.25)','rgba(255,255,255,0.08)',0.04,
    alt>0?Sunset:Sunrise,alt>0?'Dusk':'Dawn',
    'rgba(255,160,60,0.12)','rgba(255,180,80,0.25)','#ffd9a0',
    'rgba(255,180,60,0.15)','rgba(255,180,60,0.25)','#ffe4b0','#d4934a'); }

  return mk('night',false,
    'linear-gradient(180deg,#080d14 0%,#0d1520 60%,#080d14 100%)',
    'radial-gradient(circle,#4f46e520 0%,transparent 65%)','radial-gradient(circle,#FFD16618 0%,transparent 65%)',
    'rgba(255,255,255,0.04)','rgba(255,255,255,0.08)','#f1f5f9','#475569',
    'rgba(255,255,255,0.06)','rgba(255,255,255,0.10)','rgba(255,255,255,0.05)',0.042,Moon,'Night',
    'rgba(255,255,255,0.05)','rgba(255,255,255,0.10)','#94a3b8',
    'rgba(255,255,255,0.07)','rgba(255,255,255,0.12)','#f1f5f9','#64748b');
}

const _mem = {};
const store = {
  async get(key) {
    try { const r=await window.storage.get(key); return r?JSON.parse(r.value):null; }
    catch { return _mem[key]??null; }
  },
  async set(key,val) {
    try { await window.storage.set(key,JSON.stringify(val)); }
    catch { _mem[key]=val; }
  },
};

const MUNGER_QUOTES = [
  "Invert, always invert.",
  "To a man with a hammer, every problem looks like a nail.",
  "The best thing a human being can do is to help another human being know more.",
  "Tell me where I'm going to die so I'll never go there.",
  "Return borrowed things in better condition than you received them.",
  "I have nothing to add. — after Buffett spoke.",
  "It's not supposed to be easy. Anyone who finds it easy is stupid.",
];

const TASKS = [
  { id:'divination', label:'Divination', emoji:'🔮', sub:'Embrace Confidence' },
  { id:'fitness',    label:'Fitness',    emoji:'🏋️', sub:'Strong Built' },
  { id:'reading',    label:'Reading',    emoji:'📖', sub:'Expand Growth' },
];

const MOODS = [
  { id:'happy',   Icon:Smile, label:'Great',  color:'#FFD166' },
  { id:'neutral', Icon:Meh,   label:'Okay',   color:'#6EC6F5' },
  { id:'sad',     Icon:Frown, label:'Rough',  color:'#B8A4FF' },
  { id:'skip',    Icon:Moon,  label:'Skip',   color:'#94a3b8' },
];

export default function DailySparkApp() {
  const [tick, setTick]           = useState(0);
  const [skipsUsed, setSkipsUsed] = useState(0);
  const [status, setStatus]       = useState({});
  const [saved, setSaved]         = useState(false);
  const [hover, setHover]         = useState(null);
  const [showFail, setShowFail]   = useState(false);
  const [loading, setLoading]     = useState(true);
  const [quote]                   = useState(()=>MUNGER_QUOTES[Math.floor(Math.random()*MUNGER_QUOTES.length)]);
  const [cycle, setCycle]         = useState(null);
  const [totalDays, setTotalDays] = useState(0);
  const [weather, setWeather]     = useState(null);
  const [isOwner, setIsOwner]     = useState(false);
  const [showPinModal, setShowPinModal] = useState(false);
  const [pinInput, setPinInput]   = useState('');
  const [pinError, setPinError]   = useState(false);

  useEffect(()=>{
    const t=setInterval(()=>setTick(n=>n+1),60000);
    return ()=>clearInterval(t);
  },[]);

  useEffect(()=>{
    const fetchWeather = async () => {
      try {
        const res = await fetch(
          `https://api.open-meteo.com/v1/forecast?latitude=${TORONTO.lat}&longitude=${TORONTO.lon}&current=temperature_2m,weather_code&timezone=America%2FToronto`
        );
        const data = await res.json();
        const temp = Math.round(data.current.temperature_2m);
        const code = data.current.weather_code;
        const condition =
          code===0?'Clear':code<=2?'Mostly Clear':code===3?'Overcast':
          code<=49?'Fog':code<=69?'Drizzle':code<=79?'Snow':
          code<=82?'Rain':code<=86?'Snow Showers':code<=99?'Thunderstorm':'—';
        setWeather({ temp, condition });
      } catch { setWeather(null); }
    };
    fetchWeather();
    const t = setInterval(fetchWeather, 10*60*1000);
    return ()=>clearInterval(t);
  },[]);

  useEffect(()=>{
    (async()=>{
      let c  = await store.get('spark-cycle');
      let td = await store.get('spark-total-days');
      const todayDraft = await store.get(`spark-today-${torontoTodayKey()}`);

      if (!c && td===null) {
        c  = { startDate:'2025-05-06', completedDays:['2025-05-06','2025-05-07','2025-05-08'] };
        td = 3;
        await store.set('spark-cycle', c);
        await store.set('spark-total-days', td);
      }
      if (!c) {
        c = { startDate:torontoTodayKey(), completedDays:[] };
        await store.set('spark-cycle', c);
      }
      setCycle(c);
      setTotalDays(td??0);

      if (todayDraft) {
        setStatus(todayDraft.status??{});
        setSkipsUsed(todayDraft.skipsUsed??0);
        setSaved(todayDraft.saved??false);
      }

      const ownerSession = await store.get('spark-owner-session');
      if (ownerSession?.date === torontoTodayKey()) setIsOwner(true);

      setLoading(false);
    })();
  },[]);

  useEffect(()=>{
    if (loading) return;
    store.set(`spark-today-${torontoTodayKey()}`,{status,skipsUsed,saved});
  },[status,skipsUsed,saved,loading]);

  const now         = new Date();
  const dateParts   = useMemo(()=>getTorontoDateParts(),[tick]);
  const timeStr     = useMemo(()=>getTorontoTimeStr(),[tick]);
  const alt         = useMemo(()=>getSolarAltitude(now,TORONTO.lat,TORONTO.lon),[tick]);
  const theme       = useMemo(()=>skyTheme(alt),[alt]);

  const completedInCycle  = cycle?.completedDays?.length??0;
  const dayCount          = Math.min(completedInCycle+1,21);
  const todayAlreadySaved = cycle?.completedDays?.includes(torontoTodayKey())??false;
  const isTuesday         = dateParts.dow===2;
  const allDone           = TASKS.every(t=>status[t.id]);
  const pct               = (completedInCycle/21)*100;
  const altPct            = ((alt+90)/180)*100;
  const {isLight}         = theme;

  const hasFailed = isOwner && skipsUsed>=3 && !allDone && Object.keys(status).length>0;
  useEffect(()=>{
    if (hasFailed){const t=setTimeout(()=>setShowFail(true),300);return()=>clearTimeout(t);}
  },[hasFailed]);

  const checkIn = (taskId,moodId) => {
    if (!isOwner||saved||todayAlreadySaved) return;
    if (moodId==='skip'&&skipsUsed>=3) return;
    const newSkips = moodId==='skip'?skipsUsed+1:skipsUsed;
    if (moodId==='skip') setSkipsUsed(s=>s+1);
    setStatus(p=>({...p,[taskId]:moodId}));
    setSaved(false);
    const remaining = TASKS.filter(t=>t.id!==taskId&&!status[t.id]);
    if (moodId==='skip'&&newSkips>=3&&remaining.length>0) setTimeout(()=>setShowFail(true),400);
  };

  const handleSave = async () => {
    if (!isOwner||!allDone||todayAlreadySaved) return;
    const key = torontoTodayKey();
    const newCycle = {...cycle, completedDays:[...(cycle?.completedDays||[]),key]};
    const newTotal = totalDays+1;
    setCycle(newCycle); setTotalDays(newTotal);
    await store.set('spark-total-days',newTotal);
    if (newCycle.completedDays.length>=21) await store.set('spark-cycle',null);
    else await store.set('spark-cycle',newCycle);
    setSaved(true);
  };

  const handleReset = async () => {
    setStatus({}); setSkipsUsed(0); setSaved(false); setShowFail(false);
    await store.set(`spark-today-${torontoTodayKey()}`,{status:{},skipsUsed:0,saved:false});
  };

  const submitPin = async () => {
    if (pinInput===OWNER_PIN) {
      setIsOwner(true); setShowPinModal(false); setPinInput(''); setPinError(false);
      await store.set('spark-owner-session',{date:torontoTodayKey()});
    } else { setPinError(true); setPinInput(''); }
  };

  const divider = `1px solid ${isLight?'rgba(0,0,0,0.07)':'rgba(255,255,255,0.06)'}`;

  if (loading) return (
    <div style={{minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',background:'#080d14'}}>
      <div style={{width:'32px',height:'32px',borderRadius:'50%',border:'2px solid #FFD16640',borderTop:'2px solid #FFD166',animation:'spin 0.8s linear infinite'}}/>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{position:'relative',minHeight:'100vh',fontFamily:"'DM Sans',sans-serif",background:theme.bg,overflow:'hidden',transition:'background 3s ease'}}>

      <div style={{position:'fixed',inset:0,zIndex:0,pointerEvents:'none',opacity:theme.grain,transition:'opacity 3s ease',
        backgroundImage:`url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`}}/>
      <div style={{position:'fixed',top:'-120px',right:'-80px',width:'420px',height:'420px',borderRadius:'50%',background:theme.glowT,pointerEvents:'none',transition:'background 3s ease'}}/>
      <div style={{position:'fixed',bottom:'-100px',left:'-60px',width:'340px',height:'340px',borderRadius:'50%',background:theme.glowB,pointerEvents:'none',transition:'background 3s ease'}}/>

      <div style={{position:'relative',zIndex:1,maxWidth:'420px',margin:'0 auto',padding:'0 0 56px'}}>

        {/* Top strip */}
        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'14px 24px 12px',borderBottom:divider,animation:'fadeUp 0.4s ease both'}}>
          <div>
            <p style={{fontSize:'10px',fontWeight:600,letterSpacing:'0.10em',textTransform:'uppercase',color:theme.sub,margin:'0 0 2px'}}>{dateParts.weekday} · Toronto</p>
            <p style={{fontFamily:"'Playfair Display',serif",fontSize:'18px',fontWeight:700,color:theme.text,margin:0,lineHeight:1.2}}>
              {dateParts.month} {dateParts.day}
            </p>
          </div>
          <div style={{display:'flex',flexDirection:'column',alignItems:'flex-end',gap:'5px'}}>
            {weather && (
              <div style={{display:'flex',alignItems:'center',gap:'5px',padding:'4px 10px',borderRadius:'20px',background:isLight?'rgba(0,0,0,0.07)':'rgba(255,255,255,0.07)',border:`1px solid ${isLight?'rgba(0,0,0,0.09)':'rgba(255,255,255,0.09)'}`}}>
                <Thermometer size={12} color={theme.sub} strokeWidth={1.8}/>
                <span style={{color:theme.text,fontSize:'13px',fontWeight:700,fontFamily:"'Playfair Display',serif"}}>
                  {weather.temp}°C
                </span>
                <span style={{color:theme.sub,fontSize:'11px',opacity:0.45,margin:'0 2px'}}>/</span>
                <span style={{color:theme.text,fontSize:'13px',fontWeight:700,fontFamily:"'Playfair Display',serif"}}>
                  {Math.round((weather.temp * 9) / 5 + 32)}°F
                </span>
                <span style={{color:theme.sub,fontSize:'10px',opacity:0.7,marginLeft:'4px'}}>
                  {weather.condition}
                </span>
              </div>
            )}
            <div style={{display:'flex',alignItems:'center',gap:'8px'}}>
              <div style={{display:'flex',alignItems:'center',gap:'4px',padding:'3px 8px',borderRadius:'14px',background:isLight?'rgba(0,0,0,0.05)':'rgba(255,255,255,0.05)'}}>
                <theme.SunIco size={12} color={theme.sub} strokeWidth={1.8}/>
                <span style={{color:theme.sub,fontSize:'10px',fontWeight:600}}>{alt>0?'+':''}{Math.round(alt)}°</span>
                <div style={{width:'28px',height:'2px',borderRadius:'2px',overflow:'hidden',background:isLight?'rgba(0,0,0,0.10)':'rgba(255,255,255,0.10)'}}>
                  <div style={{height:'100%',borderRadius:'2px',width:`${altPct}%`,transition:'width 1s ease',
                    background:theme.phase==='night'?'#4f6080':theme.phase==='golden'?'linear-gradient(90deg,#f4722b,#FFD166)':'linear-gradient(90deg,#4d9fd4,#ffe066)'}}/>
                </div>
                <span style={{color:theme.sub,fontSize:'10px',opacity:0.7}}>{theme.label}</span>
              </div>
              <span style={{color:theme.sub,fontSize:'11px',fontWeight:600,letterSpacing:'0.03em'}}>{timeStr}</span>
            </div>
          </div>
        </div>

        {/* Munger quote */}
        <div style={{margin:'14px 24px 0',padding:'14px 16px',borderRadius:'16px',background:theme.quoteBg,border:`1px solid ${theme.quoteBd}`,borderLeft:`3px solid ${isLight?'#0f294288':'#FFD16660'}`,animation:'fadeUp 0.45s 0.04s ease both',backdropFilter:'blur(8px)'}}>
          <p style={{fontSize:'13px',fontStyle:'italic',color:theme.quoteText,margin:'0 0 6px',lineHeight:1.6}}>"{quote}"</p>
          <p style={{fontSize:'10px',fontWeight:600,letterSpacing:'0.08em',color:isLight?'rgba(15,41,66,0.45)':'rgba(255,255,255,0.30)',margin:0}}>— Charlie Munger</p>
        </div>

        {/* Header */}
        <header style={{padding:'18px 24px 0',marginBottom:'20px',animation:'fadeUp 0.45s 0.08s ease both'}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'10px'}}>
            <div>
              <p style={{fontSize:'13px',fontWeight:400,letterSpacing:'0.04em',color:theme.sub,marginBottom:'2px'}}>Hi,</p>
              <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:'38px',fontWeight:900,color:theme.text,margin:0,lineHeight:1}}>
                Syll<span style={{color:'#FFD166'}}>.</span>
              </h1>
            </div>
            <div style={{display:'flex',flexDirection:'column',alignItems:'flex-end',gap:'6px'}}>
              <div style={{display:'flex',alignItems:'center',gap:'5px',borderRadius:'20px',padding:'7px 13px',background:theme.bb,border:`1px solid ${theme.bbBd}`}}>
                <Moon size={13} color={theme.sub}/>
                <span style={{fontFamily:"'Playfair Display',serif",fontSize:'17px',fontWeight:700,color:theme.text}}>{3-skipsUsed}</span>
                <span style={{fontSize:'11px',fontWeight:500,color:theme.sub}}>skips left</span>
              </div>
              {isOwner ? (
                <div style={{display:'flex',alignItems:'center',gap:'4px',padding:'3px 10px',borderRadius:'12px',background:'rgba(34,197,94,0.12)',border:'1px solid rgba(34,197,94,0.25)'}}>
                  <Zap size={11} color='#22c55e'/>
                  <span style={{fontSize:'10px',fontWeight:600,color:'#22c55e'}}>Owner</span>
                </div>
              ) : (
                <button onClick={()=>setShowPinModal(true)} style={{display:'flex',alignItems:'center',gap:'4px',padding:'3px 10px',borderRadius:'12px',border:`1px solid ${isLight?'rgba(0,0,0,0.12)':'rgba(255,255,255,0.12)'}`,background:'transparent',cursor:'pointer',color:theme.sub,fontSize:'10px',fontWeight:600}}>
                  <Eye size={11} color={theme.sub}/>
                  View only
                </button>
              )}
            </div>
          </div>

          <div style={{display:'flex',gap:'8px',flexWrap:'wrap'}}>
            <div style={{display:'flex',alignItems:'center',gap:'7px',padding:'7px 13px',borderRadius:'20px',background:theme.statBg,border:`1px solid ${theme.statBd}`,backdropFilter:'blur(8px)'}}>
              <span style={{fontSize:'15px',lineHeight:1}}>🔥</span>
              <div>
                <p style={{fontSize:'9px',fontWeight:600,letterSpacing:'0.09em',textTransform:'uppercase',color:theme.statSub,margin:0,lineHeight:1}}>This cycle</p>
                <p style={{fontFamily:"'Playfair Display',serif",fontSize:'15px',fontWeight:700,color:theme.statText,margin:'1px 0 0',lineHeight:1}}>
                  Day {dayCount}<span style={{fontFamily:"'DM Sans',sans-serif",fontSize:'11px',fontWeight:400,opacity:0.5}}> / 21</span>
                </p>
              </div>
            </div>
            <div style={{display:'flex',alignItems:'center',gap:'7px',padding:'7px 13px',borderRadius:'20px',background:theme.statBg,border:`1px solid ${theme.statBd}`,backdropFilter:'blur(8px)'}}>
              <span style={{fontSize:'15px',lineHeight:1}}>⭐</span>
              <div>
                <p style={{fontSize:'9px',fontWeight:600,letterSpacing:'0.09em',textTransform:'uppercase',color:theme.statSub,margin:0,lineHeight:1}}>All-time</p>
                <p style={{fontFamily:"'Playfair Display',serif",fontSize:'15px',fontWeight:700,color:theme.statText,margin:'1px 0 0',lineHeight:1}}>
                  {totalDays}<span style={{fontFamily:"'DM Sans',sans-serif",fontSize:'11px',fontWeight:400,opacity:0.5}}> days</span>
                </p>
              </div>
            </div>
            {(saved||todayAlreadySaved)&&(
              <div style={{display:'flex',alignItems:'center',gap:'5px',padding:'7px 13px',borderRadius:'20px',background:'rgba(34,197,94,0.15)',border:'1px solid rgba(34,197,94,0.30)'}}>
                <Zap size={12} color='#22c55e'/>
                <span style={{fontSize:'11px',fontWeight:600,color:'#22c55e'}}>Today done</span>
              </div>
            )}
          </div>
        </header>

        {/* Progress bar */}
        <div style={{padding:'0 24px',marginBottom:'18px',animation:'fadeUp 0.45s 0.12s ease both'}}>
          <div style={{display:'flex',justifyContent:'space-between',marginBottom:'10px'}}>
            <span style={{fontSize:'10px',fontWeight:600,letterSpacing:'0.12em',color:theme.sub}}>21-DAY STREAK</span>
            <span style={{fontSize:'13px',fontWeight:600,color:theme.sub}}>
              {completedInCycle}<span style={{opacity:0.45}}> / 21 done</span>
            </span>
          </div>
          <div style={{position:'relative',height:'3px',borderRadius:'4px',background:theme.track}}>
            <div style={{position:'absolute',top:0,left:0,height:'100%',width:`${pct}%`,background:'linear-gradient(90deg,#6366f1,#FFD166)',borderRadius:'4px',transition:'width 0.6s ease'}}/>
            <div style={{position:'absolute',top:'50%',left:`${pct}%`,width:'8px',height:'8px',borderRadius:'50%',background:'#FFD166',transform:'translate(-50%,-50%)',boxShadow:'0 0 8px #FFD16688',transition:'left 0.6s ease'}}/>
          </div>
        </div>

        {/* Tuesday banner */}
        {isTuesday&&(
          <div style={{display:'flex',alignItems:'center',gap:'10px',fontSize:'13px',fontWeight:500,padding:'12px 16px',borderRadius:'14px',margin:'0 24px 14px',animation:'fadeUp 0.45s 0.14s ease both',background:isLight?'rgba(79,70,229,0.10)':'linear-gradient(135deg,#4f46e530,#7c3aed20)',border:`1px solid ${isLight?'rgba(79,70,229,0.18)':'#6366f130'}`,color:isLight?'#3730a3':'#a5b4fc'}}>
            <Film size={15}/><span>Tuesday discount cinema day — treat yourself 🍿</span>
          </div>
        )}

        {/* View-only banner */}
        {!isOwner&&(
          <div style={{display:'flex',alignItems:'center',gap:'10px',fontSize:'12px',fontWeight:500,padding:'10px 16px',borderRadius:'14px',margin:'0 24px 14px',background:isLight?'rgba(0,0,0,0.05)':'rgba(255,255,255,0.05)',border:`1px solid ${isLight?'rgba(0,0,0,0.08)':'rgba(255,255,255,0.08)'}`,color:theme.sub}}>
            <Lock size={13} color={theme.sub}/>
            <span>You're in view-only mode. <button onClick={()=>setShowPinModal(true)} style={{background:'none',border:'none',cursor:'pointer',color:'#FFD166',fontWeight:700,fontSize:'12px',padding:0,fontFamily:"'DM Sans',sans-serif"}}>Sign in as Syll →</button></span>
          </div>
        )}

        {/* Task cards */}
        <div style={{display:'flex',flexDirection:'column',gap:'10px',marginBottom:'14px',padding:'0 24px'}}>
          {TASKS.map((task,i)=>{
            const cur   = status[task.id];
            const aMood = MOODS.find(m=>m.id===cur);
            const locked = !isOwner||(saved||todayAlreadySaved);
            return (
              <div key={task.id} style={{borderRadius:'20px',padding:'16px',animation:'fadeUp 0.45s ease both',animationDelay:`${0.16+i*0.07}s`,backdropFilter:'blur(12px)',background:theme.card,border:`1px solid ${theme.cardBd}`,transition:'background 2s ease,border 2s ease',opacity:locked&&!cur?0.7:1}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:'12px'}}>
                  <div style={{display:'flex',alignItems:'center',gap:'10px'}}>
                    <span style={{fontSize:'22px'}}>{task.emoji}</span>
                    <div>
                      <p style={{fontFamily:"'Playfair Display',serif",fontSize:'16px',fontWeight:700,color:theme.text,margin:0}}>{task.label}</p>
                      <p style={{fontSize:'11px',fontWeight:400,color:theme.sub,margin:0,letterSpacing:'0.04em'}}>{task.sub}</p>
                    </div>
                  </div>
                  {aMood ? (
                    <div style={{display:'flex',alignItems:'center',gap:'4px',padding:'4px 10px',borderRadius:'20px',background:aMood.color+'22',border:`1px solid ${aMood.color}44`}}>
                      <aMood.Icon size={12} color={aMood.color}/>
                      <span style={{color:aMood.color,fontSize:'11px',fontWeight:600}}>{aMood.label}</span>
                    </div>
                  ) : !isOwner ? (
                    <div style={{display:'flex',alignItems:'center',gap:'4px',padding:'4px 10px',borderRadius:'20px',background:isLight?'rgba(0,0,0,0.05)':'rgba(255,255,255,0.05)'}}>
                      <Lock size={11} color={theme.sub}/>
                      <span style={{color:theme.sub,fontSize:'10px'}}>Pending</span>
                    </div>
                  ) : null}
                </div>
                <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'6px',background:isLight?'rgba(0,0,0,0.04)':'rgba(255,255,255,0.03)',borderRadius:'14px',padding:'6px'}}>
                  {MOODS.map(mood=>{
                    const active = cur===mood.id;
                    const dis    = locked||(mood.id==='skip'&&skipsUsed>=3);
                    const hk     = `${task.id}-${mood.id}`;
                    return (
                      <button key={mood.id} onClick={()=>checkIn(task.id,mood.id)} disabled={dis}
                        onMouseEnter={()=>!dis&&setHover(hk)} onMouseLeave={()=>setHover(null)}
                        style={{display:'flex',flexDirection:'column',alignItems:'center',gap:'5px',padding:'9px 4px',borderRadius:'12px',cursor:dis?'default':'pointer',transition:'all 0.18s ease',background:active?mood.color+'22':'transparent',border:active?`1.5px solid ${mood.color}`:'1.5px solid transparent',opacity:(mood.id==='skip'&&skipsUsed>=3)?0.25:dis&&!active?0.4:1,transform:active?'scale(1.08)':hover===hk?'scale(1.04)':'scale(1)'}}>
                        <mood.Icon size={18} color={active?mood.color:isLight?'#5a7a99':'#64748b'} strokeWidth={active?2.5:1.5}/>
                        <span style={{fontSize:'10px',fontWeight:600,color:active?mood.color:isLight?'#4a6a8a':'#475569'}}>{mood.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Trophy */}
        <div style={{borderRadius:'24px',padding:'20px',margin:'0 24px 14px',animation:'fadeUp 0.45s 0.32s ease both',transition:'background 2s ease,border 2s ease',background:isLight?'rgba(255,215,80,0.13)':'linear-gradient(135deg,#1a1200,#0f0800)',border:`1px solid ${isLight?'rgba(220,160,0,0.22)':'#FFD16622'}`}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'16px'}}>
            <div>
              <p style={{fontSize:'10px',fontWeight:600,letterSpacing:'0.14em',color:'#92400e',marginBottom:'6px'}}>NEXT REWARD</p>
              <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:'22px',fontWeight:900,color:'#FFD166',margin:'0 0 8px',lineHeight:1.1}}>Sneaker<br/>Edition</h3>
              <p style={{fontSize:'11px',color:isLight?'#a16207':'#78350f',maxWidth:'160px',lineHeight:1.5}}>Complete 21 days for your custom Gemini fashion trophy</p>
            </div>
            <div style={{position:'relative',flexShrink:0}}>
              <Trophy size={52} color="#FFD166" strokeWidth={1.2}/>
              <div style={{position:'absolute',inset:'-20px',background:'radial-gradient(circle,#FFD16630 0%,transparent 70%)',pointerEvents:'none'}}/>
            </div>
          </div>
          <div style={{display:'flex',gap:'4px',alignItems:'flex-end',height:'14px'}}>
            {Array.from({length:21}).map((_,i)=>(
              <div key={i} style={{flex:1,borderRadius:'2px',height:'100%',transition:'all 0.3s ease',
                background:i<completedInCycle?'#FFD166':isLight?'rgba(0,0,0,0.10)':'#ffffff15',
                transform:i<completedInCycle?'scaleY(1)':'scaleY(0.5)'}}/>
            ))}
          </div>
        </div>

        {/* Save button */}
        <button onClick={handleSave} disabled={!isOwner||!allDone||saved||todayAlreadySaved}
          style={{width:'calc(100% - 48px)',margin:'0 24px',padding:'16px',borderRadius:'16px',border:'none',display:'flex',alignItems:'center',justifyContent:'center',gap:'8px',fontSize:'14px',fontWeight:700,letterSpacing:'0.04em',cursor:(isOwner&&allDone&&!saved&&!todayAlreadySaved)?'pointer':'default',transition:'all 0.3s ease',fontFamily:"'DM Sans',sans-serif",animation:'fadeUp 0.45s 0.38s ease both',
            opacity:(isOwner&&(allDone||saved||todayAlreadySaved))?1:0.25,
            background:(saved||todayAlreadySaved)?'#22c55e':isLight?'#0f2942':'#f8fafc'}}>
          {(saved||todayAlreadySaved)
            ? <><Zap size={16} fill="#fff" color="#fff"/><span style={{color:'#fff'}}>Today saved ✓</span></>
            : <><Flame size={16} color={isLight?'#e0f0ff':'#0f172a'}/><span style={{color:isLight?'#e0f0ff':'#0f172a'}}>Save today's progress</span></>
          }
        </button>

      </div>

      {/* PIN modal */}
      {showPinModal&&(
        <div style={{position:'fixed',inset:0,zIndex:200,display:'flex',alignItems:'center',justifyContent:'center',padding:'24px',animation:'overlayIn 0.3s ease both'}}>
          <div style={{position:'absolute',inset:0,background:'rgba(0,0,0,0.60)',backdropFilter:'blur(12px)'}} onClick={()=>{setShowPinModal(false);setPinError(false);setPinInput('');}}/>
          <div style={{position:'relative',zIndex:1,width:'100%',maxWidth:'320px',borderRadius:'24px',padding:'32px 24px 24px',background:isLight?'rgba(255,255,255,0.95)':'rgba(15,22,36,0.97)',border:`1px solid ${isLight?'rgba(255,255,255,0.9)':'rgba(255,255,255,0.10)'}`,boxShadow:'0 32px 80px rgba(0,0,0,0.35)',animation:'cardPop 0.35s cubic-bezier(0.34,1.56,0.64,1) both',textAlign:'center'}}>
            <div style={{fontSize:'40px',marginBottom:'12px'}}>🔐</div>
            <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:'20px',fontWeight:900,color:isLight?'#0f2942':'#f1f5f9',margin:'0 0 6px'}}>Owner Access</h2>
            <p style={{fontSize:'13px',color:isLight?'#3a6b99':'#64748b',margin:'0 0 20px'}}>Enter your passphrase to check in</p>
            <input
              type="password"
              value={pinInput}
              onChange={e=>{ setPinInput(e.target.value); setPinError(false); }}
              onKeyDown={e=>e.key==='Enter'&&submitPin()}
              placeholder="Passphrase"
              autoFocus
              style={{width:'100%',padding:'12px 16px',borderRadius:'12px',border:`1.5px solid ${pinError?'#ef4444':isLight?'rgba(0,0,0,0.15)':'rgba(255,255,255,0.15)'}`,background:isLight?'rgba(0,0,0,0.04)':'rgba(255,255,255,0.06)',color:isLight?'#0f2942':'#f1f5f9',fontSize:'15px',outline:'none',fontFamily:"'DM Sans',sans-serif",marginBottom:pinError?'6px':'20px',textAlign:'center',letterSpacing:'0.1em',boxSizing:'border-box'}}
            />
            {pinError&&<p style={{color:'#ef4444',fontSize:'12px',marginBottom:'14px'}}>Incorrect passphrase. Try again.</p>}
            <button onClick={submitPin} style={{width:'100%',padding:'13px',borderRadius:'12px',border:'none',background:isLight?'#0f2942':'#f8fafc',color:isLight?'#f8fafc':'#0f172a',fontSize:'14px',fontWeight:700,cursor:'pointer',fontFamily:"'DM Sans',sans-serif"}}>
              Sign in
            </button>
          </div>
        </div>
      )}

      {/* Failure overlay */}
      {showFail&&(
        <div style={{position:'fixed',inset:0,zIndex:100,display:'flex',alignItems:'center',justifyContent:'center',padding:'24px',animation:'overlayIn 0.4s ease both'}}>
          <div style={{position:'absolute',inset:0,background:'rgba(0,0,0,0.65)',backdropFilter:'blur(12px)'}} onClick={()=>setShowFail(false)}/>
          <div style={{position:'relative',zIndex:1,width:'100%',maxWidth:'340px',borderRadius:'28px',padding:'36px 28px 28px',background:isLight?'rgba(255,255,255,0.92)':'rgba(15,22,36,0.95)',border:`1px solid ${isLight?'rgba(255,255,255,0.9)':'rgba(255,255,255,0.10)'}`,boxShadow:'0 32px 80px rgba(0,0,0,0.35)',animation:'cardPop 0.4s cubic-bezier(0.34,1.56,0.64,1) both',textAlign:'center'}}>
            <div style={{fontSize:'52px',marginBottom:'16px',lineHeight:1}}>⚔️</div>
            <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:'22px',fontWeight:900,color:isLight?'#0f2942':'#f1f5f9',margin:'0 0 10px'}}>Battle Lost</h2>
            <p style={{fontSize:'15px',color:isLight?'#3a6b99':'#94a3b8',margin:'0 0 6px',lineHeight:1.7}}>Even the greatest warriors fall.</p>
            <p style={{fontFamily:"'Playfair Display',serif",fontSize:'17px',fontWeight:700,color:isLight?'#0f2942':'#f1f5f9',margin:'0 0 24px',lineHeight:1.4}}>Rise again, warrior 🗡️</p>
            <div style={{display:'flex',justifyContent:'center',gap:'6px',marginBottom:'28px'}}>
              {Array.from({length:3}).map((_,i)=>(
                <div key={i} style={{width:'28px',height:'4px',borderRadius:'2px',background:'#ef4444',opacity:i<skipsUsed?1:0.2}}/>
              ))}
            </div>
            <button onClick={handleReset} style={{width:'100%',padding:'14px',borderRadius:'14px',border:'none',background:'linear-gradient(135deg,#ef4444,#dc2626)',color:'#fff',fontSize:'15px',fontWeight:700,cursor:'pointer',fontFamily:"'DM Sans',sans-serif",boxShadow:'0 4px 20px rgba(239,68,68,0.35)'}}>
              Regroup &amp; Try Again
            </button>
            <button onClick={()=>setShowFail(false)} style={{marginTop:'12px',width:'100%',padding:'10px',borderRadius:'12px',border:'none',background:'transparent',color:isLight?'#94a3b8':'#475569',fontSize:'13px',cursor:'pointer',fontFamily:"'DM Sans',sans-serif"}}>
              Review my progress
            </button>
          </div>
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=DM+Sans:wght@300;400;500;600&display=swap');
        @keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes overlayIn { from{opacity:0} to{opacity:1} }
        @keyframes cardPop { from{opacity:0;transform:scale(0.85) translateY(20px)} to{opacity:1;transform:scale(1) translateY(0)} }
        @keyframes spin { to{transform:rotate(360deg)} }
        * { box-sizing:border-box; }
        button { font-family:inherit; }
        input::placeholder { opacity:0.4; }
      `}</style>
    </div>
  );
}
