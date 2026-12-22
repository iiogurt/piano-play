# Piano Play

Learn piano, note reading, drum pads and looping with a MIDI controller (made for the Arturia KeyLab 88 mk3) or the on-screen keyboard.

## Run it

Download the folder and open `index.html` in **Chrome** (Safari has no MIDI support). There is nothing to install.
Press **Set up**, then **Connect KeyLab**.

Computer keyboard: `A` to `;` for notes, the number row for pads, Shift to play harder.

## Studio sound

The app can send notes to Ableton Live or an Arturia instrument over the Mac's IAC Driver, and that software makes the sound. **Set up** has the steps.

| MIDI channel | What it carries |
|---|---|
| 1 | Your playing |
| 10 | Drums |
| 2 to 7 | Loop layers 1 to 6 |

Loops can also leave as a file: **Loop Vinyl**, then **Export MIDI**, then drag the file into Live.

Progress, loops and settings are saved in the browser on this computer only.

## Code

Plain scripts with no build step, loaded in this order:

- `js/core.js` shared state and saved settings
- `js/midi.js` controller input, output to other software, teaching controls
- `js/audio.js` built-in sounds, and the choice between them and Studio sound
- `js/loops.js` timing, recording, MIDI export
- `js/input.js` on-screen and computer keyboard, pads, knobs, faders
- `js/scenes.js` the six scenes
- `js/app.js` navigation, buttons, drawing loop
- `js/setup.js` the Set up window

Tests need Node and Playwright: `node tests/app.test.js`. `mockups/` is the original prototype.
