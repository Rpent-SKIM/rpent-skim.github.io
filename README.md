# rpent-skim.github.io

Project page prototype (work in progress, under review — please do not share).

## Preview and update

- `npm ci` installs the build tools.
- `npm run dev` serves the existing opening sequence and the editable content in `src/`.
- `npm run verify` type-checks and regenerates `site-content/`, then checks the static site.

Commit the regenerated `site-content/content.js` and `site-content/content.css` together with changes in `src/`. The static site loads those files from `index.html`. The opening sequence and its historical versions use the existing files in `assets/`.
