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
| `js/main.js` | Scroll triggers, opening scene, university picker |
| `js/shell.js` | Top bar menus and form check, used by every page |
| `site/` | The other 288 pages. Made by `tools/build-pages.py`, so do not edit them by hand |
| `css/pages.css`, `js/pages.js` | Light motion and hover effects for every page in `site/` |
| `js/chat.js`, `css/chat.css` | Uppy, the chat helper: mascot, window and behaviour |
| `js/guide.js` | Uppy's prepared answers and suggested questions |
| `api/chat.js`, `api/_search.js` | Finds matching website text and asks Gemini to answer from it. Runs on Vercel |
| `api/_knowledge.json` | Text of about 280 ascendnow.org pages. Made by `tools/build-knowledge.py` |
| `assets/` | Logos, photos, icons and Poppins, copied from the live site |

**The other pages.** `tools/build-pages.py` copies each page of ascendnow.org with its own text, layout, fonts and colours, leaves out its scripts and trackers, and adds our top bar, Uppy and `js/pages.js`. Photos still load from ascendnow.org. Run it again after changing the top bar, the form or the live site:

```bash
python3 tools/build-pages.py
```

Forms on these pages are the landing page's form and send nothing. Blog categories, author pages and quizzes are not copied and open on ascendnow.org.

**How motion works.** The page is complete without motion. Two classes on `<html>` switch it on:

- `motion`: short entrances that play once when a section arrives. Not added when a visitor asks for reduced motion.
- `pinned`: the opening scene only, where the arrow grows and the number steps rise. Only added with `motion`, in windows at least 600px tall (500px on phones, where the photos must also have room). On phones and upright tablets the first screen holds the text and all the photos, the middle arrow opens over a short scroll, and each number slides in as it arrives.

**Rule for every section.** All of its content is on the page at once. Motion may introduce content, but a visitor never has to scroll, wait or click to uncover it. The university picker is the one exception. On computers each section is at least one screen tall, so neighbours stay apart.

All scroll-linked movement runs in one `frame()` function in `js/main.js`, which stops when nothing is moving.

## Uppy, the guide and chat helper

Uppy opens with a card of topics (exams, university, student profile, results). Tapping leads to one card per topic with its lessons, results, useful pages, questions and related topics. The cards are the `map` in `js/guide.js`; they need no key. Typing a broad question such as "SAT" opens the same card. Uppy opens from the corner button, from "Find a topic" in the top bar, and from any button marked `data-uppy`. Links open in the same tab, and the browser's Back button returns to the same card and chat (kept in `sessionStorage`, for that tab only). A short hello appears once per visitor (remembered in the browser as `uppy-hello`).

For typed questions, Uppy works in two ways:

- **Without a key:** prepared answers from `js/guide.js`, or links to the best matching pages.
- **With a Gemini key:** Gemini writes the answer, using only matching text from ascendnow.org. If Gemini fails, Uppy falls back to the first way.

To switch Gemini on, open the project in Vercel, go to Settings, Environment Variables, add `GEMINI_API_KEY`, then redeploy. Never put the key in this repository or in the page. `GEMINI_MODEL` is optional and replaces the default, `gemini-3.8-flash`.

When ascendnow.org changes, run `python3 tools/build-knowledge.py`, and check the facts in `js/guide.js` by hand. `python3 -m http.server` does not run `api/`, so locally Uppy gives prepared answers only.

**Before launch**

- Set a spending limit for the Gemini key, and a request limit for `/api/chat` in Vercel's firewall. The built-in limit of 15 questions a minute is only a speed bump.
- Check Google's data terms for the chosen Gemini plan, and mention the chat in the privacy policy.
- Have Ascend Now check the answers and figures in `js/guide.js`.

- Remove the `.review` block (Replay and Motion on/off), its CSS and its script section.
- Remove the `noindex` meta tag.
- Connect the real enquiry form. The prototype form sends nothing.
- Confirm the university acceptance rates, especially Ohio State and Michigan State.
