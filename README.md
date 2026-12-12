# Kohli Architects and Interiors: website

Static site (HTML, CSS, vanilla JS). GSAP 3 and ScrollTrigger are bundled locally in `js/vendor/`, so there is no build step and no runtime CDN dependency apart from Google Fonts and the Google Maps embed.

## Deploy
Upload the whole folder to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages, cPanel). `404.html` is picked up automatically by most hosts.

Before going live:
1. Replace every `https://example.com/` with the real domain in `index.html` (canonical, Open Graph, JSON-LD), `robots.txt` and `sitemap.xml`.
2. Optional: replace the "View Google Reviews" link with the studio's exact Google Business Profile review URL. It currently opens a Google Maps search for the business name and address.
3. When real project photographs are available, replace the files in `assets/images/gallery/` (keep the names, or edit the `ITEMS` list in `js/gallery.js`) and remove the "Design Inspiration" disclaimer.

## Enquiry form
The form validates in the browser and opens WhatsApp (`wa.me/919910921894`) with every field pre-filled. Nothing is stored. The visitor still has to press Send inside WhatsApp.

## Image credits
All photographs are stock images under the Unsplash License or Pexels License, downloaded and converted to WebP. They are design references, not Kohli projects.
Unsplash photo IDs: 1618221195710-dd6b41faaea6 (hero), 1600585152220-90363fe7e115, 1600573472550-8090b5e0745e, 1507652313519-d4e9174996dd, 1600585154340-be6161a56a0c, 1604014237800-1c9102c219da, 1588854337236-6889d631faa8, 1600566753086-00f18fb6b3ea, 1600566753051-f0b89df2dd90, 1616593969747-4797dc75033e, 1600566753376-12c8ab7fb75b, 1600607687939-ce8a6c25118c, 1556228453-efd6c1ff04f6, 1617104678098-de229db51175, 1631049307264-da0ec9d70304, 1616627561839-074385245ff6, 1556912173-3bb406ef7e77, 1556911220-bff31c812dba, 1541123437800-1bb1317badc2, 1600566753190-17f0baa2a6c3, 1600585153490-76fb20a32601, 1600585154526-990dced4db0d, 1600047509807-ba8f99d2cdde, 1540932239986-30128078f3c5, 1519710164239-da123dc03ef4, 1585128792020-803d29415281, 1600607688066-890987f18a86.
Pexels photo IDs: 6585757, 1571453, 6489083, 6312362, 1571460, 3797991, 7534561, 8135104.

## Structure
```
index.html  404.html  robots.txt  sitemap.xml
css/   style.css (tokens + components), animations.css, responsive.css
js/    main.js (services panel, utilities), navigation.js, gallery.js, contact.js, animations.js, vendor/
assets/images/ (WebP, gallery/ has full size + thumb-*), assets/icons/
```
