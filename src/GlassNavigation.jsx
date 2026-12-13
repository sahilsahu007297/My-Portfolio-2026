import { useRef, useState } from "react";
import { Link } from "react-router";

export const sections = [
  ["about","Introduction"], ["workflow","Design process"], ["domains","Industries"],
  ["featured","Featured works"], ["passion","Independent projects"], ["case-studies","Case studies"],
  ["graphic-design","Graphic design"], ["planes","Love for planes"], ["contact","Contact"]
];

const menuLinks = [["/", "Home"], ["/sections/about", "About"], ["/sections/featured", "Works"], ["/sections/contact", "Contact"]];

export default function GlassNavigation() {
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);
  const close = () => dialog.current.close();
  return <div className="curtain-menu">
    <button className="curtain-toggle" aria-expanded={open} aria-haspopup="dialog" aria-controls="station-index"
      onClick={() => { dialog.current.showModal(); setOpen(true); }}>
      <span className="curtain-icon" aria-hidden="true"><i/><i/><i/></span> Menu
    </button>
    <dialog id="station-index" ref={dialog} aria-label="Portfolio navigation" onClose={() => setOpen(false)}>
      <nav aria-label="Portfolio sections">{menuLinks.map(([to,label],i) =>
        <Link key={to} to={to} style={{"--row":i}} onClick={event => {
          if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
            close();
            if (to === "/") window.scrollTo({top:0,behavior:"instant"});
          }
        }}>{label}<span aria-hidden="true">↗</span></Link>)}</nav>
      <button className="curtain-toggle curtain-close" autoFocus onClick={close}>Close <span aria-hidden="true">×</span></button>
    </dialog>
  </div>;
}
