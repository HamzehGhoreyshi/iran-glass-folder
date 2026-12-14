# Iran Glass Folder

A frosted glass folder holding six photos of Iran. Hover and the photos rise out of the folder and fan open. Move across them and each one lifts while its neighbours make room. Click a photo to open it full size.

**Live:** https://iran-glass-folder.vercel.app

<a href="https://iran-glass-folder.vercel.app"><img src="docs/demo.gif" alt="A glass folder with the Iran flag colours: on hover six photos of Iran fan out, the cursor sweeps across them, opens the Nasir al-Mulk Mosque photo and closes it again" width="100%"></a>

https://github.com/HamzehGhoreyshi/iran-glass-folder/raw/main/docs/demo.mp4

▶️ Full-quality video (1920×1080, 60 fps): [docs/demo.mp4](docs/demo.mp4)

## Inside

- **One file, no build:** [index.html](index.html) is plain HTML, CSS and JavaScript.
- **Springs, not timelines:** every card value (position, angle, scale) chases its target with a small spring, so hovering in and out mid-move always stays smooth.
- **Rise, then spread:** on open, the up-down spring is stiffer than the sideways one, so cards leave the folder first and then fan out. Outer cards trail a little.
- **Glass:** the front of the folder is `backdrop-filter: blur() saturate()` over a soft green, white and red back.
- Close an open photo with the ×, a click outside it, or Esc.

## Photos

Milad Tower, Persepolis, Nasir al-Mulk Mosque (Shiraz), Khaju Bridge (Isfahan) and two from Mazandaran, all from [Unsplash](https://unsplash.com) under the Unsplash License.

## Record the videos

[record.mjs](record.mjs) drives the real page in headless Chrome with a scripted mouse (real pointer events, one frame at a time) and encodes the MP4s into `exports/`.

```bash
node record.mjs            # feed 4:5, story 9:16 and framer 16:9
node record.mjs feed       # just one format
```

Needs Google Chrome and ffmpeg. No npm packages.

---

Designed and built with AI by [Hamzeh Ghoreyshi](https://hamzeh.framer.ai).
