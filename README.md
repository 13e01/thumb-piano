# Thumb piano

A piano and falling-notes rhythm game for Android phones with a Bluetooth gamepad. Touch and a computer keyboard also work. Everything is in `index.html`: vanilla HTML, CSS and JavaScript, with no dependencies, backend or build step.

## Run

Open `index.html` in Chrome. On a phone, serve it over HTTPS, because browsers only expose controllers on secure pages. Pair the controller, open the page and press any button.

## Modes

- **Falling Notes:** eight built-in songs, 40 to 130% speed, Perfect / Good / Miss timing, score, combo and accuracy. Play the melody, melody and chords, or just watch.
- **Free Play:** melody, chords, sustain, octave switching and all 12 notes.

## Default controls (Xbox names)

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

## Latency

Use Settings > Timing > Calibrate. With Bluetooth headphones, also set "Melody sounds" to "On the beat".

## Tests

`npm install && npm test` plays the game in headless Chrome with a simulated controller. It needs Google Chrome, or set `CHROME_PATH`. It does not replace testing with a physical controller and phone.
