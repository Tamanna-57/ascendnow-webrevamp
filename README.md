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

**How motion works.** The page is complete without motion. Starting positions apply only while `<html>` has the `motion` class, which is not added when a visitor asks for reduced motion.

**Before launch**

- Remove the `.review` block (Replay and Motion on/off), its CSS and its script section.
- Remove the `noindex` meta tag.
- Connect the real enquiry form. The prototype form sends nothing.
- Confirm the university acceptance rates, especially Ohio State and Michigan State.
