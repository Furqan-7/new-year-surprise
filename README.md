# Twelve Lamps

A 3D year-in-review gift. A couple walks a pier across a lagoon. Each month has a lamp, a short game and a photo memory; lighting a lamp raises the next bridge. At the end: a letter, a midnight countdown and fireworks, then a balloon ride and three more things to do around the lighthouse.

The world, games, writing and music (synthesised in `sound.js`) are original. The storybook couple and their cat are original, built in code in `cute.js`. The optional lifelike couple is built from MakeHuman's public domain (CC0) models; its long coat, scarf and all movement were made for this page. The only library is three.js. Licences are in `vendor/`.

## Run it

Open `index.html` in a browser. There is no build step. To host it, serve this folder from any static host (GitHub Pages works).

## Make it yours

Edit `memories.js`: names, year, the style (`storybook` or `lifelike`), how you both look (body, hair, skin, clothes), twelve titles and captions, and the letter. Put pictures in `photos/` and set `photo: "photos/jan.jpg"`. A month with no photo gets a painted scene.

"Make it yours" on the title screen previews changes in your own browser. **Copy memories.js** gives you the finished file, photos included, to paste over the original.

## Steps

1. Title, with the names and year
2. Walk to a lamp: stick, WASD, arrows, click, or "Walk me there"
3. Play its game, or let your partner do it
4. Memory card, then the next bridge rises

| Month | Game | Month | Game |
|---|---|---|---|
| January | Break the ice | July | Tap as the jellyfish clears the hoop |
| February | Repeat the bells | August | Join the stars in order |
| March | Hold the kite in the gust | September | Tap on the beat |
| April | Catch ten raindrops | October | Find four friends in the fog |
| May | Water five pots | November | Stack the logs |
| June | Hold and release the wind | December | Line up three rings |

5. Letter, countdown from ten, fireworks
6. Stay on: ride the balloon over every lamp, skip stones, play the bells, send up a wish, reopen any memory

The two hold hands as they walk, and the cat follows. Gestures: wave, hop, twirl, dance, kiss, hug.

Also: two players on one keyboard, photo view, sound switch, and progress kept in the browser.

## Files

`world.js` scenery, `cute.js` the storybook couple and the cat, `people.js` all movement and the lifelike couple, `people/` the lifelike shapes and textures (about 6 MB, generated, downloaded only if that style is chosen), `games.js` the games, `main.js` the story and controls, `sound.js` music and effects, `style.css` the panels.
