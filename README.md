# MashInnovateAI website

Single-page website for MashInnovateAI (mashinnovateai.com). Plain HTML, CSS and JavaScript, with no build step.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | All text, styles and page structure, plus the contact form |
| `scene.js` | The 3D models and their animation (Three.js r128, loaded from cdnjs) |
| `moshe.jpg` | Founder photo |

## Run it locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Good to know

- `send.php` delivers contact form messages by email. If it fails, the form opens the visitor's email app instead.
- The paper PDFs are hosted on moshemash.com.
- Colors are set once, at the top of `index.html`, for light and dark mode.
