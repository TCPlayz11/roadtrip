# East Coast Boys Roadtrip (v2)

A phone-friendly web app for a 60-day summer road trip: a route map, stop list and budget.

- **Profile**: your name and picture.
- **Map**: the route, a swipeable stop strip, stop list and budget. Each stop holds events with a cover image, title and description.
- **Photos**: upload pictures and tag them to events.

Add it to your Home Screen (Safari: Share, then Add to Home Screen) to use it like an app.

Plain HTML/CSS/JS, no build step. Leaflet is in `vendor/`; map tiles come from OpenStreetMap.
Everything, photos included, is saved only on your own device (not synced or uploaded).

Route lines are straight lines between stops, not driving directions.
