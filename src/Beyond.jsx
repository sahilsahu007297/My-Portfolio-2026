import "./beyond.css";

export function BeyondMark() {
  return <div className="beyond-mark" aria-hidden="true">Out of the Ordinary</div>;
}

export function Manifesto({ entered, anchor = false }) {
  return <section id={anchor ? "about" : undefined} inert={!entered} className="manifesto" data-entered={entered} aria-labelledby="manifesto-heading">
    <div className="manifesto-print">
      <div className="manifesto-plane" aria-hidden="true">
        <i className="manifesto-exhaust"/><i className="manifesto-exhaust"/>
        <img src="/assets/fighter-overhead.webp" alt="" width="1536" height="1024"/>
      </div>
      <h2 id="manifesto-heading">
        <span className="manifesto-line"><b>LOOK UP</b><em>at what could be.</em></span>
        <span className="manifesto-line"><em>Then</em><b>LOOK CLOSER</b></span>
        <span className="manifesto-line"><b>AT THE PAUSE</b><em>before the tap.</em></span>
      </h2>
      <p>I'm Sahil, a product designer and UX researcher who looks up every time a plane goes by. On a screen, it's the hesitation that catches my eye. That little pause before someone taps a button? I'll happily spend an afternoon on it.</p>
    </div>
  </section>;
}
