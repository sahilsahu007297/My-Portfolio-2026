export default function RevealWords({text,offset=0}){
  const words=text.split(" ");
  return words.map((word,i)=><span className="word-mask" key={i}>
    <span style={{"--step":i+offset,"--count":Math.max(words.length+offset,4)}}>{word}</span>{" "}
  </span>);
}
