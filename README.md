# Twelve Lamps

A 3D year-in-review gift. A couple and their cat explore a stone plaza floating above the clouds, with a tall clock tower in the middle and twelve month gates around it. Each gate has a short activity and opens a photo memory. When all twelve are done: a letter, a midnight countdown under the clock, and fireworks.

The world, games, writing and music (synthesised in `sound.js`) are original. The lifelike couple is built from MakeHuman's public domain (CC0) models, reshaped for this page; the pleated skirt, long coat, scarf and all movement were made for it. The cat and the optional storybook couple are original, built in code in `cute.js`. The only library is three.js. Licences are in `vendor/`.

## Run it

Open `index.html` in a browser. There is no build step. To host it, serve this folder from any static host (GitHub Pages works).

## Make it yours

Edit `memories.js`: names, year, the style (`lifelike` or `storybook`), how you both look (body, hair, skin, clothes), twelve titles and captions, February's five notes, and the letter. Put pictures in `photos/` and set `photo: "photos/jan.jpg"`. A month with no photo gets a painted scene.

"Make it yours" on the title screen previews changes in your own browser. **Copy memories.js** gives you the finished file, photos included, to paste over the original.

## Steps

1. Title, with both names over the island
2. A fly-in around the island and past the clock, which can be skipped
3. Walk to any gate, in any order: WASD, arrows, drag to look, click, touch stick, or "Walk me to the next month"
4. Do its activity, or let your partner do it, and open the memory. The picture then hangs on the gate, a tower window lights up, and the clock moves on an hour

| Month | Activity | Month | Activity |
|---|---|---|---|
| January | The first bell: ring it in time | July | A wish to fly: warm and release three lanterns |
| February | Little notes: find and read five | August | Our dance: keep the beat |
| March | The first warm days: water five pots | September | Late talks: join the stars |
| April | The balloon ride, once around the tower | October | The time capsule: lock three rings |
| May | The long weekend: fly a kite | November | Festival lights: repeat the lanterns |
| June | Rainy days: catch ten drops | December | The toast: pour two glasses and clink |

5. The letter at the tower door, a countdown from ten, fireworks
6. Any time: play the bells, throw a wish to the sky, fire the confetti. After April, ride the balloon again

The two hold hands as they walk, and the cat follows. Hold Shift, or press "Run there", to run. Gestures: wave, hop, twirl, dance, kiss, hug.

Also: two players on one keyboard, photo view, sound switch, and progress kept in the browser.

## Files

`world.js` scenery, `cute.js` the storybook couple and the cat, `people.js` all movement and the lifelike couple, `people/` the lifelike shapes and textures (about 6 MB, generated, not downloaded if the storybook style is chosen), `games.js` the games, `main.js` the story and controls, `sound.js` music and effects, `style.css` the panels.
