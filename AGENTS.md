# Sahil Sahu portfolio

React, Vite and Three.js portfolio running inside Figma Make.

## Development server

Use the running Figma Make preview when available. The Vite server reads `PORT` and defaults to 8443.

## Project structure

- `src/main.jsx` mounts the router into the HTML shell.
- `src/routes.jsx` connects the homepage, graphic design gallery and case study readers.
- `src/App.jsx` renders the main portfolio and its project detail views.
- `src/PortfolioCollections.jsx` renders the case studies and graphic design sections on the homepage.
- `src/projects.js` holds the project gallery content.
- `src/base.css` defines global fonts and styles. Section styles are imported by their components.
- `public/` holds project media, graphic work and case study downloads.
- `vite.config.ts` preserves the Figma Make preview and deploy integrations.

## Verification

Run `npm run build` and `npm exec tsc -- --noEmit`. With the portfolio running and Chrome installed, run `npm test`.
