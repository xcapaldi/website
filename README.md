# xcapaldi.com

Personal site. Plain text, no JavaScript on the homepage, no webfonts, no
build step. Edit the files by hand.

## Layout

Every page is HTML made to look like a text file. The one real text file
is `index.txt`, which nginx serves to `curl xcapaldi.com`.

```
index.html          homepage, 56 columns, inline CSS
index.txt           plain-text twin of the homepage, for curl/wget
404.html            not-found page, inline CSS
now.html            what I'm building now
log.html            dated lab notebook, newest first
papers.html         publications and theses
notes/<name>.html   one notes page per project
media/<name>/       images and video for notes pages
assets/page.css     shared style for every page except index and 404
assets/             PDFs, images, favicons, calculator CSS/JS (URLs stable)
koh-calculator.html, pore-calculator.html   old JS calculators
deploy/nginx.conf   server config (not part of the site)
```

Keep in sync by hand:

- NOW: `now.html`, and the NOW block in `index.html` and `index.txt`.
- LOG: add the entry at the top of `log.html`, then copy the latest few
  into `index.html` and `index.txt`.
- New project: `notes/<name>.html`, plus a row in BUILT in `index.html`
  and `index.txt` (and its reference number in `index.txt`).

## Writing a page

Copy an existing notes page (`notes/nanoprep.html` has figures) and edit.
Don't hard-wrap prose; the browser wraps it at 72 columns on desktop and
reflows it on phones.

| Want | Markup |
|---|---|
| Heading | `<h2>NAME<span aria-hidden="true">` newline `----</span></h2>` |
| Paragraph | `<p>...</p>` |
| Lines kept as typed (short metadata) | `<p class="lines">...</p>` |
| "- " bullets | `<ul><li>...</li></ul>` |
| Numbered list | `<ol><li>...</li></ol>` |
| Reference list | `<ul class="refs"><li id="r1">[1] ...</li></ul>`; cite as `<a href="#r1">[1]</a>` |
| Dated entries | `<ul class="log"><li>2026-11-30  text</li></ul>` |
| ASCII diagram or table | `<pre class="fixed">...</pre>` (scrolls on phones) |
| Figure | see below |

Escape `<`, `>` and `&` in text as `&lt;`, `&gt;`, `&amp;`.

## Figures and media

Put files in `media/<name>/` (budget ~200 KB each) and use:

```html
<figure>
  <img src="/media/<name>/shot.png" width="1002" height="832" loading="lazy"
       alt="What the picture shows, in enough detail to stand in for it.">
  <figcaption>Short caption. Numbered "Fig. n" automatically.</figcaption>
</figure>
```

| Content | Use |
|---|---|
| Diagram | ASCII first; else SVG with `currentColor`, or `class="diagram"` on a PNG (inverted in dark mode) |
| Screenshot | PNG/WebP at 2x |
| Photo | WebP/AVIF, JPEG fallback |
| Animation | `<video autoplay muted loop playsinline preload="none" poster=...>` MP4/WebM, not GIF; or animated WebP in `<picture>` with `<source media="(prefers-reduced-motion: no-preference)">` and a still `<img>` fallback |

Always set `width` and `height`. Use `loading="lazy"` on images.

## Deploy

Copy everything except `deploy/`, `.git/` and `README.md` to the web root,
then merge `deploy/nginx.conf` into the server config. It:

- serves `index.txt` on `/` to curl, wget, httpie (or `Accept: text/plain`)
- serves `index.txt` as `text/plain; charset=utf-8`
- uses `404.html` for missing pages

Check after deploying:

```sh
curl -s https://xcapaldi.com | head -3          # plain text
curl -sI https://xcapaldi.com/index.txt         # text/plain; charset=utf-8
curl -sI https://xcapaldi.com/assets/pdf/liu-2022-confin-anisot.pdf  # 200
```

## TODO

Find them all with `grep -rn 'TODO(xavier)' .` Remove the `DRAFT` lines
once a file is reviewed.

### Site

- [ ] `index.html`: final wording for the positioning lines
- [ ] `index.html`: one paragraph on Optable work (systems, scale,
      problems), if it can be public; mirror it in `index.txt`
- [ ] `index.html`/`index.txt`: keep or reword "whyknot: draw knots,
      analyse them" and "Homepage under 6 KB"
- [ ] `log.html`: reword the seeded entries, add anything not in git
- [ ] `papers.html`: mark first-author entries with `(*)`; confirm #9 is
      Small Methods (inferred from the DOI)
- [ ] `deploy/nginx.conf`: set the real `root` path; confirm the server is
      nginx

### Project notes

Every page needs WHAT I'D CHANGE filled in, and its `DRAFT` line removed.

- [ ] `notes/recipemd-go.html`: why Go; anything else in WHAT BROKE
- [ ] `notes/ob-d2.html`: what you were diagramming, why D2; WHAT BROKE
- [ ] `notes/nanoprep.html`: what the lab used before; numbers (pores,
      sizes, time per pore); hardware/lab surprises
- [ ] `notes/cryptopals-go.html`: status (archived or resuming?); why;
      confirm the challenge 6 findings
- [ ] `notes/fondle.html`: status; confirm the code-reading findings; what
      bit you in daily use
- [ ] `notes/tbkm.html`: which work the Raymer model failed to describe;
      real-use numbers; the pyknotid issue
- [ ] `notes/whyknot.html`: status; how crossings are detected; what the
      three program variants were for
- [ ] `notes/arduino-uno.html`: everything (source/schematics, what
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
