# Alora Virtual Tour Landing Page

A complete static website prototype for a luxury bungalow property. The first part of the website is a scroll controlled cinematic tour. It simulates movement from the exterior toward the entrance, living and pool area, property overview and masterplan.

## Run locally

You can open `index.html` directly. A local web server is recommended:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Project structure

- `index.html`: page structure and content
- `styles.css`: responsive design and visual effects
- `script.js`: scroll camera logic, chapter navigation, ambience and enquiry modal
- `assets/`: generated property imagery

## Replace the images

The current images are concept visuals. Replace the files in `assets` while keeping the same names:

- `exterior.webp`
- `entrance.webp`
- `lifestyle.webp`
- `overview.webp`
- `masterplan.webp`

For a real immersive tour, use consistent photographs or rendered images from the same camera path. A true 360 degree tour would require equirectangular panoramas and a panorama viewer such as Marzipano, Pannellum or Three.js.
