export default function LaunchTitle({ launched, titleRef }) {
  return <h1 ref={titleRef} className="fixed-launch-title" id="name" aria-label="Out of the Ordinary">
    <svg viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      {launched && <g className="hero-title-drop" textAnchor="middle">
        <text className="ordinary-prefix" x="500" y="187">OUT OF THE</text>
        <text className="ordinary-word" x="500" y="295">ORDINARY</text>
      </g>}
    </svg>
  </h1>;
}
