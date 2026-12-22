# Ahad Iqbal — Portfolio

Personal portfolio of **Ahad Iqbal**, a full-stack developer based in Islamabad, Pakistan.
A multi-page static site built with semantic HTML, modern CSS and vanilla JavaScript — no frameworks, no build step.

**Live:** https://ahadiqbal213.github.io/

## Pages

| Page | URL |
| --- | --- |
| Home | `/` |
| About | `/about/` |
| Services | `/services/` |
| Projects | `/projects/` |
| Contact | `/contact/` |

NextStop lives in its own repo: https://github.com/ahadiqbal213/nextstop

Metro Bus Reservation System lives in its own repo: https://github.com/ahadiqbal213/MetroBusReservation

Its annotated screenshots are in `metro/` (01 — 11, in app-flow order).

## Animation

- Page fade transitions between pages
- Loading screen (first visit per session)
- Staggered scroll reveals
- Animated gradient headline
- Floating hero card
- Count-up stats
- Scroll progress bar
- Pointer-follow glow on cards
- Animated skill marquee
- `prefers-reduced-motion` respected throughout

## Stack

- HTML5
- CSS3 (custom properties, grid, flexbox, animations)
- JavaScript (no dependencies)
- Hosted on GitHub Pages

## Structure

```
index.html          home
about/index.html    about
services/index.html services
projects/index.html projects
contact/index.html  contact
style.css           theme, layout, animations
script.js           loader, reveals, transitions, nav
og-image.png        1200×630 social preview
nextstop.png        NextStop project preview
metro/              Metro Bus Reservation System screenshots (01 — 11)
robots.txt
sitemap.xml
```

## Run locally

Because pages use root-relative asset paths, serve the folder rather than opening the file directly:

```bash
python -m http.server 8080
```
