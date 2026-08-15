# InterHof Prototype — Phase 01 Map

## Primary flow

`Sign in → Choose workspace → Choose Buyer/Seller mode → Dashboard`

## Screens

1. **Sign in** — successful entry and incomplete-form error state.
2. **Workspace selection** — company admin, external buyer, and read-only demo contexts.
3. **Buyer/Seller mode switch** — changes the working lens without changing permissions.
4. **Dashboard** — mode-aware metrics, priority queue, quick actions, and recent activity.
5. **Notifications** — unread, category filters, and notification preference entry point.
6. **Team & permissions** — role definitions, member states, and invitation entry point.
7. **Prototype map** — in-product review index linking to every Phase 01 screen.

## Key product decisions

- A workspace represents one company context; users may belong to several workspaces.
- Buyer and Seller are working modes, not security roles.
- Permissions remain controlled by the member's company role.
- The dashboard prioritizes actions requiring intervention rather than generic analytics.
- Stock search belongs inside Discover Stock and operates only on buyer-visible permitted items.
- Phase 01 uses realistic prototype data only; authentication and persistence are intentionally simulated.

## Covered states

- Valid and incomplete sign-in.
- Active, external, and viewer workspaces.
- Buyer and seller dashboards.
- Workspace switching without signing out.
- Unread and filtered notifications.
- Search results and empty search scopes.
- Active and invited team members.
- Built versus future-module actions, communicated through lightweight prototype feedback.
