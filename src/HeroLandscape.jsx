// Offset each trail so the shower is already in progress on first paint.
const meteors = Array.from({length: 26}, (_, i) => ({
  left: ((11 + i * 37) % 114) + "%",
  top: ((i * 23 + 7) % 83 - 12) + "%",
  width: (23 + i * 13 % 57) + "px",
  "--duration": (23 + i * 7 % 19) + "s",
  "--phase": -(i * 11.73) + "s",
  "--angle": (-19 - i % 9) + "deg",
}));

function SceneImage({base = false}) {
  return <picture>
    <source media="(max-aspect-ratio: 1/1)" srcSet="/orbital-art/further-portrait.webp"/>
    <source media="(min-aspect-ratio: 19/10)" srcSet="/orbital-art/further-panorama.webp"/>
    <img className={base ? "landscape-original" : undefined} src="/orbital-art/further-still.webp"
      srcSet="/orbital-art/further-still.webp 1672w, /orbital-art/further-still-3840.webp 3840w"
      sizes="100vw" fetchPriority={base ? "high" : "auto"} alt="" draggable="false"/>
  </picture>;
}

export default function HeroLandscape() {
  return <div className="further-landscape" role="img" aria-label="A figure watches a rocket launch under a moonlit sky beside a house and parked car.">
    <div className="landscape-world">
      <SceneImage base/>
      <div className="landscape-meteors" aria-hidden="true">
        {meteors.map((style,i) => <i key={i} style={style}/>)}
      </div>
      <div className="landscape-meadow" aria-hidden="true"><SceneImage/></div>
      <div className="landscape-grass" aria-hidden="true"><SceneImage/></div>
    </div>
  </div>;
}
