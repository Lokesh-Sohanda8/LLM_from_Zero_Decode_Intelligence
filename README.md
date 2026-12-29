# LLM From Zero

An interactive course that explains large language models from the very beginning: 59 short lessons in 10 parts, a glossary and a math sheet. Plain HTML, CSS and JavaScript, with nothing to install and nothing to build.

## Open it on your computer
Double-click `index.html`.

## Put it on Vercel
1. Push this folder to a new GitHub repository.
2. In Vercel, choose **Add New > Project** and import the repository.
3. Framework preset: **Other**. Leave the build command empty.
4. Deploy.

Every link is relative, so it also works on Netlify, Cloudflare Pages and GitHub Pages.

## What is where
| File | What it does |
|---|---|
| `index.html` | Home page with the course map |
| `parts/part-N.html` | The lessons, one file per part |
| `glossary.html`, `math.html` | Reference pages |
| `css/styles.css` | All styling. The colors are at the top |
| `js/course.js` | The course outline. The sidebar, home page and Next buttons are built from it |
| `js/app.js` | Sidebar, lesson layout, progress, questions |
| `js/glossary.js` | Glossary words |
| `js/lib.js` | Sliders, charts and other shared helpers |
| `js/widgets/part-N.js` | The interactive pieces for each part |
| `js/data/corpus.js` | The short story the counting models learn from |
| `js/data/tiny-gpt.js` | The trained weights of the tiny GPT in Lesson 58 |

## Every lesson has the same shape
The problem, explained three ways (plain words, one technical line, real life), something to try, an example with small numbers, the math with every symbol explained, optional Python, and a quick check. Lessons that are about ideas and not formulas leave out the math and code.

## Edit a lesson
Open its `parts/part-N.html` and find `<section class="lesson" id="lesson-NN">`. The header, icons, "On this page" list and Next button are added by `js/app.js`, so you only write the content.

## Colors
Blue is a number that goes in, amber is a number the model learned, green is what comes out, red is a mistake. Please keep this in new lessons.

Progress is saved in each visitor's own browser.
Fonts: Space Grotesk, Inter and JetBrains Mono (SIL Open Font License, see `assets/fonts`).
