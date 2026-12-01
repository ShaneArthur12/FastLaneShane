# Shane Smith · @fastlaneshane

Mobile-first bio link for Shane Smith, Client Advisor at BMW of Schererville. TikTok visitors can look at featured vehicles and send a short customer-needs note, with an optional trade-in and photos. Submissions are emailed to Shane so he can enter the lead in VinSolutions.

The site is static HTML, CSS, and JavaScript. There is no build step and no server to run in production.

## Preview locally

From this folder:

```bash
python3 -m http.server 47231
```

Open `http://127.0.0.1:47231`. Do not open `index.html` as a file from the desktop. The form posts to FormSubmit, and that works from a real web address (including this local server).

## Where leads go

Every submission is posted to [FormSubmit](https://formsubmit.co) for the address in `js/config.js`:

```js
window.ADVISOR_EMAIL = "shanesmith@bmwsch.com";
```

That is the only place the inbox is set. Change it there if the mailbox moves. A new address has to be activated once (below). After FormSubmit emails you a private form id, you can paste that id here instead of the plain address.

The form uses `multipart/form-data`. Trade photos are resized in the browser, then sent as email attachments (`attachment`). The message uses FormSubmit’s table template, a honeypot field named `_honey`, and this subject:

`New @fastlaneshane Lead — Customer Name`

Empty optional fields are left out of the email. Reply-To is set when the customer includes an email.

## One-time FormSubmit activation

Do this before putting the link in the TikTok bio. The first submission to a new address does not arrive as a lead.

1. Open the published site (or the local preview).
2. Send a test with your name and phone. A trade photo is worth including once, so you can see the attachment.
3. Check `shanesmith@bmwsch.com`, including spam or junk, for an email from FormSubmit.
4. Click the activation link in that email. You only do this once per address.
5. Submit one more test. You should get a table-style email with the subject above. Photos, if you attached any, are on that same email.

Until that activation click happens, FormSubmit will not deliver customer notes.

Captcha is off (`_captcha` = `false` in `index.html`) so someone on a phone can finish without an extra step. The honeypot is the spam check. If junk mail shows up later, change that hidden value to `true`. Captcha adds a step and is a rough fit for TikTok traffic.

## Update featured vehicles

Edit the list in `js/inventory.js`. Save and refresh. Each car is one object: year, make, model, color, price (a number — `140540` displays as `$140,540`), `milesLabel`, two `paint` hex colors for the finish swatch, `ink` for the text on that swatch, an optional `headline`, and `details` bullets.

“Inquire About This Vehicle” scrolls to the form and fills **Vehicle of interest** with the year, make, model, and color.

The swatch is a color reference, not a photo. Don’t drop in a picture of a different car.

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

Run the FormSubmit activation test on the live URL before sharing it.

## What Shane receives

A table he can read while typing the lead into VinSolutions. Filled fields only, in this order when the customer used them:

- Name, Phone, Email, Preferred Contact, Best Time, ZIP Code
- Vehicle of Interest, Condition, Situation, Purchase Method
- Price Range, Monthly Budget, Total Upfront / Down Payment
- Top Priorities, Annual Miles, EV / Plug-In Charging
- Incentives (one line: loyalty, conquest, corporate / employer, military, business or fleet)
- Trade year, make, model, VIN, mileage, ownership, lender, payment, payoff, lease end, condition notes
- Photo attachments, already compressed

This page does not log into the CRM. It only sends the email.

Customers can send up to 8 photos. The phone resizes them (long edge 1600px or less, JPEG) so the set stays under FormSubmit’s 10MB attachment cap. Guidance on the form: exterior, interior, odometer, or VIN sticker — optional.

## Font

Headlines and body text use [Inter](https://github.com/rsms/inter), shipped in `fonts/` under the SIL Open Font License (`fonts/OFL.txt`).
