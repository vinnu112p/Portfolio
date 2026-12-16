# Vinayak Patel — Developer portfolio

A responsive React and TypeScript portfolio with live project previews, an interactive tools keyboard, and Byte, a guide that answers questions about my work and runs five mini-games.

## Local development

Use Node.js 20.19+ on the 20.x line or Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
```

For contact form delivery, copy `.env.example` to `.env` and set `VITE_WEB3FORMS_ACCESS_KEY`. Configure the same variable in your hosting environment before building. Vite exposes `VITE_` variables to the browser, so use only the public form key.

## Project structure

| Path | Contents |
| --- | --- |
| `src/App.tsx` | Page layout, theme and portrait scroll animation |
| `src/components/` | Sections grouped by feature, with their styles and local data |
| `src/components/projects/projectData.ts` | Project links, previews and videos |
| `src/components/skills/toolData.ts` | Keyboard labels and links to related projects |
| `src/components/byte/` | Byte's answers, gestures, movement and games |
| `src/lib/` | Shared hooks, contact details and media delivery |
| `public/` | Site icons, résumé, portraits, project media and audio credits |

Cloudinary serves media from the `portfolio` folder. Each key in `src/lib/cloudinary.json` matches a file path inside `public/`. When replacing media, update both the local file and its Cloudinary delivery path. New files work locally before upload.

## Production

```sh
npm run lint
npm run build
npm run preview
```

Vite writes the static site to `dist/`. Set the deployment build command to `npm run build` and the output directory to `dist`.

## Credits

Design inspiration from Portavia and Nilesh IT Solution. See [icon credits](public/icon-credits.txt) and [audio credits](public/audio/CREDITS.txt).

## License

MIT
