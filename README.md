# Tanzim Al Noor, portfolio

This repository holds two separate sites. Neither has a build step.

| Site | For | Address | Contact email |
|---|---|---|---|
| Main folder | Professors and research groups | https://champ39.github.io/tanzim-portfolio/ | alnoortanzim@gmail.com |
| `gis/` | Recruiters, companies and government | https://champ39.github.io/tanzim-portfolio/gis/ | tanzim11033@gmail.com |

Each site has its own CV. The professor site is plain HTML and CSS. The recruiter site also uses JavaScript for its maps, with no libraries.

## Professor site files

```
index.html               the home page
projects/                eleven case studies, one HTML file each
assets/tokens.css        colours, fonts, type sizes and spacing
assets/base.css          basic element styles
assets/site.css          page layout and components
assets/share/            pictures shown when a page link is shared
assets/fonts/            the three typefaces, with their licences
assets/img/              smaller copies of the images, used on the pages
images/                  full-size originals, opened when you select a figure
Tanzim_Al_Noor_CV.pdf    the CV linked in the menu
404.html                 shown when an address is wrong (both sites)
sitemap.xml, robots.txt  help search engines find the pages
.nojekyll                tells GitHub Pages to serve the files as they are
```

## Recruiter site files

```
gis/index.html                 the page
gis/assets/gis.css             all styling, colours at the top
gis/assets/hero.js             the 3D map and its questions
gis/assets/tools.js            territories, land-cover model and site finder
gis/assets/career.js           the map beside skills and experience
gis/data/                      open data for the maps
gis/img/                       project images
gis/Tanzim_Al_Noor_GIS_CV.pdf  the CV for employers
```

The map data comes from open sources credited at the foot of the page. Keep those credits. Never add an employer's or client's data here, because this repository is public.

## Common edits (professor site)

- **Text:** open the page in a text editor and change the words between the tags.
- **CV:** replace `Tanzim_Al_Noor_CV.pdf` and keep the file name.
- **Colours and fonts:** edit `assets/tokens.css`. Every page follows it.
- **New case study:** copy a file in `projects/`, change its text and images, then add a row under Research in `index.html` and a line in `sitemap.xml`. Add a 1200 by 630 JPEG in `assets/share/` for its link preview.
- **Map buttons:** each button in a table controls the map in the same position, so keep the buttons and maps in the same order.
- **New images:** put the original in `images/projects/` and a WebP copy about 1,000 pixels wide in `assets/img/`.

## Preview and publish

Open `index.html` in a browser to preview a change. GitHub Pages publishes the `main` branch a minute or two after each push.
