# Pharmint.my storefront (rebuild)

A new storefront for pharmint.my, written against the existing Medusa backend at `api.pharmint.my`.
The backend, products, prices and admin are unchanged.

Status: first slice. What has and has not been checked:

- Checked against the live backend (7 Dec 2026): the catalogue code in `lib/medusa.ts`
  (store listing, sorting, paging, category, collection, search, single product, prices,
  quote-only tag) and the cart calls (create, add, change quantity, remove).
- Checked: every source file parses.
- Not done: `npm install`, `npm run build` and viewing the pages in a browser. The code was
  written where packages could not be installed, so expect small fixes on the first build.

## How this backend's product list behaves

`GET /store/products` applies filters but ignores `limit`, `offset`, `order` and `fields`:
it always returns the first 50 matches, without prices or categories. `lib/medusa.ts`
works around this by reading the full list in creation-date slices, sorting and paging in
the storefront, and fetching price and category for the visible products one at a time.
The first uncached view of a listing page makes about 35 backend calls; results are cached
(lists 5 minutes, products 1 minute). If the backend list is fixed later, `listProducts`
can be reduced to a single call.

## What is in it

- Home, store, category, collection, search and product pages, all in Malay
- Prices on listing cards; first row of images loads straight away
- Quote-only products: any product tagged `quote-only` in the Medusa admin shows
  "Minta Sebut Harga" instead of a price and cannot be added to the cart or ordered
  (checked on the server)
- Cart: add, change quantity, remove
- Business accounts: register, sign in, sign out, order and quote history
- Checkout for signed-in buyers: address, shipping method, order placed with the backend's
  manual payment provider (no card is taken; payment is by invoice)
- Quote requests: a signed-in buyer sends the cart to `/store/quotes`; otherwise an email
  to info@pharmint.my with the items filled in
- Old `/my/products/product-NNNN` and other `/my/...` addresses redirect to the new ones
  (`lib/old-product-handles.json`)
- About, Contact and FAQ text carried over from the previous site
- One H1 per page; page titles end in "| Pharmint" once

## Not built yet

- Password reset
- Online card payment
- Product reviews
- Analytics
- Sitemap

## Run it

1. `npm install`
2. Copy `.env.example` to `.env.local` and set `MEDUSA_PUBLISHABLE_KEY`
   (Medusa admin > Settings > Publishable API Keys)
3. `npm run dev`, then open http://localhost:8000

## Deploy

1. Put this folder in a Git repository and import it into Vercel (or another Next.js host).
2. Add the variables from `.env.example` in the project settings.
3. Check the preview address the host gives you.
4. Point pharmint.my at the new project only once the preview is approved.

All calls to the backend are made from the server, so the backend's list of allowed
web addresses (CORS) does not need to change.

## Where things are

- `lib/medusa.ts`: every call to the backend, plus price formatting and the quote-only rule
- `lib/cart.ts`: cart actions
- `lib/auth.ts`: register, sign in, sign out
- `lib/checkout.ts`: place order, request quote, order and quote lists
- `lib/strings.ts`: all interface text, in Malay
- `app/(site)/...`: one folder per page
- `components/ProductGrid.tsx`: product cards, grids, sorting and paging
