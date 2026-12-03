import { useEffect, useState } from "react";
import "../theme.css";

function pop() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  const audio = new Audio();
  audio.resume().then(() => {
    const tone = audio.createOscillator(), gain = audio.createGain(), now = audio.currentTime;
    tone.frequency.setValueAtTime(790,now);
    tone.frequency.exponentialRampToValueAtTime(280,now+.09);
    gain.gain.setValueAtTime(.055,now);
    gain.gain.exponentialRampToValueAtTime(.001,now+.105);
    tone.connect(gain).connect(audio.destination);
    tone.onended=()=>audio.close();
    tone.start(now); tone.stop(now+.11);
  }).catch(()=>audio.close());
}
export default function ThemeSwitch({showHint = true}) {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === "dark");
  const [hint, setHint] = useState(false);
  useEffect(() => {
    let show, hide;
    function cue() {
      if (location.pathname !== "/" || location.search || location.hash) return;
      show = setTimeout(() => {
        setHint(true);
        if (navigator.userActivation?.hasBeenActive) pop();
        hide = setTimeout(() => setHint(false), 8500);
      }, 1250);
    }
    if (!showHint) return;
    if (document.getElementById("arrival")) window.addEventListener("portfolio-ready", cue, {once:true});
    else cue();
    return () => {
      clearTimeout(show); clearTimeout(hide); window.removeEventListener("portfolio-ready", cue);
    };
  }, [showHint]);
  function toggle() {
    pop();
    setHint(false);
    const next = dark ? "light" : "dark";
    const apply = () => {
      document.documentElement.dataset.theme = next;
      document.querySelector('meta[name="theme-color"]').content = dark ? "#f2f1e9" : "#080b0f";
      setDark(!dark);
      try { localStorage.setItem("portfolio-theme", next); } catch {}
    };
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.startViewTransition(apply);
    } else apply();
  }
  return <><button type="button" className="theme-switch" role="switch" aria-label="Dark mode"
    aria-checked={dark} title={dark ? "Switch to light mode" : "Switch to dark mode"} onClick={toggle}>
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" aria-hidden="true">
      {dark ? <><circle cx="12" cy="12" r="3.7"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></>
        : <path d="M20.4 14A8.6 8.6 0 0 1 10 3.6 8.7 8.7 0 1 0 20.4 14Z"/>}
    </svg>
  </button>
    {hint && <aside className="theme-hint" aria-label="Theme tip">
      <span>Switch the theme to see something new.</span>
      {"speechSynthesis" in window && <button type="button" aria-label="Hear theme tip" onClick={() => {
        speechSynthesis.speak(new SpeechSynthesisUtterance("Switch the theme to see something new."));
      }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M4 9h4l5-4v14l-5-4H4zM16 8q4 4 0 8M19 5q7 7 0 14"/>
      </svg></button>}
    </aside>}
  </>;
}
