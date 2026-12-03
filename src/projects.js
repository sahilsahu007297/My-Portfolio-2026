const cardCopy = {
  "canact": {
    "galleryDescription": "A question about the neighborhood park becomes a poll in your pocket. CANACT gives the people who use a place a say in what happens there.",
    "alt": "Two graphite phones show a neighborhood park poll.",
    "headline": "Who gets a say?",
    "answer": "Local polls give neighbors a voice."
  },
  "dtps": {
    "galleryDescription": "A diet plan starts with a conversation. DTPS keeps the appointment, the client's history and the next meal plan together so a dietitian can pick up the thread.",
    "screen": "/assets/projects/dtps-screen.png",
    "alt": "A tablet displays the DTPS client dashboard beside herbs and folded linen.",
    "headline": "What's on the menu?",
    "answer": "Client records meet diet plans in one workspace."
  },
  "talio": {
    "galleryDescription": "A week after the meeting, someone asks why the plan changed. In Talio, the decision lives beside the project and the people who made it.",
    "screen": "/assets/projects/talio-screen.png",
    "alt": "A black laptop displays Talio beneath the headline Less admin. More human.",
    "headline": "Where did we decide that?",
    "answer": "Keep team decisions alongside the work."
  },
  "mwfuturetech": {
    "galleryDescription": "A chrome face catches the light at the entrance to MW Futuretech, a digital studio visit exploring intelligence and the systems that adapt around us.",
    "screen": "/assets/projects/mwfuturetech-screen.png",
    "alt": "A studio monitor displays the MW Futuretech homepage with its chrome robotic portrait.",
    "headline": "What does intelligence look like?",
    "answer": "Explore a studio working with adaptive systems."
  },
  "teamio": {
    "galleryDescription": "A quick check-in catches what a calendar can miss. Read together, those small replies give a team a picture of how its week actually feels.",
    "screen": "/assets/projects/teamio-screen.png",
    "alt": "A laptop displays the Team Pulse check-in dashboard.",
    "headline": "How's the team, really?",
    "answer": "Daily check-ins bring team energy into view."
  },
  "algae-tree": {
    "galleryDescription": "Inside a clear vessel, a column of algae quietly gets to work. This digital exhibit brings the living part of a clean-air system into view.",
    "screen": "/assets/projects/algae-tree-screen.png",
    "alt": "A transparent algae reactor stands beside a digital exhibit screen.",
    "headline": "Can algae clean the air?",
    "answer": "Step inside a living clean-air system."
  },
  "tidal": {
    "galleryDescription": "One blue line could be a horizon. Stack a hundred, nudge each one forward, and a wave begins to rise.",
    "alt": "Layers of blue glass form a cresting wave.",
    "headline": "Can a line feel like water?",
    "answer": "Layered curves find the rhythm of a tide."
  },
  "frequency": {
    "galleryDescription": "A note hangs in the air for a moment. On this player it leaves a trace, an amber ridge you can follow with your eyes.",
    "alt": "An amber waveform glows on a machined audio player.",
    "headline": "What shape is that sound?",
    "answer": "A waveform gives listening a visual pulse."
  },
  "afterlight": {
    "galleryDescription": "Peach gives way to violet, then the last blue slips out of the sky. Afterlight holds those in-between colors still, one gradient at a time.",
    "alt": "Translucent gradient samples capture the colors of evening.",
    "headline": "Can you keep a sunset?",
    "answer": "Evening light becomes a palette of gradients."
  },
  "type-play": {
    "galleryDescription": "A letter leans into its neighbor. Another gets a whole line to itself. Scale and spacing set the tone before you read a word.",
    "alt": "Dimensional letterforms accompany a printed type specimen.",
    "headline": "Can type do the talking?",
    "answer": "Scale and spacing give letters a voice."
  },
  "small-hours": {
    "galleryDescription": "A soft pulse counts down the minutes at the edge of your attention, leaving the middle of the desk for the work itself.",
    "alt": "A ceramic focus timer displays a quiet countdown.",
    "headline": "Can a timer feel quiet?",
    "answer": "A gentle rhythm makes room for focus."
  },
  "terrain": {
    "galleryDescription": "Follow one contour and you have a line. Follow its neighbors and a hillside rises from the paper, somewhere that exists only in the drawing.",
    "alt": "Stacked contour sheets form a topographic relief.",
    "headline": "Where does a map begin?",
    "answer": "Repeated contours build imagined landscapes."
  }
};

const passionEntries = [
  [
    "tidal",
    "Tidal",
    "Generative study",
    "A small experiment in rhythm and water.",
    "Can a simple set of curves evoke the rhythm of a tide?",
    "A study of layered waveforms, color, and repetition.",
  ],
  [
    "frequency",
    "Frequency",
    "Sound interface",
    "Giving sound a shape.",
    "What might a listening interface feel like when the waveform leads?",
    "An exploratory sound player with a tactile frequency display.",
  ],
  [
    "afterlight",
    "Afterlight",
    "Color experiment",
    "Collecting the colors between day and night.",
    "Can the changing light of an evening become an interface?",
    "A collection of gradients arranged as a color exploration.",
  ],
  [
    "type-play",
    "Type Play",
    "Typography study",
    "Letters with a little room to move.",
    "How far can scale and spacing carry a composition?",
    "A typographic playground of contrasting letterforms.",
  ],
  [
    "small-hours",
    "Small Hours",
    "Interaction sketch",
    "A gentler place to focus.",
    "What could a deliberately quiet focus timer look like?",
    "A minimal timer concept with a soft visual rhythm.",
  ],
  [
    "terrain",
    "Terrain",
    "Creative coding",
    "Imaginary landscapes, drawn by rules.",
    "Can repeated contours suggest an unfamiliar landscape?",
    "A procedural contour study with adjustable spacing.",
  ],
];
function collection(entries, kind) {
  return entries.map(
    ([slug, title, category, intro, question, made], index) => ({
      id: `${kind}-${slug}`,
      slug,
      title,
      category,
      intro,
      question,
      made,
      kind,
      number: String(index + 1).padStart(2, "0"),
      ...cardCopy[slug],
      thumbnail: `/assets/projects/${slug}-cover.jpg`,
      width: 1200,
      height: 800,
      artifacts: ["sketch", "comparison", "detail"].map((type, i) => ({
        image: `/assets/projects/${slug}-${type}.png`,
        title: ["Early sketch", "Design comparison", "Interface detail"][i],
        caption: [
          "Illustrative layout study exploring hierarchy before visual styling.",
          "Illustrative comparison of a dense overview and a more focused composition.",
          "A close look at the concept’s type hierarchy, spacing, and primary interaction.",
        ][i],
      })),
    }),
  );
}
export const featured = [
  ["canact", "CANACT", "Civic engagement", "A mobile community for polls, civic participation, and reputation.", "https://canact.vercel.app/"],
  ["dtps", "DTPS", "Nutrition care", "A dietitian workspace for client records, appointments, and diet plans.", "https://dtps.tech/"],
  ["talio", "Talio", "Workplace software", "A shared workplace for projects, people, and decisions with MIRA.", "https://www.talio.in/"],
  ["mwfuturetech", "MW Futuretech", "Technology studio", "A digital home for the studio's work in intelligent systems and adaptive design.", "https://www.mwfuturetech.com/"],
  ["teamio", "Teamio HRMS", "People operations", "Team Pulse brings workforce signals, team energy, and daily check-ins into view.", "https://teamio-hrms.vercel.app/"],
  ["algae-tree", "Algae Tree", "Clean technology", "An immersive introduction to Algae Tree and its clean-air technology.", "https://algaetree.vercel.app/"],
].map(([slug, title, category, intro, url], i) => ({
  ...cardCopy[slug], slug, title, category, intro, url, id: "featured-" + slug, kind: "featured",
  number: String(i + 1).padStart(2, "0"), thumbnail: "/assets/projects/" + slug + "-cover.jpg",
  width: 1200, height: 800,
}));
export const passion = collection(passionEntries, "passion");
export const projects = [...featured, ...passion];
