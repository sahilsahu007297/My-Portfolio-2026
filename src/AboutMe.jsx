import { useEffect, useRef } from "react";
import "./about-me.css";

const body = "I notice the second tap, the step someone retraces, the pause after pressing Save. I design the small responses that let people carry on with confidence.";

function letters(word, start) {
  return [...word].map((letter, i) => <span key={i} className="about-letter" style={{"--cue":start+i*.012}}>{letter}</span>);
}

export default function AboutMe() {
  const audio = useRef(null);
  const button = useRef(null);
  useEffect(() => () => { audio.current?.close(); }, []);
  async function tap() {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      button.current.querySelector(".tap-ring").animate([
        {transform:"scale(.7)",opacity:1}, {transform:"scale(3.5)",opacity:0}
      ], {duration:620,easing:"ease-out"});
    }
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    const ctx = audio.current ??= new Context();
    if (ctx.state === "suspended") await ctx.resume();
    if (ctx.state !== "running") return;
    const tone = ctx.createOscillator(), gain = ctx.createGain(), now = ctx.currentTime;
    tone.type = "triangle";
    tone.frequency.setValueAtTime(780,now);
    tone.frequency.exponentialRampToValueAtTime(215,now+.065);
    gain.gain.setValueAtTime(.0001,now);
    gain.gain.exponentialRampToValueAtTime(.11,now+.003);
    gain.gain.exponentialRampToValueAtTime(.0001,now+.085);
    tone.connect(gain).connect(ctx.destination);
    tone.start(now); tone.stop(now+.09);
  }
  return <section className="about-scene">
    <div className="about-inner">
      <p className="about-label">About me</p>
      <h2 id="intro-title" aria-label="Between the tap and the doubt.">
        <span className="about-line"><span>{letters("Between",0)}</span>{" "}<span>{letters("the",.1)}</span>{" "}
          <button type="button" className="about-tap" ref={button} onClick={tap} aria-label="Tap to play a click">{letters("tap",.17)}<i className="tap-ring" aria-hidden="true"/></button></span>
        <span className="about-line"><span>{letters("and",.24)}</span>{" "}<span>{letters("the",.30)}</span>{" "}
          <span className="about-brackets" aria-hidden="true"><i>[</i><i>]</i></span>{" "}<span>{letters("doubt.",.46)}</span></span>
      </h2>
      <p className="about-description" aria-label={body}>{body.split(" ").map((word,i)=><span key={i} aria-hidden="true"><span className="about-word" style={{"--cue":.56+i*.009}}>{word}</span>{" "}</span>)}</p>
    </div>
  </section>;
}
