# Thumb piano

A universal piano and rhythm game for gamepads, computer keyboards and touchscreens, on phones and desktops.

Play it: https://13e01.github.io/thumb-piano/

Everything is in `index.html`: vanilla HTML, CSS and JavaScript, with no dependencies, backend or build step.

## Run

Open `index.html` in a modern browser and play with whatever you have:

- **Keyboard:** press a key.
- **Touchscreen:** tap the piano.
- **Gamepad:** connect or pair it, then press any button. On a phone, serve the page over HTTPS, because browsers only expose controllers on secure pages.

All three always work. **Controls** on the song screen chooses which labels are shown: Auto follows the last device used, or pick Gamepad, Keyboard or Touch. During a song, Auto changes only after three presses in a row on another device.

## Modes

- **Falling Notes:** eight built-in songs, 40 to 130% speed, Perfect / Good / Miss timing, score, combo and accuracy. Play the melody, melody and chords, or just watch.
- **Free Play:** melody, chords, sustain, octave switching and all 12 notes.

## Keyboard controls

| Keys | Action |
| --- | --- |
| A S D F G H J K L ; ' Enter | Scale notes, low to high |
| W E T Y U O P ] | The notes between (sharps and flats) |
| 1 to 8 | Chords: I, ii, iii, IV, V, vi, III7, ♭VII |
| Space (hold) / B | Sustain / sustain lock |
| Z X | Octave down, up |
| C V | Softer, louder |
| - = | Volume down, up |
| M or Esc | Pause and menu |

The home row always starts on the key note of the song, or of the key chosen for Free Play. In menus, use the arrow keys, Enter and Esc, and Page Up and Page Down for settings tabs.

Keys are matched by physical position, so they work the same with any keyboard language. Every key can be changed in Settings > Keys, which also shows a picture of the current layout. Keyboard and gamepad mappings are saved separately.

Some keyboards cannot report certain groups of three or more keys pressed together. This is a limit of the keyboard.

## Gamepad controls (Xbox names)

| Input | Action |
| --- | --- |
| D-pad left, down, up, right | Scale notes 1 to 4 |
| X, A, Y, B | Scale notes 5 to 8 |
| LB / RB (hold) | Sharp / octave up |
| LT / RT (hold) | Sustain / right thumb plays the low notes |
| Left stick | Chords |
| Right stick | Octave up and down, softer and louder |
| View / Menu | Sustain lock / pause |

Every action can be remapped in Settings > Buttons.

## Touch

Tap the piano keys, and the chord pads for accompaniment. In songs with chords, tap the pad beside the piano.

## Latency

Use Settings > Timing > Calibrate with the device you play on. Gamepad, keyboard and touch each keep their own delay. With Bluetooth headphones, also set "Melody sounds" to "On the beat".

## Tests

`npm install && npm test` plays the game in headless Chrome with a simulated controller, keyboard and touchscreen. It needs Google Chrome, or set `CHROME_PATH`. It does not replace testing with physical controllers, keyboards and phones.

## License

[MIT](LICENSE)
