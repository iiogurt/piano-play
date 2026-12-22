# Piano Play

[![Tests](https://github.com/iiogurt/piano-play/actions/workflows/ci.yml/badge.svg)](https://github.com/iiogurt/piano-play/actions/workflows/ci.yml) [![Release](https://img.shields.io/github/v/release/iiogurt/piano-play)](https://github.com/iiogurt/piano-play/releases)

Learn piano, note reading, drum pads and looping with a MIDI controller (made for the Arturia KeyLab 88 mk3) or the on-screen keyboard.

**[Open the app](https://iiogurt.github.io/piano-play/)** · [Changelog](CHANGELOG.md) · [Roadmap](ROADMAP.md) · [Contributing](CONTRIBUTING.md)

![Song Garden, Koi Pond, Loop Vinyl and Beat Critters](docs/scenes.jpg)

| Scene | What you learn |
|---|---|
| Koi Pond | Reading notes in treble and bass clef |
| Song Garden | Songs, one note at a time |
| Beat Critters | Rhythm on the drum pads |
| Loop Vinyl | Recording and layering loops |
| Sound Creature | What the knobs, faders and pads do |
| Ableton Studio | First steps in Ableton Live |

## Run it

Open the app in **Chrome** (Safari has no MIDI support), press **Set up**, then **Connect KeyLab**.
To use it offline, download the ZIP from the [latest release](https://github.com/iiogurt/piano-play/releases/latest) and open `index.html`. There is nothing to install.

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

To run the tests, see [Contributing](CONTRIBUTING.md). `mockups/` is the original prototype.
