# CampusCrave frontend

Campus food delivery prototype (React 19 + Vite). Hash routing, no other runtime libraries.

## Run
    npm install
    npm run dev      # http://localhost:5173
Or just open `CampusCrave.html` (the prebuilt single file) in a browser.

## 3-minute judge demo
1. Log in as **Student**. Point at the live Drop-Zone strip: classmates join and the fee drops 25 → 10 → free.
2. Turn on **Pure veg**, pick a cuisine, add a dish, check out, watch tracking.
3. **Group** tab: join with `BLOCKC24`, "a friend adds food", make yourself host, lock, check out.
4. Top bar → **Restaurant**: your order is in "New". Accept, cook, mark ready.
5. **Delivery**: go online, fill the batch if needed, claim, finish cooking, type the slip code, deliver.
6. **Admin**: dashboard, popular dishes, restaurant performance, open/close a kitchen.
"Reset data" in the top bar restores the starting state before the next judge.

## Data
Everything runs on demo data in `src/store.js`, saved in the browser. The fee tiers, order statuses,
10-order batch and pickup-code step follow the backend's rules.

`src/api.js` has a client for the backend routes, but the screens do **not** call it yet and it has not
been run against a server.

## Before wiring up the backend
- `requirements.txt` ends with the stray line `pip freeze > requirements.txt`, which breaks `pip install`.
- The code imports `pwdlib` and `jwt`; requirements list `passlib` and `python-jose`. Add `pwdlib[argon2]` and `PyJWT`.
- Menu routes are under `/api/v1/menu/...`, not `/restaurants/...` as the API doc says.
- No endpoints list pickup zones or delivery slots, and there is no shared (unplaced) group cart.
- Restaurant order responses do not include the items ordered.
- The pickup code is returned to the rider who then submits it, so it verifies nothing. Show it to the restaurant instead.
