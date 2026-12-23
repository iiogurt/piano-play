# Piano Play

[![Tests](https://github.com/iiogurt/piano-play/actions/workflows/ci.yml/badge.svg)](https://github.com/iiogurt/piano-play/actions/workflows/ci.yml) [![Release](https://img.shields.io/github/v/release/iiogurt/piano-play)](https://github.com/iiogurt/piano-play/releases)

Learn piano, note reading, drum pads and looping with a MIDI controller (made for the Arturia KeyLab 88 mk3) or the on-screen keyboard.

**[Open the app](https://iiogurt.github.io/piano-play/)** · [Changelog](CHANGELOG.md) · [Roadmap](ROADMAP.md) · [Contributing](CONTRIBUTING.md)

![Song Garden, a scale and an octave drill, and Build a Song, with hands on the keys and the side view](docs/scenes.jpg)

| Scene | What you learn |
|---|---|
| Tonight | A short session chosen for you, ending with a new record |
| Drills | One skill at a time, from hand position to scales, chords and both hands: 88 exercises in five levels |
| Koi Pond | Reading notes in treble and bass clef, then sharps, flats and key signatures |
| Song Garden | Songs, one note at a time |
| Pulse | Rhythm on the drum pads |
| Echo | Playing back what you hear |
| Touch | Playing soft and loud on purpose |
| Build a Song | The beat, bass, chords and melody of eight songs, then playing over your own band, with one hand or both. Also your own songs, from MIDI files |
| Loop Vinyl | Recording and layering loops |
| Free Play | Improvising with the notes that fit your record |
| Sheet Music | Reading, from the music you made yourself |
| Record Shelf | Keeps the music you finish |
| Sound Sculpture | What the knobs, faders and pads do |
| Sound Match | Shaping a sound with the knobs, by ear |
| Ableton Studio | First steps in Ableton Live |

## Run it

Open the app in **Chrome** (Safari has no MIDI support), press **Set up**, then **Connect KeyLab**.
On a KeyLab mk3, press **Prog** and choose a User program. **Check my KeyLab** in Set up tests every kind of control in about two minutes, and **Check my timing** makes "early" and "late" right for your speakers or headphones.
To use it offline, download the ZIP from the [latest release](https://github.com/iiogurt/piano-play/releases/latest) and open `index.html`. There is nothing to install.

**Hands** on the keys show where to place each hand and which finger plays next, and a **side view** shows how to hold the wrist and fingers. The **Menu** (or `/`) has every scene, and finds any drill, song or setting.

Computer keyboard: `A` to `;` for notes, the number row for pads, Shift to play harder.

## Studio sound

The app can send notes to Ableton Live or an Arturia instrument over the Mac's IAC Driver, and that software makes the sound. **Set up** has the steps.

| MIDI channel | What it carries |
|---|---|
| 1 | Your playing |
| 10 | Drums |
| 2 to 7 | Loop layers 1 to 6 |

Loops can also leave as a file: **Loop Vinyl**, then **Export MIDI**, then drag the file into Live.

Progress, loops, imported songs and settings are saved in the browser on this computer only. **Set up**, then **Save a backup**, puts everything in one file.

## Code

Plain scripts with no build step, loaded in this order:

- `js/core.js` shared state and saved settings
- `js/midi.js` controller input, output to other software, teaching controls
- `js/audio.js` built-in sounds, and the choice between them and Studio sound
- `js/loops.js` timing, recording, MIDI export
- `js/input.js` on-screen and computer keyboard, pads, knobs, faders
- `js/scenes.js` the first six scenes
- `js/studio.js` Build a Song, Free Play and Record Shelf
- `js/files.js` importing MIDI files as songs
- `js/train.js` Echo, Touch and Sound Match
- `js/evening.js` Tonight and Sheet Music
- `js/drills.js` the drills, as readable lists of notes and fingers, and practising them
- `js/hands.js` works out fingering and how the hands move
- `js/hand3d.js` is the hand itself: bones, posture, skin and light, with no outside libraries
- `js/menu.js` the menu and its search
- `js/app.js` navigation, buttons, drawing loop
- `js/care.js` KeyLab check, backup and restore
- `js/timing.js` the timing check
- `js/setup.js` the Set up window

To run the tests, see [Contributing](CONTRIBUTING.md). `mockups/` is the original prototype.
