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

  // 2) Optional: a Formspree (or similar) endpoint that emails Sky when a request arrives.
  //    Leave '' to skip. Photos are never sent through it.
  notifyUrl: '',

  // 3) Payment handles shown on the quote page (QR codes are in /assets).
  venmo: '',          // e.g. '@your-venmo-handle'  — leave '' to show only the QR
  zelle: '',          // e.g. 'byskylane@gmail.com' or a phone number

  // 4) Business details
  email: 'byskylane@gmail.com',
  instagram: '@byskylane',
  etsy: 'SKYLANEPrints',
  replyWindow: '2 business days',
  depositPct: 50,
  taxRate: 8.25,      // keep equal to the hub's sales tax rate

  // 5) The made-to-order cropped tee (edit freely)
  tee: {
    price: 55,
    shipping: 8,      // flat shipping for a tee
    colors: ['Black', 'Navy', 'Forest green', 'Light blue', 'Purple'],
    sizes: ['S', 'M', 'L', 'XL', '2XL'],
    styles: [
      { id: 'single',  name: 'Single bloom',  note: 'One hand-painted bloom, placed where you like.' },
      { id: 'cluster', name: 'Cluster',       note: 'A small grouping of blooms.' },
      { id: 'full',    name: 'Full bloom',    note: 'A large, full-coverage bloom design.' }
    ]
  }
};
