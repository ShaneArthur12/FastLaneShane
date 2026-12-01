/* ========== FEATURED VEHICLES ==========
   Add, edit, or remove cars in this list. Save the file and refresh.
   No build step.

   year, make, model, color     Shown on the card and copied into the form
   condition                    Short label, usually "Pre-Owned" or "New"
   price                        Number. 140540 displays as $140,540
   milesLabel                   Exactly what to show, e.g. "12,272 miles"
   paint                        Two hex colors for the finish swatch (not a photo)
   ink                          Text color on that swatch. Light paint needs dark ink.
   headline                     Optional bold line under the price
   details                      Short factual bullets
   inquireLabel                 Optional. Overrides the text written into the form.
   ======================================= */
window.FEATURED_VEHICLES = [
  {
    year: 2026,
    make: "BMW",
    model: "M5 Touring",
    condition: "Pre-Owned",
    color: "Storm Bay Metallic",
    price: 140540,
    milesLabel: "12,272 miles",
    paint: ["#12343c", "#2a6d78"],
    ink: "#f4f6f8",
    headline: "$30K+ in upgrades",
    details: [
      "Carbon body kit",
      "Carbon fiber mirrors",
      "Paint-matched carbon hood",
      "Carbon rear wing",
      "Paint-matched Thule roof box",
      "Modified on top of 700+ hp",
    ],
  },
  {
    year: 2023,
    make: "Porsche",
    model: "Macan",
    condition: "Pre-Owned",
    color: "White",
    price: 38072,
    milesLabel: "47K miles",
    paint: ["#f7f7f5", "#d5dae1"],
    ink: "#1a1c20",
    details: ["Clean Carfax", "2 keys", "Ships to all 48 states"],
  },
];
