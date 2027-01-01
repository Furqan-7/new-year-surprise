// Everything personal lives in this file. Change the words, drop pictures in
// the photos/ folder, and point `photo` at them, e.g. photo: "photos/jan.jpg".
// A month with no photo gets a painted scene instead.
window.MEMORIES = {
  you: "Wren",          // the person you are giving this to
  partner: "Juniper",   // you
  year: 2026,           // the year you are looking back on
  // body: woman or man. hairStyle: long, bob, short, bun or curly. outfit: coat, jacket or jumper.
  // style: storybook (big heads, round faces) or lifelike (natural proportions, a larger download).
  style: "storybook",
  looks: {
    you:     { body: "woman", hairStyle: "long",  hair: "#4a2a1c", skin: "#dba583", outfit: "coat",   clothes: "#a32e45", scarf: "#e9d8bd" },
    partner: { body: "man",   hairStyle: "short", hair: "#2b1d16", skin: "#c9946f", outfit: "jacket", clothes: "#2f5f5a", scarf: "#c98a35" }
  },
  months: [
    { title: "The first cold walk",   text: "You said ten minutes. We were out for three hours and came home with one glove each.", photo: "" },
    { title: "Soup for two",          text: "The fancy place was full, so we made soup and lit every candle we owned.", photo: "" },
    { title: "The kite that got away", text: "Somewhere over the allotments there is still a very free kite.", photo: "" },
    { title: "One umbrella",          text: "It covered exactly one and a half people. You took the half.", photo: "" },
    { title: "Balcony garden",        text: "Five pots, four tomatoes, and a speech for every one of them.", photo: "" },
    { title: "The slow boat",         text: "We paddled in a perfect circle and called it a tour.", photo: "" },
    { title: "Salt in everything",    text: "Sand in the sandwiches, sand in the car, and the best swim of the year.", photo: "" },
    { title: "On the roof",           text: "You made up the names of all the stars, and I have never corrected you.", photo: "" },
    { title: "Our song, badly",       text: "We danced in the kitchen until the neighbours joined in by knocking.", photo: "" },
    { title: "Lost in the fog",       text: "The map was upside down. The cafe we found instead was better.", photo: "" },
    { title: "Blankets",              text: "A whole weekend of nothing at all. I would do it again tomorrow.", photo: "" },
    { title: "Home early",            text: "Snow, the long way back, and your hand in my pocket.", photo: "" }
  ],
  letter: {
    greeting: "Dear Wren,",
    body: "That was our year. Twelve lamps, and you were standing next to me at every one.\n\nI don't remember all of it in order. I remember you laughing in the rain, and the soup, and the kite.\n\nThere is one lamp left. I wanted us to light it together.",
    signoff: "Always, Juniper"
  }
};
