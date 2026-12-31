# East Coast Boys Roadtrip (v1)

A phone-friendly web app for a 60-day summer road trip: a route map, stop list and budget.

- **Map**: tap any dot to open that stop and add things to do.
- **Stops**: the loop in order, with days at each stop.
- **Budget**: rough cost per person; change the numbers to fit.

Plain HTML/CSS/JS, no build step. Leaflet is in `vendor/`; map tiles come from OpenStreetMap.
Things to do are saved in the browser on each device (not synced between people).

Route lines are straight lines between stops, not driving directions.
