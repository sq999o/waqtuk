# d. Source Code Highlights — Dev 2

Fahad Altuwayjiri — 202370250

## 1. CORS from `CLIENT_ORIGIN` and the environment variables

I chose this snippet because it is how the deployed site is configured: every address comes from an environment variable set in Render, and no value is written in the code. In my Phase 6 security review (`docs/SECURITY.md`, section 5) I found that the API allowed every site (`Access-Control-Allow-Origin: *`) and sent `X-Powered-By: Express`. I proposed this change and Hammad applied it in PR #88.

**Source file:** `server/server.js`

```javascript
app.disable("x-powered-by");

// CLIENT_ORIGIN (optional): the address of the front-end, for example https://waqtuk-app.onrender.com.
// When it is set only that site may call the API from a browser; when it is not set every site may (local work).
const clientOrigin = process.env.CLIENT_ORIGIN;
app.use(cors(clientOrigin ? { origin: clientOrigin.split(",").map(o => o.trim()) } : {}));
```

**Source files:** `server/db.js` and `src/api/http.js`

```javascript
const url = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/waqtuk";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";
```

When `CLIENT_ORIGIN` is set, the API answers browsers only from the front-end address. When it is not set, every site is allowed, so local development still works.
`MONGODB_URI` holds the Atlas connection string. It is a secret, so it is set only in Render and never written in Git. Without it, the server uses the local database.
`VITE_API_URL` is read when the front-end is built, so it ends up in the public JavaScript and must never hold a secret.
On the live site, a request with `Origin: https://waqtuk-app.onrender.com` gets that address back in `Access-Control-Allow-Origin`. A request from any other origin gets no such header, so the browser blocks it. Neither answer contains `X-Powered-By`.

## 2. Deleting a category that is still used

I chose this snippet from my catalog routes because it shows one rule checked in the validator and then carried out with database updates.

**Source file:** `server/validators/category.js`

```javascript
  // The target must be another active category that this student can use.
  const target = context.categories.find(c =>
    c.id === context.reassignTo &&
    c.id !== context.categoryId &&
    c.active &&
    (c.type === "default" || c.ownerId === context.ownerId)
  );

  if (!target) return fail(messages.categoryInvalidReassign);
```

**Source file:** `server/routes/catalog.js`

**Endpoint:** `DELETE /api/categories/:id?reassignTo=<category id>`

```javascript
    if (!check.ok) return fail(res, 400, check.error);

    const used = { studentId: req.user.id, categoryId: category.id };

    if (reassignTo) {
      await Activity.updateMany(used, { $set: { categoryId: reassignTo } });
      await Goal.updateMany(used, { $set: { categoryId: reassignTo } });
    }

    await Category.deleteOne({ id: category.id });
```

A student cannot delete a category that their activities or goals still use unless they choose another category with `reassignTo`.
The validator accepts only another active category that the student can use: a default category or one of the student's own.
It also refuses the move if it would give the student two goals for the same category in the same week.
The route then moves only this student's activities and goals with `updateMany`, and deletes the category last, so no record is left pointing to a category that no longer exists.
