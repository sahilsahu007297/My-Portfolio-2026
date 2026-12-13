import SceneTraffic from "./SceneTraffic";
const art = "/orbital-art/";
export default function Scenery({name, alt = "", priority = false}) {
  const plate = <img className="orb-scenery" src={art + name + "-wide.webp"}
    srcSet={art + name + "-small.webp 900w, " + art + name + "-wide.webp 1672w"}
    sizes="100vw" alt={alt} width="1672" height="941" loading={priority ? "eager" : "lazy"}
    fetchPriority={priority ? "high" : "auto"} decoding="async" />;
  if(name==="hero") return <picture className="orb-hero-picture"><source media="(max-aspect-ratio: 3/4)" srcSet={art+"hero-portrait.webp"}/>{plate}</picture>;
  if(name==="industries") return plate;
  return <>{name==="workflow" ? plate : <picture className="orb-scene-picture">
    <source media="(max-width:700px) and (orientation:portrait)" srcSet={art+name+"-portrait.webp"}/>
    {plate}
  </picture>}<SceneTraffic scene={name}/></>;
}

