# Architecture rules

- Trip-panel outbound links are built only in `src/lib/affiliate.ts`, with partner IDs read from `VITE_*` env vars. Why: one editable place for URL parameters, and no hardcoded IDs.
- `src/lib/affiliates.ts` (plural) serves only the older `PlanYourTripDialog` cards; new trip surfaces use `src/lib/affiliate.ts` + `components/trip/PlanTripPanel`. Why: avoids two link builders drifting on the same surface.
- Every trip-panel outbound link logs to `outbound_clicks` via `trackOutboundClick` with the same label that is in the URL, fire-and-forget. Why: click counts must reconcile with partner dashboards without ever blocking navigation.
- Trip destinations come from `useTripClusters` (react-query), which filters to visitable clusters with verified locations. Why: surfaces must agree on which titles are bookable.
