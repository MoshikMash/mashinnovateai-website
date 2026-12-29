# MashInnovateAI website

Single-page website for MashInnovateAI (mashinnovateai.com). Plain HTML, CSS and JavaScript, with no build step.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | All text, styles and page structure, plus the contact form and rent tool controls |
| `scene.js` | The 3D models and their animation (Three.js r128, loaded from cdnjs) |
| `rent.js` | The rent-division method used by the "Try our research" tool |
| `moshe.jpg` | Founder photo |

## Run it locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Good to know

- The contact form opens the visitor's email app. It does not send messages by itself yet.
- The paper PDFs are hosted on moshemash.com.
- Colors are set once, at the top of `index.html`, for light and dark mode.
