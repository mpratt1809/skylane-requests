// ─────────────────────────────────────────────────────────────
// BYSKYLANE request site — settings. Edit this one file.
// ─────────────────────────────────────────────────────────────
window.SLP_CONFIG = {
  // 1) Paste the web-app config of the NEW Firebase project made just for requests
  //    (NOT the hub's skylane-515de project). Leave as null to run in PREVIEW mode,
  //    where requests are saved only in the visitor's own browser.
  firebase: {
    apiKey: "AIzaSyDfAO_QgAnL3Ez0bUV2AcIps0w7eIC4R_U",
    authDomain: "skylane-requests.firebaseapp.com",
    projectId: "skylane-requests",
    storageBucket: "skylane-requests.firebasestorage.app",
    messagingSenderId: "1031833538270",
    appId: "1:1031833538270:web:62bb963872b28b02cc7c4f"
  },
  /* firebase: {
    apiKey: "...", authDomain: "...", projectId: "...",
    storageBucket: "...", messagingSenderId: "...", appId: "..."
  }, */

  // 2) Emails (EmailJS — free plan). Leave the three IDs '' to turn emails off.
  //    Setup steps are in EMAIL-SETUP.md. The same IDs go at the top of the hub's requests.html.
  emailjs: { serviceId: 'service_skylane', templateId: 'template_au73ffj', publicKey: '-OOODMAWbOu-TrW99' },
  notifySky: true,                      // email Sky when a new request comes in
  skyEmail: 'byskylane@gmail.com',      // where those notices go
  hubUrl: 'https://mpratt1809.github.io/skylane/requests.html',

  // 3) Payment handles shown on the quote page (QR codes are in /assets).
  venmo: '',          // e.g. '@your-venmo-handle'  — leave '' to show only the QR
  zelle: '',          // e.g. 'byskylane@gmail.com' or a phone number

  // 4) Business details
  email: 'byskylane@gmail.com',
  instagram: '@byskylane',
  etsy: 'SKYLANEPrints',
  replyWindow: '2 business days',
  fullPayMax: 500,    // orders at or under this are paid in full when the quote is accepted
  videoFee: 5,        // optional "film my piece" add-on

  // 5) The made-to-order cropped tee (edit freely). No prices are shown to customers — Sky quotes each one.
  //    Blank: Target Goodfellow & Co men's Every Wear short sleeve tee, cropped by hand by Sky.
  //    Customers can ask for any color/size; Sky confirms stock (or picks it up at the store).
  //    Color swatches are close matches only — Target renames and rotates colors, so edit this list any time.
  tee: {
    colors: [
      { name: 'Black',        hex: '#161616' },
      { name: 'White',        hex: '#f7f5ef' },
      { name: 'Oatmeal',      hex: '#d8ccb4' },
      { name: 'Gray',         hex: '#9a9a9a' },
      { name: 'Railroad Gray',hex: '#6b6e72' },
      { name: 'Xavier Navy',  hex: '#1f2a44' },
      { name: 'Blue',         hex: '#3f6fb5' },
      { name: 'Aubusson',     hex: '#4a6d8c' },
      { name: 'Light Green',  hex: '#a9cfa0' },
      { name: 'Bold Violet',  hex: '#6a3f9a' },
      { name: 'Old Rose',     hex: '#d9a5a5' },
      { name: 'Orange Crab',  hex: '#e0743c' },
      { name: 'Red Velvet',   hex: '#8b1e2d' },
      { name: 'Canyon Brown', hex: '#8a5a3c' }
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', 'M Tall', 'L Tall', 'XL Tall', '2XL Tall', '3XL Tall'],
    styles: [
      { id: 'single',  name: 'Single bloom',  note: 'One hand-painted bloom, placed where you like.' },
      { id: 'cluster', name: 'Cluster',       note: 'A small grouping of blooms.' },
      { id: 'full',    name: 'Full bloom',    note: 'A large, full-coverage bloom design.' }
    ],
    // Shown on the request form. Chest = body chest the size is made for, in inches (Target men's size chart).
    details: [
      'Goodfellow & Co men’s Every Wear tee: crew neck, short sleeves, standard men’s fit',
      'Soft, lightweight jersey knit. The cotton blend can vary a little by color, so ask Sky if fabric matters to you',
      'Sky crops each tee by hand, so there is no hem and the finished length varies a little from shirt to shirt',
      'Each bloom is hand-painted by Sky, so no two tees are exactly alike',
      'Colors and sizes depend on what is in stock. If your first choice is sold out, Sky uses your backup color, or checks with you first'
    ],
    sizeChart: [
      { size: 'XS',  chest: '34–35' },
      { size: 'S',   chest: '36–37' },
      { size: 'M',   chest: '38–40' },
      { size: 'L',   chest: '42–44' },
      { size: 'XL',  chest: '46–48' },
      { size: '2XL', chest: '50–52' },
      { size: '3XL', chest: '54–56' }
    ],
    sizeNote: 'Chest sizes are Target’s men’s chart, in inches, measured around the body. Tall sizes have the same chest as the regular size. Because Sky crops the length, it is the chest that matters. Between sizes, or want it roomier? Add a note and Sky will help. Wash cold and hang or tumble on low to limit shrinking.'
  }
};
