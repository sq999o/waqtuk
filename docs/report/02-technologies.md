# b. Technologies and Tools

Versions are copied from the root `package.json` and `server/package.json`. Dependency ranges are kept as written; they do not identify the exact installed versions. The Node.js value is the declared engine requirement. Where no version is listed in these files, the table says "not recorded".

| Item | Version | Purpose |
| --- | --- | --- |
| React | ^19.2.0 | Builds the interface using reusable components. |
| React DOM | ^19.2.0 | Renders React components in the browser. |
| React Router | 6.30.6 | Handles navigation between student, mentor and administrator pages. |
| Vite | 8.3.6 | Runs the frontend development server and builds the frontend for deployment. |
| Vite React plugin | 6.2.1 | Adds React support to Vite. |
| Plain CSS with design tokens | not recorded | Styles the layout and components, including responsive layouts and light and dark themes. |
| Node.js | ^20.19.0 \|\| >=22.12.0 (engine requirement; running version not recorded) | Runs the backend server, scripts and development tools. |
| Express | ^4.19.2 | Defines the REST API routes and runs request middleware. |
| Mongoose | ^8.5.0 | Defines database schemas and reads and writes MongoDB documents. |
| MongoDB Atlas | not recorded | Hosts the MongoDB database used by the live application. |
| Render | not recorded | Hosts the frontend static site and backend web service. |
| cors | ^2.8.5 | Configures which frontend origins may access the API through a browser. |
| morgan | ^1.10.0 | Logs HTTP requests to the backend. |
| Node's crypto (scrypt) | not recorded | Provides password hashing with scrypt, random salts and timing-safe comparison. |
| Git | not recorded | Tracks changes and supports branches and merging. |
| GitHub | not recorded | Hosts the repository and supports team collaboration through pull requests. |
| REST Client | not recorded | Sends API requests from the HTTP files to check responses and error cases. |
| AI tools | not recorded | used by each member as declared in AI_USAGE.md |
