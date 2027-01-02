// Everything personal lives in this file. Change the words, drop pictures in
// the photos/ folder, and point `photo` at them, e.g. photo: "photos/jan.jpg".
// A month with no photo keeps the picture taken of the two of you when you play it.
window.MEMORIES = {
  v: 3,
  you: "Rida",          // the person you are giving this to
  partner: "Zaid",      // you
  year: 2026,           // the year you are looking back on
  // The song. To use your own, put an audio file in music/ and name it here.
  song: "music/song.mp3",
  // style: lifelike (real proportions, a 6 MB download) or storybook (big heads, round faces).
  // body: woman or man. hairStyle: long, bob, short, bun or curly.
  // outfit: skirt, shirt, coat, jacket or jumper.
  style: "lifelike",
  looks: {
    you:     { body: "woman", hairStyle: "long",  hair: "#4a2a1c", skin: "#dba583", outfit: "skirt", clothes: "#d9962e", scarf: "#e9d8bd" },
    partner: { body: "man",   hairStyle: "short", hair: "#2b1d16", skin: "#c9946f", outfit: "shirt", clothes: "#2c3d63", scarf: "#c98a35" }
  },
  // The five notes the fireflies carry in July.
  notes: [
    "You hum when you cook. Please never stop.",
    "I still have the ticket from our first film.",
    "You make waiting for the bus feel like an outing.",
    "I like who I am when you are in the room.",
    "Look up. I am probably already smiling at you."
  ],
  months: [
    { title: "Our first snowman",   text: "One of us built him. The other one chose the hat and took all the credit.", photo: "" },
    { title: "Pancake morning",     text: "Three on the plate, one on the ceiling. We do not talk about the one on the ceiling.", photo: "" },
    { title: "One umbrella",        text: "You got the dry side. I got the puddles. I would pick the same side again.", photo: "" },
    { title: "The garden swing",    text: "We said five more minutes, about six times.", photo: "" },
    { title: "Picnic with a thief", text: "Five sandwiches packed, three eaten by us. The cat denies everything.", photo: "" },
    { title: "Bubble afternoon",    text: "You laughed so hard you could not blow the next one.", photo: "" },
    { title: "Fireflies",           text: "We let them all go again before bed. You named every one.", photo: "" },
    { title: "Four silly photos",   text: "Not one normal face between us. They are still on the fridge.", photo: "" },
    { title: "Hide and seek",       text: "You are terrible at hiding, because you cannot stop giggling.", photo: "" },
    { title: "The leaf pile",       text: "An hour to rake it, four seconds to ruin it. Worth it.", photo: "" },
    { title: "Marshmallows",        text: "You like yours golden. I like mine because you made them.", photo: "" },
    { title: "Trimming the tree",   text: "It leans a little to the left. So do we, by the end of December.", photo: "" }
  ],
  letter: {
    greeting: "Dear Rida,",
    body: "That was our year. Twelve small afternoons, and you were the best part of every one.\n\nNone of it was grand. It was pancakes and puddles, and you giggling behind a pumpkin.\n\nThe clock is almost at midnight. I wanted us to hear it together.",
    signoff: "Always, Zaid"
  }
};
