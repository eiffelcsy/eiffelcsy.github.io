# eiffelcsy.github.io

Personal website for Eiffel Chong. A static site built with **Nuxt 4** and plain CSS.

## Development

```bash
npm install
npm run dev       # http://localhost:3000
npm run generate  # static site, deployed to GitHub Pages on push to main
```

## Adding a project or publication

Add one entry to `app/work.ts`. Its card, its own page at `/work/<slug>`, the gallery and the links between pages all
follow from it.

- Pictures are optional. Put them in `public/work/<slug>/` as `<file>.webp`, with `<file>-dark.webp` if there is a
  night version. The first one, or first three if they are portrait, go on the card
- A publication can have a `figure`: `lines` (values over steps), `range` (two scores per row) or `film` (a sprite with
  one column per panel and one row per step)

## Design

The front page is only the name, standing in a misty landscape and reflected in its water. The scene sharpens where
you look and settles back into contour lines where you do not. Scrolling sinks the name. The same place returns at dusk at the foot of the page.

- `app/pages/index.vue`: the home page. `app/pages/work/[slug].vue`: one project or publication
- `app/components/WorldCanvas.vue`: the landscape (WebGL2, no libraries). It copies the real `<h1>`, so changing the
  text or typeface needs no other work, and without WebGL the heading shows as plain ink
- `app/components/TinyArm.vue`: the small robot arm on the "n". To retire it, delete the file and its line in `index.vue`
- `app/assets/css/global.css`: colours, type, layout, and how each interest moves
- `public/fonts`: Gloock (display) and Hanken Grotesk (text), both SIL Open Font License
