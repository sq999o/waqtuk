// shared/clean.js  (FROZEN) - removes MongoDB's own fields (_id, __v) so responses look like Phase 4 records.
function clean(doc) {
  const record = doc.toObject ? doc.toObject() : { ...doc };

  delete record._id;
  delete record.__v;

  return record;
}

function cleanAll(docs) {
  return docs.map(clean);
}

module.exports = { clean, cleanAll };
