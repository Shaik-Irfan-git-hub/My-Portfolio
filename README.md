# Shaik Irfan Sharieff — Portfolio

A premium, responsive personal portfolio built with plain **HTML5, CSS3 and Vanilla JavaScript**.

## Structure
```
irfan-portfolio/
├── index.html
├── styles.css
├── script.js
├── README.md
└── assets/
    ├── irfan-profile.webp
    └── resume.pdf
```

## Run locally
Open `index.html` in any browser, or serve the folder:
```
python3 -m http.server 8000
```
then visit http://localhost:8000

## Deploy
- **GitHub Pages:** push this folder to a repo → Settings → Pages → Deploy from branch `main` / root.
- **Netlify:** drag and drop the folder onto https://app.netlify.com/drop

## Notes
- Project previews are illustrative concepts, not real screenshots. Add real screenshots to `assets/` and replace the preview blocks when available.
- The contact form validates input and opens the visitor's email app with the message pre-filled (no backend required). To send directly, connect a service such as Formspree and point the form's `action` to it.
- Update text in `index.html`; colors and fonts live in the `:root` block of `styles.css`.
