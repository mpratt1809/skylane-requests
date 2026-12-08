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
  emailjs: { serviceId: '', templateId: '', publicKey: '' },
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
  //    Blank: Comfort Colors 3023CL Women's Heavyweight Boxy Tee. Color names/swatches are the shirt's;
  //    keep this list matching what your supplier actually has in stock.
  tee: {
    colors: [
      { name: 'Black',       hex: '#161616' },
      { name: 'Ivory',       hex: '#f3eedc' },
      { name: 'Butter',      hex: '#f0dc8e' },
      { name: 'Chalky Mint', hex: '#b7d8c5' },
      { name: 'Orchid',      hex: '#c9b2da' },
      { name: 'Peachy',      hex: '#f2b8a0' }
    ],
    sizes: ['S', 'M', 'L', 'XL', '2XL'],
    styles: [
      { id: 'single',  name: 'Single bloom',  note: 'One hand-painted bloom, placed where you like.' },
      { id: 'cluster', name: 'Cluster',       note: 'A small grouping of blooms.' },
      { id: 'full',    name: 'Full bloom',    note: 'A large, full-coverage bloom design.' }
    ],
    // Shown on the request form. Chest = flat width across the chest, in inches (approximate, from the maker's spec).
    details: [
      'Comfort Colors Women’s Heavyweight Boxy Tee',
      'Boxy fit, slightly cropped — hits around the natural waist',
      '6.1 oz, 100% ring-spun US cotton, garment-dyed',
      'Pre-shrunk, soft and lived-in from the first wear',
      'Each bloom is hand-painted by Sky, so no two tees are exactly alike'
    ],
    sizeChart: [
      { size: 'S',   us: '4–6',   chest: '18¼' },
      { size: 'M',   us: '8–10',  chest: '20¼' },
      { size: 'L',   us: '12–14', chest: '22' },
      { size: 'XL',  us: '16–18', chest: '24' },
      { size: '2XL', us: '20–22', chest: '26' }
    ],
    sizeNote: 'It’s a boxy cut, so it fits roomy. Not sure of your size? Add a note and Sky will help.'
  }
};
