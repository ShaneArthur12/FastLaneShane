# Shane Smith · @fastlaneshane

Mobile-first bio link for Shane Smith, Client Advisor at BMW of Schererville. TikTok visitors can look at featured vehicles and send a short customer-needs note, with an optional trade-in. Submissions are emailed to Shane so he can enter the lead in VinSolutions.

The site is static HTML, CSS, and JavaScript. There is no build step and no server to run in production.

## Preview locally

From this folder:

```bash
python3 -m http.server 47231
```

Open `http://127.0.0.1:47231`. Do not open `index.html` as a file from the desktop. The form sends JSON with `fetch` to Web3Forms, and that works from this local server.

## Where leads go

Every submission is posted to [Web3Forms](https://web3forms.com) with the access key in `js/config.js`:

```js
window.WEB3FORMS_ACCESS_KEY = "0682c8ed-6fd7-4c73-9cec-ec3c35a1fb16";
```

The inbox is configured on that Web3Forms key. This repository does not store an email address. Change the key in `js/config.js` if the form moves to a different Web3Forms inbox.

The page posts JSON to `https://api.web3forms.com/submit`. Empty optional fields are left out. The subject is:

`New @fastlaneshane Lead — Customer Name`

`from_name` is `FastLaneShane Landing Page`. `replyto` is set when the customer includes an email. A honeypot checkbox named `botcheck` is the spam check. Trade photos are not uploaded here. The trade section tells the customer that Shane will text or DM them so they can send photos from their phone.

## Update featured vehicles

Edit the list in `js/inventory.js`. Save and refresh. Each car is one object: year, make, model, color, price (a number — `140540` displays as `$140,540`), `milesLabel`, two `paint` hex colors for the finish swatch, `ink` for the text on that swatch, an optional `image` (a relative path such as `images/car.jpg`), an optional `url` for the dealer listing, an optional `headline`, and `details` bullets.

“Inquire About This Vehicle” scrolls to the form and fills **Vehicle of interest** with the year, make, model, and color.

A card with no `image` shows the color swatch. That swatch is a finish reference, not a photo. Don’t drop in a picture of a different car.

## Publish on GitHub Pages

1. Push this folder to a GitHub repository. `index.html` stays at the repository root (not inside another folder).
2. On GitHub open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Choose branch `main` and folder **`/ (root)`**. Save.
5. After about a minute, GitHub shows the site URL. Put that URL in the TikTok bio for [@fastlaneshane](https://www.tiktok.com/@fastlaneshane).

`.nojekyll` is already in the root so Pages serves the files as-is.

To publish from a `/docs` folder instead, move `index.html`, `thanks.html`, `favicon.svg`, `css/`, `js/`, and `fonts/` into `docs/` and set the Pages folder to `/docs`.

## Publish on Vercel

1. Import the Git repository at [vercel.com/new](https://vercel.com/new).
2. Framework preset: **Other**.
3. Leave the build command empty. There is nothing to compile. Output is the project root.
4. Deploy, then put the Vercel URL in the TikTok bio.

## What Shane receives

Filled fields only, in this order when the customer used them:

- Name, Phone, Email, Preferred Contact, Best Time, ZIP Code
- Vehicle of Interest, Condition, Situation, Purchase Method
- Price Range, Monthly Budget, Total Upfront / Down Payment
- Top Priorities, Annual Miles, EV / Plug-In Charging
- Incentives (one line: loyalty, conquest, corporate / employer, military, business or fleet)
- Trade year, make, model, VIN, mileage, ownership, lender, payment, payoff, lease end, condition notes

This page does not log into the CRM. It only sends the email. Photos of a trade are not attached. Shane follows up by text or DM so the customer can send those from their phone.

## Font

Headlines and body text use [Inter](https://github.com/rsms/inter), shipped in `fonts/` under the SIL Open Font License (`fonts/OFL.txt`).
