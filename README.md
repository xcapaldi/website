# xcapaldi.com

Personal site. Plain text, no JavaScript on the homepage, no webfonts, no
build step. Edit the files by hand.

## Layout

Every page is HTML that looks like a ~72-column text file on desktop and
reflows on phones. There are no .txt files; curl gets a plain-text
rendering of any page, hard-wrapped at 72 (see Deploy).

```
index.html              homepage
now/index.html          /now/     what I'm building now
log/index.html          /log/     dated lab notebook, newest first
papers/index.html       /papers/  publications and theses
notes/<name>/index.html /notes/<name>/  one notes page per project
404.html                not-found page
style.css               the one stylesheet (palette below)
favicon.svg, favicon.ico, apple-touch-icon.png
media/<name>/           images and video for notes pages
assets/                 PDFs, images, old favicons, calculator JS (URLs stable)
koh-calculator.html, pore-calculator.html   old JS calculators
deploy/                 nginx.conf + plain.js (not part of the site)
```

Keep in sync by hand:

- NOW: `now/index.html` and the NOW block in `index.html`.
- LOG: add the entry at the top of `log/index.html`, copy the latest few
  into `index.html`.
- New project: `notes/<name>/index.html`, plus a row in BUILT.

## Writing a page

Copy an existing page (`notes/nanoprep/index.html` has figures) and edit.
Don't hard-wrap prose: the browser wraps it on screen and `plain.js`
wraps it at 72 for curl. Only `<pre>` keeps its line breaks.

| Want | Markup |
|---|---|
| Heading | `<h2>NAME<span aria-hidden="true">` newline `----</span></h2>` |
| Paragraph | `<p>...</p>` |
| Lines kept as typed (short metadata) | `<p class="lines">...</p>` |
| "- " bullets | `<ul><li>...</li></ul>` |
| Numbered list | `<ol><li>...</li></ol>` (`class="spaced"` for blank lines between) |
| Reference list | `<ul class="refs"><li id="r1">[1] ...</li></ul>`; cite as `<a href="#r1">[1]</a>` |
| Dated entries | `<ul class="log"><li><span class="muted">2026-11-30</span>  text</li></ul>` |
| Homepage project row | `<ul class="built"><li><span class="name">x</span><span class="desc">...</span> ...</li></ul>` |
| ASCII diagram or table | `<pre>...</pre>` (scrolls sideways on phones) |
| Secondary info | `<span class="muted">` |

Escape `<`, `>` and `&` in text as `&lt;`, `&gt;`, `&amp;`.

## Palette

Defined once in `style.css`; follows the visitor's light/dark setting.
Contrast against the background (all pass WCAG AA, also on the code
background):

| Role | Light | Dark |
|---|---|---|
| Background | #fbfaf7 | #111111 |
| Code background | #efede6 | #1d1d1d |
| Text | #1a1a1a (16.7) | #e4e4e4 (14.9) |
| Muted text | #5f5f5f (6.1) | #9a9a9a (6.7) |
| Link | #8a4b00 (6.5) | #ffb000 (10.3) |
| Visited link | #6e3d6e (7.9) | #c0a0d0 (8.3) |

Links are always underlined. Don't add colours beyond this table.

## Figures and media

Put files in `media/<name>/` (budget ~200 KB each) and add between
blocks:

```html
<figure><img src="/media/<name>/shot.png" width="1002" height="832" loading="lazy"
     alt="What the picture shows, in enough detail to stand in for it.">
<figcaption>Fig. 1  Short caption.</figcaption></figure>
```

Number figures by hand in the caption (curl sees the caption text).

| Content | Use |
|---|---|
| Diagram | ASCII first; else SVG |
| Screenshot | PNG/WebP at 2x |
| Photo | WebP/AVIF, JPEG fallback |
| Animation | `<video autoplay muted loop playsinline preload="none" poster=...>` MP4/WebM, not GIF; or animated WebP in `<picture>` with `<source media="(prefers-reduced-motion: no-preference)">` and a still `<img>` fallback |

## Favicon

`favicon.svg` is a 16x16 pixel-art Hopf link (amber and white loops on
near-black, fixed colours). `favicon.ico` (16+32) and
`apple-touch-icon.png` (180, the 16px art at 11x plus a 2px border) are
nearest-neighbour scaled from it, so they stay crisp. If the SVG changes,
regenerate both the same way.

## Deploy

Copy everything except `deploy/`, `.git/` and `README.md` to the web
root. Install njs (`apt install libnginx-mod-http-js`), copy
`deploy/plain.js` to `/etc/nginx/njs/`, merge `deploy/nginx.conf`.

- curl, wget, httpie (or `Accept: text/plain`) asking for a page (a URL
  ending in `/`) get a plain-text rendering laid out at 72 columns:
  wrapped paragraphs, hanging indents, `<pre>` verbatim, links listed as
  numbered references, images as `[image: url]`. Calculators, PDFs and
  images are served as-is.
- `Vary: User-Agent, Accept`; charset utf-8; `404.html`; clean `/dir/`
  URLs (`/notes/fondle` redirects to `/notes/fondle/`)

Check after deploying:

```sh
curl -s https://xcapaldi.com | head -3                 # plain text
curl -sI https://xcapaldi.com/notes/fondle/            # text/plain; charset=utf-8
curl -sI -A Mozilla/5.0 https://xcapaldi.com/          # text/html
curl -sI https://xcapaldi.com/assets/pdf/liu-2022-confin-anisot.pdf  # 200
```

## TODO

Find them all with `grep -rn 'TODO(xavier)' .` Remove the `DRAFT` lines
once a file is reviewed.

### Site

- [ ] `index.html`: final wording for the positioning lines
- [ ] `index.html`: one paragraph on Optable work (systems, scale,
      problems), if it can be public
- [ ] `index.html`: keep or reword "whyknot: draw knots,
      analyse them" and "Homepage under 6 KB"
- [ ] `log/index.html`: reword the seeded entries, add anything not in git
- [ ] `papers/index.html`: mark first-author entries with `(*)`; confirm #9 is
      Small Methods (inferred from the DOI)
- [ ] `deploy/nginx.conf`: set the real `root` path; confirm the server is
      nginx and install njs

### Project notes

Every page needs WHAT I'D CHANGE filled in, and its `DRAFT` line removed.

- [ ] `notes/recipemd-go/`: why Go; anything else in WHAT BROKE
- [ ] `notes/ob-d2/`: what you were diagramming, why D2; WHAT BROKE
- [ ] `notes/nanoprep/`: what the lab used before; numbers (pores,
      sizes, time per pore); hardware/lab surprises
- [ ] `notes/cryptopals-go/`: status (archived or resuming?); why;
      confirm the challenge 6 findings
- [ ] `notes/fondle/`: status; confirm the code-reading findings; what
      bit you in daily use
- [ ] `notes/tbkm/`: which work the Raymer model failed to describe;
      real-use numbers; the pyknotid issue
- [ ] `notes/whyknot/`: status; how crossings are detected; what the
      three program variants were for
- [ ] `notes/arduino-uno/`: everything (source/schematics, what
      "nearly" leaves out, how it was built, what broke)

### Outside this repo

- [ ] GitHub: pin cryptopals-go, recipemd-go, fondle, tbkm, ob-d2,
      nanoprep; unpin imagej_noise-subtract and whyknot
- [ ] GitHub: bio matching the site's one-liner, no emoji; add website
      and hi@xcapaldi.com
- [ ] GitHub: improve READMEs of pinned repos (fondle: README says
      `/tmp/notifications.log`, code writes `/tmp/notification.log`;
      cryptopals-go: say how far it got)
- [ ] LinkedIn: headline and About match the site
- [ ] Email: hi@xcapaldi.com on site, GitHub, LinkedIn; retire the McGill
      address everywhere
