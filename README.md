# xcapaldi.com

Personal site. Plain text, no JavaScript on the homepage, no webfonts, no
build step. Edit the files by hand.

## Layout

```
index.html          homepage (looks like a .txt; 56 columns for phones)
index.txt           plain-text twin, served to curl/wget
now.txt             what I'm building now (copy into index.html NOW)
log.txt             dated lab notebook, newest first (latest few in index.html)
papers.txt          publications and theses
notes/<name>.txt    one notes file per project, hard-wrapped at 72
notes/<name>.html   optional HTML twin, only for notes with figures
media/<name>/       images and video for those notes
404.html            not-found page
koh-calculator.html, pore-calculator.html   old JS calculators, kept at
                                            their URLs
assets/             PDFs, images, favicons, calculator CSS/JS (URLs stable),
                    notes.css for HTML notes
deploy/nginx.conf   server config (not part of the site)
```

When NOW or LOG changes, update `now.txt`/`log.txt`, the matching block in
`index.html`, and `index.txt`.

## Figures and media

Only the homepage and 404 page are HTML with `<pre>`; everything else is
real `text/plain`. A `.txt` can't show an image, so a project that needs
figures gets an HTML twin. Example: `notes/nanoprep.html`.

1. Put files in `media/<name>/`. Budget ~200 KB each.
2. In `notes/<name>.txt`, add a FIGURES section (caption + full URL),
   and a `With figures: https://xcapaldi.com/notes/<name>.html` line.
3. Copy `notes/nanoprep.html` to `notes/<name>.html` and fill it in. Don't
   hard-wrap prose there: `<p>` for paragraphs, `<ul>` for "- " bullets,
   `<ul class="refs">` for references, `<pre class="fixed">` for ASCII
   diagrams and tables. Desktop then looks like a 72-column text file and
   phones reflow it.
4. Point the homepage "notes" link at the `.html`. Leave `index.txt`
   pointing at the `.txt`.

Formats:

| Content | Use |
|---|---|
| Diagram | ASCII first; else SVG with `currentColor`, or `class="diagram"` on a PNG (inverted in dark mode) |
| Screenshot | PNG/WebP at 2x |
| Photo | WebP/AVIF, JPEG fallback |
| Animation | `<video autoplay muted loop playsinline preload="none" poster=...>` MP4/WebM, not GIF; or animated WebP in `<picture media="(prefers-reduced-motion: no-preference)">` with a still fallback |

Every `<img>`/`<video>` needs `width`, `height`, `loading="lazy"` (images),
alt text that stands in for the picture, and a `<figcaption>` (numbered
automatically).

## Deploy

Copy everything except `deploy/`, `.git/` and `README.md` to the web root,
then merge `deploy/nginx.conf` into the server config. It:

- serves `index.txt` on `/` to curl, wget, httpie (or `Accept: text/plain`)
- serves `.txt` as `text/plain; charset=utf-8`
- uses `404.html` for missing pages

Check after deploying:

```sh
curl -s https://xcapaldi.com | head -3          # plain text
curl -sI https://xcapaldi.com/papers.txt        # text/plain; charset=utf-8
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
- [ ] `log.txt`: reword the seeded entries, add anything not in git
- [ ] `papers.txt`: mark first-author entries with `(*)`; confirm #9 is
      Small Methods (inferred from the DOI)
- [ ] `deploy/nginx.conf`: set the real `root` path; confirm the server is
      nginx

### Project notes

Every file needs WHAT I'D CHANGE filled in, and its `DRAFT` line removed.

- [ ] `notes/recipemd-go.txt`: why Go; anything else in WHAT BROKE
- [ ] `notes/ob-d2.txt`: what you were diagramming, why D2; WHAT BROKE
- [ ] `notes/nanoprep.txt` and `.html` (keep in sync): what the lab used before; numbers (pores,
      sizes, time per pore); hardware/lab surprises
- [ ] `notes/cryptopals-go.txt`: status (archived or resuming?); why;
      confirm the challenge 6 findings
- [ ] `notes/fondle.txt`: status; confirm the code-reading findings; what
      bit you in daily use
- [ ] `notes/tbkm.txt`: which work the Raymer model failed to describe;
      real-use numbers; the pyknotid issue
- [ ] `notes/whyknot.txt`: status; how crossings are detected; what the
      three program variants were for
- [ ] `notes/arduino-uno.txt`: everything (source/schematics, what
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
