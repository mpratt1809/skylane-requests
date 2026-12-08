# byskylane request site — setup (about 20 minutes, one time)

What this is: a public, customer-facing site (home, request form with tee builder, private status page)
that is completely separate from your hub. Requests land in their own database; the new `requests.html`
page in the hub is the inbox where you quote, confirm payment, move each order along, and create the Orders entry.

## 1. Make the request database (new Firebase project — NOT skylane-515de)
1. console.firebase.google.com → Add project → name it e.g. `byskylane-requests` (free Spark plan; skip Analytics).
2. Build → **Firestore Database** → Create database → production mode → pick a US region.
3. Firestore → **Rules** → delete what's there, paste everything from `firestore.rules`, **Publish**.
   (Use the Rules Playground tab to try a create/read if you want to double-check them.)
4. Build → **Authentication** → Get started → Sign-in method → turn on **Google**.
5. Authentication → Settings → **Authorized domains** → add `mpratt1809.github.io`
   (add your custom domain here later too).
6. Project settings (gear) → Your apps → **Web app (</>)** → register → copy the `firebaseConfig` block.

## 2. Put the config in two places
- `config.js` (this folder): replace `firebase: null` with the block you copied. Also fill `venmo` / `zelle` handles
  if you want them printed on the quote page (the QR codes are already included), and check the tee colors and sizes.
- `requests.html` (hub): set `INTAKE_CONFIG` to the same block, and `PUBLIC_BASE` to the public site's address (step 3).

## 3. Publish the public site (new GitHub repo)
1. New repo, e.g. `byskylane-requests` (public). Upload everything in this folder **except** the `.md` guides and `firestore.rules`
   (they're harmless but not needed online).
2. Settings → Pages → Deploy from branch → `main` / root. Your site will be at
   `https://mpratt1809.github.io/byskylane-requests/`.
3. Upload the updated `requests.html` to the hub repo (`skylane`) next to `orders.html`.

## 4. Test it end to end
1. Open the public site → submit a test request (add a photo, tick the video box, try tagging).
2. Open the hub → sign in on the home page → **requests**. If it asks to "connect request inbox", click it once.
3. Open the request → write a quote → **Save quote** (tick "email customer" if emails are set up — see `EMAIL-SETUP.md`).
4. Open the customer's status link → you should see the quote and the Venmo/Zelle section → tap **I sent my payment**.
5. Back in the inbox → **payment received** → **start work** → **mark ready** → **mark complete**. The customer's page changes by itself at each step.
6. Try **create order in hub** (after payment) and check Orders for the new ORD number. Delete the test request, and the test order too.

## How a request flows
new → (you quote) → quoted → (customer pays; you confirm) → paid → (start work) → in progress → (mark ready / shipped) → ready → (mark complete) → done. Declined is available before payment. "Create order in hub" can be used any time after payment.

## Paying
Quotes of $500 or less are **paid in full** when accepted (tax and shipping included). Over $500 you set a deposit % in the quote form and the balance is due at delivery, pickup or shipping. Change the $500 line with `fullPayMax` in `config.js` and `FULL_PAY_MAX` in `requests.html`.

## Good to know
- **Prices:** customers never see a price until Sky quotes. The tee's $55 and $8 shipping in `requests.html` are only a starting suggestion in Sky's quote form.
- **Process video:** an optional +$5 checkbox with optional Instagram / TikTok tagging. The $5 is added to the quote automatically and taxed with the rest. Check with your tax advisor whether the video fee is taxable.
- **Shirt:** the tee form is set up for the Target Goodfellow & Co men’s Every Wear tee that Sky crops by hand. Customers pick a first-choice and a backup color. Edit `tee.colors` in `config.js` whenever Target’s colors change.
- **Privacy:** the status link contains a long random id. Anyone with the link can see that one request (including the
  email, phone and address on it) — nobody can list or search others. Photos and the full list need your Google sign-in.
- **Spam:** the form has a hidden honeypot and a short cooldown, but it is a public form. If junk shows up, tell Claude and
  we'll add Firebase App Check / reCAPTCHA.
- **Photos** are shrunk in the browser and stored in the same database (max 4, about 150–300 KB each), so no paid
  Storage plan is needed. Firebase's free-tier limits are generous but not unlimited — check the Usage tab if volume grows.
- **Emails:** see `EMAIL-SETUP.md`.
- **Tax rate:** the hub's rate (8.25%) is used when you save a quote, and the quote remembers that rate.
- When the full byskylane.com replacement is built, this folder is the starting point — same fonts, colors, and pages.
