# Vraj Akbari | Personal portfolio

[Live portfolio](https://vrajs-portfolio.netlify.app/) · [Overview](https://vrajs-portfolio.netlify.app/overview) · [Internship project report (PDF)](docs/Vraj_Akbari_Auspify_Portfolio_Report.pdf)

![Vraj Akbari’s portfolio with a landscape inspired by Junagadh](site/portfolio.jpg)

I built this responsive portfolio for Task 1 of my full stack development internship at Auspify Technologies. It uses HTML, CSS and vanilla JavaScript.

## Explore the site

- Home introduces my work with an animated SVG landscape.
- Overview brings the five sections together with a sticky section menu.
- About covers my education, technical skills and internship.
- Projects includes six projects with category filters and keyboard-accessible details.
- Contact uses Netlify Forms with input validation and email notifications.

## Local preview

From the repository root, run the following command with Python 3.

```sh
python -m http.server 8000 --directory site
```

Open [localhost:8000](http://localhost:8000/). Local previews validate form entries without sending them. The footer uses Netlify’s clean URL /contact. On a basic file server use /contact.html instead.

## Deployment

Publish the site directory on Netlify with no build command. Enable form detection and configure contact notifications in the Netlify dashboard. The docs directory contains the 13-page submission report, screenshots and testing results.

GitHub and LinkedIn SVG paths are from Simple Icons 11.15.0.
