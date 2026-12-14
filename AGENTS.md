# AGENTS.md — Iran Glass Folder

## First
This project belongs to Hamzeh's AI OS.
Read `~/Desktop/AI/ai-os/AGENTS.md` and follow its session routine.
Project summary: `~/Desktop/AI/ai-os/10_context/projects/iran-glass-folder.md`

## This project
- What it is: an interactive glass folder of Iran photos (hover → fan, click → open). Shown as card 1 in the Framer site's Experiments.
- Stack: one static `index.html` + `photos/`. No build step.
- Deploy: Vercel project `iran-glass-folder` (static). Live: https://iran-glass-folder.vercel.app
- Videos: `node record.mjs [feed|story|framer|linkedin]` → `exports/` (headless Chrome + ffmpeg). The cursor path and click times are at the top of `record.mjs`.
- Rules:
  - Stack order: every card sits on top of the one to its left (z-index = 3 + i). Hover only lifts the card a little; it never jumps in front.
  - Folder back: soft flag blend (light sage → off-white → blush). No hard green.
