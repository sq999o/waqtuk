// shared/http.js  (FROZEN) - one way to answer with an error, so every slice looks the same.
// Error body: { "error": "exact message" }.   Status codes used: 400, 401, 403, 404.

function fail(res, status, message) {
  return res.status(status).json({ error: message });
}

// For the catch block of a route: a Mongoose or code error becomes a 400 (as in the course).
function failFromException(res, ex) {
  return res.status(400).json({ error: ex.message });
}

module.exports = { fail, failFromException };
