const art = "/orbital-art/";
export default function Scenery({name, alt = "", priority = false}) {
  return <img className="orb-scenery" src={art + name + "-wide.webp"}
    srcSet={art + name + "-small.webp 900w, " + art + name + "-wide.webp 1672w"}
    sizes="100vw" alt={alt} width="1672" height="941" loading={priority ? "eager" : "lazy"}
    fetchPriority={priority ? "high" : "auto"} decoding="async" />;
}

