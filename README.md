# my-site

Personal site of Wendell Dourado, live at **[wendelldourado.dev](https://wendelldourado.dev)**.

Besides the bilingual (EN/PT) portfolio on the home page, it hosts a couple of side projects: a drinks menu for friends to order from, backed by a Google Sheet, and a guitar fretboard tool for studying the CAGED system.

## Pages

| Route        | What it is                                                                                                                       |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `/`          | Portfolio: about, skills, journey and contact, in English or Portuguese                                                          |
| `/bar`       | Drinks menu: shows what can be made with what's in stock, lets guests pick drinks and copy a ready-to-send order                 |
| `/bar/admin` | Password-protected admin to toggle stock and add, edit or delete drinks                                                          |
| `/caged`     | Interactive guitar fretboard: triads, pentatonic and full scales for any key, with a microphone that shows the note being played |

Each page has a product-level description, its rules and known limitations in [`.ai-docs/services/`](.ai-docs/services/).

## Stack

- [Next.js 15](https://nextjs.org) (App Router) and React 19, plain JavaScript
- [Tailwind CSS v4](https://tailwindcss.com), with the design tokens in `app/globals.css`
- Google Sheets and Apps Script as the database for `/bar`
- Deployed on [Vercel](https://vercel.com) from `main`

`/caged` is a standalone HTML page under `public/caged/`, with no React or Tailwind.

## Running locally

Requires Node 22 (see `.nvmrc`).

```sh
npm install
npm run dev
```

The site runs at http://localhost:3000. Without any environment variables, `/bar` uses an in-memory copy of the sample drinks that resets when the server restarts. To use the admin locally, set a password:

```sh
BAR_ADMIN_PASSWORD=test npm run dev
```

### Environment variables

Only needed for `/bar` against the real spreadsheet. Locally, put them in `.env.local`; in production, in the Vercel project settings.

| Variable             | Purpose                                          |
| -------------------- | ------------------------------------------------ |
| `BAR_SCRIPT_URL`     | URL of the Apps Script web app (ends in `/exec`) |
| `BAR_SCRIPT_SECRET`  | Shared secret between the site and the script    |
| `BAR_ADMIN_PASSWORD` | Password for `/bar/admin`                        |

How to publish the Apps Script and get these values: [`apps-script/bar/README.md`](apps-script/bar/README.md).

## Scripts

| Command          | What it does                                  |
| ---------------- | --------------------------------------------- |
| `npm run dev`    | Development server                            |
| `npm run build`  | Production build (run it before opening a PR) |
| `npm run start`  | Serves the production build                   |
| `npm run lint`   | ESLint (`next/core-web-vitals` + `prettier`)  |
| `npm run format` | Prettier on the whole project                 |

There are no automated tests.

## Project layout

```
app/              routes, root layout and global styles
components/       one component per home section
components/bar/   drinks menu and admin UI
lib/content.js    all home page copy, in both languages
lib/bar/          drinks data model, spreadsheet access and admin session
apps-script/bar/  the Apps Script that reads and writes the spreadsheet
public/caged/     the standalone /caged page
.ai-docs/         what each page does, in product language
```

Conventions for contributing (and for coding agents) are in [`CLAUDE.md`](CLAUDE.md).

## License

[MIT](LICENSE)
