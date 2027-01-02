# ascendnow-webrevamp
## Landing page 2.0 prototype

Ascend Now's current landing page with the same design, copy, fonts and colours, plus motion. Plain HTML, CSS and JavaScript, with no libraries or build step.

Run it locally from this folder, then open http://localhost:8000:

```bash
python3 -m http.server 8000
```

| File | What it holds |
|---|---|
| `index.html` | Page content |
| `css/style.css` | Design tokens, layout and transitions |
| `js/main.js` | Scroll triggers, How We Work path, university picker, menus, form check |
| `assets/` | Logos, photos, icons and Poppins, copied from the live site |

**How motion works.** The page is complete without motion. Two classes on `<html>` switch it on:

- `motion`: entrances, the university slideshow and scroll-linked moves. Not added when a visitor asks for reduced motion.
- `pinned`: the full-screen scenes (opening, services, How We Work, families, case studies, Your Chance to Shine). Only added with `motion`, in windows at least 600px tall.

All scroll-linked movement runs in one `frame()` function in `js/main.js`, which stops when nothing is moving.

**Before launch**

- Remove the `.review` block (Replay and Motion on/off), its CSS and its script section.
- Remove the `noindex` meta tag.
- Connect the real enquiry form. The prototype form sends nothing.
- Confirm the university acceptance rates, especially Ohio State and Michigan State.
