# Changelog

All notable changes are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.14.0] - 2026-12-23

### Added

- Hands with a real shape: knuckles, curved fingers, a thumb on its side, a wrist and a forearm. Each playing fingertip lands on its key, and the rest of the hand follows as a real one does: it leans in for black keys, opens for octaves, passes the thumb under in scales, sinks a little as you press and lifts to move
- A side view that shows how high to hold the wrist and how round to keep the fingers. Drag it to look from another side. It appears on wide screens when there is room, and can be turned off in Set up

### Changed

- While hands are shown, the pads and knobs on screen make room for the wrists. They still work on the controller
- On a computer without hardware graphics the hands are drawn more simply, so that sound and timing stay steady

### Fixed

- In octaves the hand on screen now stays open, instead of closing between notes

## [0.13.0] - 2026-12-23

### Added

- Hands on the keyboard: they show where to place each hand and which finger plays next, in Drills, Song Garden, Build a Song, Sheet Music, Koi Pond and Echo. In reading and ear exercises they show the place, but not the answer
- Finger numbers beside the falling lights. Choose hands, numbers only or neither, above the keys or in Set up
- Drills: 88 short exercises in nine skills and five levels, each with fingering, a tip and three steps: slowly, in time, at full speed
- Tonight can include a drill
- A menu with sections, your progress, and a search over scenes, drills, songs, records and settings. Press / to open it

### Changed

- The header shows only the scenes of the section you are in
- Set up has a list of its sections at the top
- Build a Song says which hand plays each part

## [0.12.0] - 2026-12-23

### Added

- The on-screen panel now matches the KeyLab 88 mk3: nine knobs, nine faders, and pads in three rows of four. All 88 keys show when one is connected, or with the All 88 keys button
- Five new sound controls on knobs 5 to 9: Attack, Decay, Release, Sub and Drive
- Faders 7 to 9 set the volume of your pads, your keys and everything together
- A pedal that arrives reversed is turned round by the KeyLab check

### Changed

- The drums in Pulse stand in the same places as the pads

### Fixed

- The KeyLab check drew too few knobs and faders, and could learn factory faders one by one when another fader was touched first
- A note could jump in volume at the moment you let go of the key

## [0.11.0] - 2026-12-22

### Added

- Koi Pond: six new levels, with sharps, flats and naturals, then key signatures of up to three sharps or flats. The key changes every twelve notes
- Koi Pond says why a key was wrong when a sharp, flat or key signature is the reason, and remembers which ones you find hard

## [0.10.0] - 2026-12-22

### Added

- Your own songs in Build a Song: open or drop a MIDI file, choose what each hand plays, and learn it four bars at a time. Everything else in the file becomes your band
- Imported songs, and the bars you have learned, are part of the backup

### Changed

- With a restored backup, "Only add what is missing" adds songs as well as records

### Fixed

- Loops sent to Ableton or Arturia keep an even beat when the computer is busy

## [0.9.0] - 2026-12-22

### Added

- Check my timing, in Set up: tap along with a click, and the app allows for the delay of your speakers, headphones or studio instrument. Built-in and Studio sound are measured separately, and the result can be adjusted by hand
- A hint when you are always early or late by the same amount, since that is usually the equipment

### Changed

- Lights, records and sheet music now move with what you hear, and recordings wait for the last notes when the delay is long

### Fixed

- At fast tempos, a note on the last step of a recording could be lost

## [0.8.0] - 2026-12-22

### Added

- Both hands in Build a Song: all eight songs, with the bass in the left hand and the melody in the right. Start with one left-hand note for each chord, then switch to the fuller left hand. Your take goes on the record, one ring for each hand
- Both hands in Sheet Music: two layers on one page, to follow or to read yourself
- Tonight sometimes offers a song you have finished, with both hands

### Fixed

- The key of a record is recognised more reliably when its notes are played short

## [0.7.0] - 2026-12-22

### Added

- Six songs in Build a Song: Canon in D, Jingle Bells, Clementine, God Rest Ye Merry, Greensleeves and Midnight Blues, a twelve-bar blues written for the app
- Three beats to a bar: Clementine and Greensleeves count, loop, print and export in three-four
- Free Play and Sheet Music recognise a blues, and light and write its notes

## [0.6.0] - 2026-12-22

### Added

- KeyLab check, in Set up: touch a few keys, pads, knobs and faders, and the app shows what works, sets up what it can and says how to fix the rest. It ends with a report you can copy.
- Backup and restore, in Set up: everything you made and learned in one file. Restoring can replace everything or only add records, and can be undone.
- Knobs and faders on a KeyLab mk3 in a User program work without teaching, using the numbers in its manual
- Endless knobs that send steps instead of positions

### Changed

- Record Shelf reminds you when three or more records are not in a backup

## [0.5.0] - 2026-12-22

### Added

- Tonight: a session of fifteen or five minutes, chosen from the notes you find hard, the exercise you have done least and the next part of a song. It ends with you playing over a new backing, and your best pass becomes a record.
- Sheet Music: any layer of your record written out as sheet music, with its key, accidentals and rests. Notes light up as they play, and you can read it back at your own pace.

### Changed

- The app now opens on Tonight

## [0.4.0] - 2026-12-22

### Added

- Echo: hear a short phrase and play it back by ear, in any octave. Phrases grow a note longer as you improve, and a wrong note tells you which way to go.
- Touch: your playing strength draws a landscape while you follow a line. It first learns the soft and loud of your own hands and keyboard.
- Sound Match: turn the knobs until your sound fits a hidden one, with your eyes or by ear alone. Uses the built-in sounds, also when Studio sound is on.

### Changed

- The scene list fades at its edges when there are more scenes to scroll to

## [0.3.0] - 2026-12-22

### Added

- Build a Song: learn the beat, bass, chords and melody of a song, press each onto a record, then play the melody live over your own band. Starts with Ode to Joy and When the Saints.
- Free Play: improvise over your record while the keys that fit it glow. The glow fades as you find the notes yourself.
- Record Shelf: keep finished records, each with a cover drawn from its own notes. Play, rename, export or reopen them.
- Records can be 2, 4 or 8 bars long, and you can start a new one and bring the last one back

### Changed

- A new, quieter look: black lacquer and ivory, engraved-style lettering, deep colours, fine lines and slower motion
- Beat Critters is now Pulse, and Sound Creature is now Sound Sculpture. The lessons are the same.

### Fixed

- Recorded notes allow for the short delay before you hear the sound, so they no longer land a step late at fast tempos

## [0.2.0] - 2026-12-22

The first working app. Tested with a simulated controller, not yet with a real KeyLab, Ableton Live or Arturia plugins.

### Added

- MIDI controller support, with a way to teach the app your pads, knobs and faders
- Studio sound, which plays your notes, loops and tempo through Ableton Live or an Arturia instrument
- Koi Pond: bass clef, both clefs together, and extra practice for the notes you find hard
- Song Garden: three more songs, for five in total
- Loop Vinyl: tempo control and MIDI file export
- Ableton Studio: a checklist to follow next to the real Live
- Progress, loops and settings are saved in the browser

### Changed

- The computer keyboard keeps playing notes after you use a fader, tick box or menu

## [0.1.0] - 2026-12-22

### Added

- Playable mockups of the six scenes, with an on-screen keyboard, pads, knobs, faders and built-in sounds

[Unreleased]: https://github.com/iiogurt/piano-play/compare/v0.14.0...HEAD
[0.14.0]: https://github.com/iiogurt/piano-play/compare/v0.13.0...v0.14.0
[0.13.0]: https://github.com/iiogurt/piano-play/compare/v0.12.0...v0.13.0
[0.12.0]: https://github.com/iiogurt/piano-play/compare/v0.11.0...v0.12.0
[0.11.0]: https://github.com/iiogurt/piano-play/compare/v0.10.0...v0.11.0
[0.10.0]: https://github.com/iiogurt/piano-play/compare/v0.9.0...v0.10.0
[0.9.0]: https://github.com/iiogurt/piano-play/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/iiogurt/piano-play/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/iiogurt/piano-play/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/iiogurt/piano-play/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/iiogurt/piano-play/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/iiogurt/piano-play/compare/v0.3.0...v0.4.0
[0.3.0]: https://github.com/iiogurt/piano-play/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/iiogurt/piano-play/compare/9cfe2e4...v0.2.0
[0.1.0]: https://github.com/iiogurt/piano-play/tree/9cfe2e4
