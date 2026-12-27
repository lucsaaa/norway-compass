# Norway Compass

Seven questions about your event, and a needle that points to where in Norway it belongs.

**[Try it](https://lucsaaa.github.io/norway-compass/)**

![The compass pointing at Lofoten](docs/explore-norway.jpg)

## What is in it

- **A needle with opinions.** Every answer moves it, and the places on the map grow and shrink while you decide
- **Eleven places**, from Kristiansand to Longyearbyen, each with one evening worth travelling for
- **The small print.** Northern lights in July, one night in Lofoten, 900 people in a fishing cabin: it tells you before your client does
- **If not that, then what.** The next three places, and what each of them does better
- **A link to the answer**, so you can send it to somebody
- **The MICE Guru look**, with the dot and the pen stroke from the logo landing on the winner

## What is not in it

No prices, no suppliers, no client data. The scores and group sizes are my own planning judgement, not official figures.

## How it is made

The idea comes from planning events up and down this country. The first versions were built with [Lovable](https://lovable.dev), with a longer brief and a budget. This demo is the same idea on one page, in plain HTML, CSS and JavaScript, written with [Claude](https://claude.ai).

| File | What it does |
| --- | --- |
| `data.js` | The questions and the eleven places |
| `score.js` | How a place gets its number, and the small print |
| `app.js` | The chart, the needle and the questions |
| `icons.js` | The little drawings |
| `map.js` | The coastline |
| `swoosh.js` | The pen stroke |

Map: [Natural Earth](https://www.naturalearthdata.com), public domain. Fonts: Montserrat and DM Sans, SIL Open Font License. The logo belongs to [The MICE Guru](https://themiceguru.com), where I work.
