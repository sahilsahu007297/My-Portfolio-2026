import { useEffect, useRef } from 'react';

export function PersonalStatement() {
  const art = useRef(null);
  useEffect(() => {
    const svg = art.current;
    const path = svg.querySelector(".signature-trail");
    const plane = svg.querySelector(".signature-plane");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const length = path.getTotalLength();
    const end = path.getPointAtLength(length);
    const approach = path.getPointAtLength(length - 1);
    const finalAngle = Math.atan2(end.y-approach.y, end.x-approach.x) * 180 / Math.PI;
    let frame;
    let finished = false;
    function draw(progress) {
      const distance = progress * length;
      const point = path.getPointAtLength(distance);
      const ahead = path.getPointAtLength(Math.min(length, distance + 1));
      const behind = path.getPointAtLength(Math.max(0, distance - 1));
      const angle = Math.atan2(ahead.y-behind.y, ahead.x-behind.x) * 180 / Math.PI;
      plane.setAttribute("transform", `translate(${point.x} ${point.y}) rotate(${angle - finalAngle}) scale(${.28 + .72*progress}) translate(${-end.x} ${-end.y})`);
      path.style.strokeDashoffset = length - distance;
    }
    path.style.strokeDasharray = length;
    function settle() {
      if (motion.matches) { cancelAnimationFrame(frame); finished = true; draw(1); }
    }
    draw(0);
    settle();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || finished) return;
      observer.disconnect();
      const start = performance.now();
      function fly(now) {
        const t = Math.min(1, (now-start)/2300);
        draw(1 - (1-t)**1.7);
        if (t < 1) frame = requestAnimationFrame(fly);
      }
      frame = requestAnimationFrame(fly);
    });
    observer.observe(svg);
    motion.addEventListener("change", settle);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); motion.removeEventListener("change", settle); };
  }, []);
  return <section className="personal-statement" aria-label="Personal statement">
    <a className="statement-mark" href="#top" aria-label="Back to top">SS</a>
    <p className="personal-copy"><span className="statement-work">The point of this website,</span><span className="statement-planes">to showcase myself and my love for planes.</span></p>
    <svg ref={art} className="statement-art" viewBox="0 0 1600 900" fill="none" aria-hidden="true">
      <path className="signature-trail" d="M-120 1050 Q-30 915 25 878 C170 782 369 865 695 804 C1016 744 1106 621 1012 603 C945 587 784 698 792 771 C797 816 854 834 902 814 C1070 731 1207 641 1265 407" stroke="#173bd7" strokeWidth="2.2"/>
      <g className="signature-plane"><g fill="#09214a" stroke="#09214a" strokeWidth="1.5">
        <path d="M1262 407 L1290 356 L1372 218 Q1452 117 1538 62 Q1500 151 1442 238 L1337 377 L1291 414 L1281 402 L1269 416 Z"/>
        <path d="M1377 210 L1228 217 L1190 239 L1221 193 L1204 228 L1316 215 L1404 179 Z"/>
        <path d="M1324 282 L1213 351 L1203 365 L1246 389 L1334 337 Z"/>
        <path d="M1428 243 L1464 401 L1457 428 L1496 385 L1475 414 L1448 282 Z"/>
        <path d="M1356 330 L1346 444 L1329 462 L1295 426 L1319 370 Z"/>
        <path d="M1342 265 L1221 252 L1306 312 Z"/>
        <path d="M1391 281 L1424 371 L1358 338 Z"/>
      </g>
      <g fill="#fbf4e6">
        <path d="M1527 79 Q1469 135 1430 193 L1302 383 L1286 400 L1341 296 L1455 137 Z"/>
        <path d="M1506 96 Q1517 86 1510 111 L1473 166 L1458 174 Q1469 144 1506 96 Z"/>
        <path d="M1472 141 Q1492 128 1483 151 L1441 207 Q1422 227 1416 217 Q1413 205 1433 181 Z"/>
        <path d="M1410 235 L1342 353 L1305 388 L1342 324 Z"/>
        <path d="M1232 224 L1355 218 L1329 252 L1216 246 Z"/>
        <path d="M1447 284 L1459 394 L1448 415 L1402 371 Z"/>
        <path d="M1214 354 L1284 359 L1248 384 L1207 365 Z"/>
        <path d="M1321 386 L1340 412 L1329 456 L1300 425 Z"/>
      </g>
      <path d="M1469 147 Q1487 136 1478 153 L1437 208 Q1424 219 1420 213 Q1419 206 1436 183 Z" fill="#09214a"/>
      <path d="M1293 378 L1273 405 M1307 386 L1288 408" stroke="#fbf4e6" strokeWidth="4"/>
      </g>
    </svg>
  </section>;
}

function ContactHeadline() {
  const letters = useRef(null);
  useEffect(() => {
    let mounted = true;
    function fit() {
      if (!mounted) return;
      const text = letters.current;
      const measure = document.createElement("canvas").getContext("2d");
      measure.font = "100px Display, Impact, sans-serif";
      const ink = measure.measureText(text.textContent);
      text.ownerSVGElement.setAttribute("viewBox", [
        -ink.actualBoundingBoxLeft, -ink.actualBoundingBoxAscent,
        ink.actualBoundingBoxLeft + ink.actualBoundingBoxRight,
        ink.actualBoundingBoxAscent + ink.actualBoundingBoxDescent,
      ].join(" "));
    }
    fit();
    document.fonts.load("100px Display").then(fit);
    return () => { mounted = false; };
  }, []);
  return <h2 className="contact-headline" aria-label="Get in touch">
    <svg aria-hidden="true" preserveAspectRatio="none"><text ref={letters} x="0" y="0">GET IN TOUCH</text></svg>
  </h2>;
}

export function ContactFooter({reduced}) {
  const media=useRef(null);
  useEffect(()=>{
    const video=media.current;
    if (reduced) { video.pause(); return; }
    const warm = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      video.preload = "auto";
      video.src = "/assets/coast.mp4";
      warm.disconnect();
    }, {rootMargin: "700px"});
    let visible = false;
    const sync = () => {
      if (visible && !document.hidden && video.currentSrc) video.play().catch(() => {});
      else video.pause();
    };
    const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    video.addEventListener("loadeddata", sync);
    document.addEventListener("visibilitychange", sync);
    warm.observe(video);
    view.observe(video);
    return () => {
      warm.disconnect(); view.disconnect(); video.pause();
      video.removeEventListener("loadeddata", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  },[reduced]);
  return <footer className="contact-final coast-footer" id="contact">
    <div className="coast-film"><video ref={media} poster="/assets/coast-poster.webp" muted playsInline loop preload="none" aria-hidden="true"/></div>
    <div className="coast-contact">
      <div className="coast-details">
        <span className="coast-signature"><b>SS</b><span aria-hidden="true">/</span>Sahil Sahu</span>
        <span>Have a project in mind?</span>
        <a className="coast-email" href="mailto:sahusahil500@gmail.com">sahusahil500@gmail.com</a>
        <a href="#top">Back to top &#8593;</a>
      </div>
      <ContactHeadline/>
    </div>
  </footer>;
}
