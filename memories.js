// Everything personal lives in this file. Change the words, drop pictures in
// the photos/ folder, and point `photo` at them, e.g. photo: "photos/jan.jpg".
// A month with no photo gets a painted scene instead.
window.MEMORIES = {
  v: 2,
  you: "Wren",          // the person you are giving this to
  partner: "Juniper",   // you
  year: 2026,           // the year you are looking back on
  // style: lifelike (real proportions, a 6 MB download) or storybook (big heads, round faces).
  // body: woman or man. hairStyle: long, bob, short, bun or curly.
  // outfit: skirt, shirt, coat, jacket or jumper.
  style: "lifelike",
  looks: {
    you:     { body: "woman", hairStyle: "long",  hair: "#4a2a1c", skin: "#dba583", outfit: "skirt", clothes: "#d9962e", scarf: "#e9d8bd" },
    partner: { body: "man",   hairStyle: "short", hair: "#2b1d16", skin: "#c9946f", outfit: "shirt", clothes: "#2c3d63", scarf: "#c98a35" }
  },
  // The five notes hidden in February.
  notes: [
    "You hum when you cook. Please never stop.",
    "I still have the ticket from our first film.",
    "You make waiting for the bus feel like an outing.",
    "I like who I am when you are in the room.",
    "Look up. I am probably already smiling at you."
  ],
  months: [
    { title: "The first bell",       text: "We missed the countdown because you were telling me a story. It was a better start to the year.", photo: "" },
    { title: "Little notes",         text: "You found the one in your coat pocket in February. I had hidden it there in November.", photo: "" },
    { title: "The first warm days",  text: "Coats off by noon, coats back on by two. We planted everything far too early.", photo: "" },
    { title: "The balloon ride",     text: "You said you were not scared. You held my sleeve the whole way up, and then you would not come down.", photo: "" },
    { title: "The long weekend",     text: "No plans, one kite, and a field to ourselves for three days.", photo: "" },
    { title: "Rainy days",           text: "The umbrella gave up before we did. We walked home slowly anyway.", photo: "" },
    { title: "A wish to fly",        text: "We each sent one up. I will not tell you mine, but it is going well so far.", photo: "" },
    { title: "Our dance",            text: "No music, no floor, no idea what we were doing. Easily my favourite dance.", photo: "" },
    { title: "Late talks",           text: "We only sat down for ten minutes. Then it was four in the morning and we had named half the sky.", photo: "" },
    { title: "The time capsule",     text: "One letter each, sealed until we are old. You peeked. I saw you.", photo: "" },
    { title: "Festival lights",      text: "We got lost twice following the lanterns, and neither of us minded.", photo: "" },
    { title: "The toast",            text: "To burnt dinners, late trains, and every ordinary Tuesday with you.", photo: "" }
  ],
  letter: {
    greeting: "Dear Wren,",
    body: "That was our year. Twelve months, and you were standing next to me in every one.\n\nI don't remember all of it in order. I remember the rain, and the kite, and you holding my sleeve in the balloon.\n\nThe clock is almost at midnight. I wanted us to hear it together.",
    signoff: "Always, Juniper"
  }
};
