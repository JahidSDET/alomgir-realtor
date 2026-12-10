# Mahbubul Alom Alomgir | Real Estate Agent (Michigan)

One-page real estate website: transparent header over a full-screen house slideshow hero, About, Services, Service Area and Contact (phone-first).

## Run locally

No build step. Serve the folder with any static server:

```
python -m http.server 5173
```

Then open http://localhost:5173.

## Structure

- `index.html` – page content
- `assets/css/styles.css` – design system (forest green, gold, cream; Fraunces + Plus Jakarta Sans)
- `assets/js/main.js` – slideshow, mobile menu, GSAP + ScrollTrigger animations (respects `prefers-reduced-motion`)
- `assets/vendor/` – GSAP 3.15 (local copy)
- `assets/img/` – photos

## Notes

- Home photos are free-licence images from Unsplash.
- The About paragraph's first two sentences are the client's copy; the rest completes a sentence that was cut off in the brief. Review before launch.
- Service area counties (Macomb, Oakland, Wayne) are an assumption for "Tri-County Area". Confirm.
