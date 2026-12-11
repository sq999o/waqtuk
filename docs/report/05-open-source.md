# e. Open Source Code Reusability

Waqtuk reuses open-source libraries as dependencies: they are installed from npm and used through their public APIs, and none of their source code was copied or changed. The version column gives the range written in `package.json` (root) or `server/package.json`, and in brackets the exact version installed from the lock file. Each licence was checked in `node_modules/<name>/package.json`.

| Name | Version | Use | Licence | Source / link |
| --- | --- | --- | --- | --- |
| React | ^19.2.0 (19.3.1) | Dependency: components and state of every page | MIT | https://react.dev |
| React DOM | ^19.2.0 (19.3.1) | Dependency: renders the React pages in the browser | MIT | https://react.dev |
| React Router (`react-router-dom`) | 6.30.6 | Dependency: the 22 page routes and the role-based route guards | MIT | https://github.com/remix-run/react-router |
| Vite | 8.3.6 | Development dependency: development server and production build of the front-end | MIT | https://vite.dev |
| `@vitejs/plugin-react` | 6.2.1 | Development dependency: React support in Vite | MIT | https://github.com/vitejs/vite-plugin-react |
| Express | ^4.19.2 (4.22.3) | Dependency: the REST API server and its routers | MIT | https://expressjs.com |
| Mongoose | ^8.5.0 (8.24.11) | Dependency: the nine data models and every database query | MIT | https://mongoosejs.com |
| MongoDB Node.js driver (`mongodb`) | 6.20.0 | Installed by Mongoose: the connection to MongoDB Atlas | Apache-2.0 | https://github.com/mongodb/node-mongodb-native |
| `cors` | ^2.8.5 (2.8.6) | Dependency: allows browser calls only from the front-end address (`CLIENT_ORIGIN`) | MIT | https://github.com/expressjs/cors |
| `morgan` | ^1.10.0 (1.12.1) | Dependency: logs every HTTP request of the API | MIT | https://github.com/expressjs/morgan |
| Inter (font) | Google Fonts, weights 400, 500 and 600 | Loaded in `index.html`: the font of the whole interface | SIL Open Font License 1.1 | https://fonts.google.com/specimen/Inter |
| Node.js | not pinned (the version Render provides) | Runtime of the API, the seed script and the build; its built-in `crypto` module (scrypt) hashes the passwords | MIT | https://nodejs.org |

## Free services

| Service | Plan | Use |
| --- | --- | --- |
| MongoDB Atlas | Free cluster (M0), Frankfurt | The database of the live site |
| Render | Free Static Site and free Web Service | The front-end (https://waqtuk-app.onrender.com) and the API (https://waqtuk.onrender.com/api) |
| GitHub | Free repository | Source code, pull requests and reviews |

## Acknowledgments

We thank the authors and maintainers of React, React Router, Vite, Express, Mongoose, the MongoDB driver, `cors`, `morgan`, the Inter font and Node.js; their licences (MIT, Apache-2.0 and SIL OFL 1.1) allow this use, and their copyright notices stay in the installed packages. We also thank MongoDB Atlas, Render and GitHub for their free plans. The Phase 5 starter kit (data models, shared helpers, sign-in middleware and seed script) was prepared by the team leader with an AI tool (Claude, in the claude.ai web chat), as declared in the Phase 5 AI declaration and in `AI_USAGE.md`. Other AI help is described in section h.
