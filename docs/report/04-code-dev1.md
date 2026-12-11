# d. Source Code Highlights — Dev 1

Hammad Albalawi — 202340110 (activities, dashboard, calendar, reports)

## 1. No double-booking: the overlap check

I chose this snippet because it is the rule that makes the activity log trustworthy: a student cannot record two things at the same time. It runs on the server for every new or edited activity, so the same rule holds for every page that can save an activity.

**Source file:** `server/validators/activity.js` (lines 77 to 98, inside `validateActivity`)

```javascript
  for (const other of context.activities) {
    if (a.start < other.end && a.end > other.start) {

      const d = new Date(other.start);

      const date = d.toLocaleDateString('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        timeZone: 'UTC'
      });

      const startTime = other.start.slice(11, 16);
      const endTime = other.end.slice(11, 16);

      return {
        ok: false,
        error: `${messages.activityOverlap} (${date}, ${startTime}–${endTime}).`
      };
    }
  }
```

Two time ranges overlap when each one starts before the other ends: `new.start < other.end && new.end > other.start`. This works with plain string comparison because every time is stored as `YYYY-MM-DDTHH:mm`, so text order is time order and there are no time-zone shifts. The loop runs over the student's own other activities only, and the first clash is returned with its day and time, for example "This time overlaps an existing activity (Sat, 7 Nov, 09:00–10:30).", so the page can show the error under the field it is about.

## 2. One request, one dashboard: totals, comparison and percentages

I chose this snippet because the dashboard is the main screen of the application and all its numbers are calculated on the server, in one request, with the same helpers that the reports page uses.

**Source file:** `server/routes/activity.js`, route `GET /api/dashboard` (lines 225 to 231 and 258 to 268)

```javascript
    const range = getPeriodRange(period, numberOffset);
    const previous = getPreviousRange(period, numberOffset);

    const activities = await Activity.find({
      studentId: req.user.id
    });

// ... totals, previous period, comparison and goal summary (lines 232 to 257) ...

    const percents = percentages(
      activeCategories.map(c => totals[c.id])
    );

    const byCategory = activeCategories.map((c, index) => ({
      categoryId: c.id,
      minutes: totals[c.id],
      percent: percents[index]
    }));

    const topId = topCategoryId(totals, categories);
```

The route only reads the period and the offset from the page. It loads the signed-in student's activities (`studentId: req.user.id`, so nobody sees another student's data), sums the minutes per category, compares the total with the previous period of the same length, and turns the category totals into whole-number percentages with `percentages` from `server/shared/stats.js`. That function uses the largest remainder method: it rounds every share down and gives the missing points to the largest fractions, so the shares always add up to exactly 100%. The answer contains everything the donut chart, the bars and the goal summary need, and the page does no calculation of its own.
