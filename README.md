# Twelve Lamps

A 3D year-in-review gift. A couple and their cat explore a stone plaza floating above the clouds, with a tall clock tower in the middle and twelve month gates around it. Each gate opens a small moment the two of you share, and keeps a photo of it. When all twelve are done: a letter, a midnight countdown under the clock, and fireworks.

The world, games, writing and music are original. The song, `music/song.mp3`, is an instrumental love theme in the style of a Hindi film song, composed for this page and rendered by `tools/song.py`; no recording or existing tune is used in it. The lifelike couple is built from MakeHuman's public domain (CC0) models, reshaped for this page; the pleated skirt, long coat, scarf and all movement were made for it. The cat and the optional storybook couple are original, built in code in `cute.js`. The only library is three.js. Licences are in `vendor/`.

## Run it

Open `index.html` in a browser. There is no build step. To host it, serve this folder from any static host (GitHub Pages works).

## Make it yours

Edit `memories.js`: names, year, `song` (put your own audio file in `music/` and name it there), the style (`lifelike` or `storybook`), how you both look (body, hair, skin, clothes), twelve titles and captions, the five firefly notes, and the letter. Put pictures in `photos/` and set `photo: "photos/jan.jpg"`. A month with no photo uses the one taken in the moment itself.

"Make it yours" on the title screen previews changes in your own browser. **Copy memories.js** gives you the finished file, photos included, to paste over the original.

## Steps

1. Title, with both names over the island
2. A fly-in around the island and past the clock, which can be skipped
3. Walk to any gate, in any order: WASD, arrows, drag to look, click, touch stick, or "Walk me to the next month"
4. Play its moment together, or let your partner do it, and open the memory. The picture then hangs on the gate, a tower window lights up, and the clock moves on an hour

| Month | Moment | Month | Moment |
|---|---|---|---|
| January | Our first snowman: stack him up | July | Fireflies: five of them carry your notes |
| February | Pancake morning: flip while golden | August | Four silly photos: pose for the booth |
| March | One umbrella: hop the puddles together | September | Hide and seek: follow the giggle |
| April | The garden swing: swing higher | October | The leaf pile: jump in together |
| May | Picnic with a thief: guard the sandwiches | November | Marshmallows: toast until golden |
| June | Bubble afternoon: fill the ring | December | Trimming the tree: and the star |

Each moment ends with a photo of the two of you, taken on the spot. It goes on the gate and the memory card, unless you set your own picture.

5. The letter at the tower door, a countdown from ten, fireworks
6. Any time: play the bells, throw a wish to the sky, fire the confetti. Ride the balloon once around the tower

The two hold hands as they walk, and the cat follows. Hold Shift, or press "Run there", to run. Gestures: wave, hop, twirl, dance, high five, hug.

Also: two players on one keyboard, photo view, sound switch, and progress kept in the browser.

## Files

`world.js` scenery, `cute.js` the storybook couple and the cat, `people.js` all movement and the lifelike couple, `people/` the lifelike shapes and textures (about 6 MB, generated, not downloaded if the storybook style is chosen), `games.js` the twelve moments, `main.js` the story and controls, `sound.js` plays the song and makes the effects, `style.css` the panels.
