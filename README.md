# Tanzim Al Noor, portfolio

The source of https://champ39.github.io/tanzim-portfolio/. It is plain HTML and CSS. There is no build step and no JavaScript.

## Files

```
index.html               the home page
projects/                eleven case studies, one HTML file each
assets/tokens.css        colours, fonts, type sizes and spacing
assets/base.css          basic element styles
assets/site.css          page layout and components
assets/fonts/            the three typefaces, with their licences
assets/img/              smaller copies of the images, used on the pages
images/                  full-size originals, opened when you select a figure
Tanzim_Al_Noor_CV.pdf    the CV linked in the menu
```

## Common edits

- **Text:** open the page in a text editor and change the words between the tags.
- **CV:** replace `Tanzim_Al_Noor_CV.pdf` and keep the file name.
- **Colours and fonts:** edit `assets/tokens.css`. Every page follows it.
- **New case study:** copy a file in `projects/`, change its text and images, then add a row under Research in `index.html` and a line in `sitemap.xml`.
- **Map buttons:** each button in a table controls the map in the same position, so keep the buttons and maps in the same order.
- **New images:** put the original in `images/projects/` and a WebP copy about 1,000 pixels wide in `assets/img/`.

## Preview and publish

Open `index.html` in a browser to preview a change. GitHub Pages publishes the `main` branch a minute or two after each push.
