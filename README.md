# The Council for Industrial Standards and Oversight: lobbying website

A student lobbying coalition for **Technology (Simon)**, **Healthcare (Jayden)**, **Manufacturing (Colin)** and **Transportation (Max)**. The site argues that fair, public, well-enforced regulation keeps these industries safe. Its look comes from the Constitution (parchment colors, Caslon type, real archival documents) set in a clean, modern layout.

Open `index.html` in a browser, or run a local server:

```bash
python3 -m http.server 5173
```

Then visit http://localhost:5173.

## Pages

| Page | File | What it does |
|---|---|---|
| Home | `index.html` | Org name and position over the real 1787 Constitution (it scrolls as you read down); the **four industry icons** link to each essay; the Preamble inks in as you scroll; a pinned four-industry exhibit; results; a timeline |
| About Us | `about.html` | Mission statement, who we represent, our beliefs, **why our logo represents our joint beliefs** (click each part of the seal), member signatures |
| Technology | `technology.html` | Simon's visual essay + terms-of-service interactive |
| Healthcare | `healthcare.html` | Jayden's visual essay + "read the label" interactive |
| Manufacturing | `manufacturing.html` | Colin's visual essay + "one week of work" interactive |
| Transportation | `transportation.html` | Max's visual essay + scroll-drawn road-safety chart |
| Call to Action | `action.html` | Hero image (Keppler's *Bosses of the Senate*), **"What if government did NOT regulate?"** toggles for all four industries, five concrete actions, a and a letter-to-Congress builder |

## Rubric checklist (2.6, group)

- [ ] **One final logo for all industries.** The working seal is on the About page; the small shield is in the header. Swap in the final one (see below).
- [x] **All links work.** Every internal link and anchor was tested, and every external source was opened in a browser. (The Library of Congress and vote.gov show a "checking your browser" screen first; that's normal.)
- [ ] **Proofread.** Have each member read their own page out loud once.
- [x] **Consistent design.** Every page shares one stylesheet, one header and one footer.
- [x] **Home page:** name + position on government regulation.
- [x] **About Us:** mission, who we represent, what we believe, why the logo represents our beliefs.
- [ ] **Industry pages:** each member's completed visual essay. Paste your own essays in (see below).
- [x] **Call to Action:** specific hero image + clear action + what happens without regulation for *each* industry.

Rubric 2.7 (individual): the Design Process page is removed for now. Its builder and script are kept (the tab code in `js/main.js` is commented out) so it can be restored later.

## How to change things

### The group name
Edit `js/config.js`. Every element marked `data-site="name"` updates automatically. To also change the text that's baked into the HTML (which search engines and no-JavaScript visitors see), run this in the project folder:

```bash
sed -i '' 's/The Council for Industrial Standards and Oversight/YOUR NAME/g; s/CISO/YOUR SHORT NAME/g' *.html js/config.js
```

### Your essays
Each industry page has a comment like `SIMON'S VISUAL ESSAY` above Chapter I. The `<p>` paragraphs in Chapters I–IV are the essay text. They hold researched draft text with footnotes, so replace or merge them with your own writing. Keep the figures, stats and interactive blocks; they're what make it a *visual* essay. If you add facts, add their sources to the **Sources** list at the bottom of the page and link them with `<sup class="fn"><a href="#src-N">N</a></sup>`.

### The final logo
1. Save it as `img/logo.png` (or `.svg`).
2. About page: replace the `<svg class="big-seal" …>…</svg>` block with `<img class="big-seal" src="img/logo.png" alt="Our logo">`, and rewrite the five "Why our logo looks like this" items to describe *your* logo.
3. Header and footer (every page): replace `<svg class="brand-mark" aria-hidden="true"><use href="#org-mark"/></svg>` with `<img class="brand-mark" src="img/logo.png" alt="">`.

### Process evidence (2.7)
Put images in `img/process/` using the filenames shown in each dashed box (for example `img/process/simon-logo-sketch.jpg`). Then in `process.html` replace that box's `<span>…</span>` with `<img src="img/process/simon-logo-sketch.jpg" alt="Simon's logo sketch">`. Write your reflection inside the matching `<div class="answer">`.

## Publishing it online
The site is plain HTML/CSS/JS with no build step, so it works on any static host:
- **GitHub Pages:** push this folder to a repository, then go to Settings → Pages → deploy from the `main` branch.
- **Netlify Drop:** drag this folder onto app.netlify.com/drop.

## Credits
- Archival images are public domain, via the Library of Congress, National Archives, FDA, National Gallery of Art and Wikimedia Commons. They are linked from each caption, and they load from Wikimedia, so an internet connection is needed.
- Fonts: Libre Caslon Display & Text, Inter, UnifrakturMaguntia, Pinyon Script (Google Fonts).
- Animation: GSAP + ScrollTrigger and Lenis smooth scroll. Motion includes a short first-visit intro, a parchment page transition, the Constitution unrolling in the home hero, a ticker of landmark laws that reacts to scroll speed, photos that unfold or slide out from under a cover, 3D-tilting icons, a mouse-follow photo preview, magnetic buttons, and a custom cursor. Everything animates with transform/opacity only (tested at 120fps with no dropped frames). On phones and touch screens, desktop-only effects switch off, and motion turns off entirely for visitors who choose "reduce motion."
