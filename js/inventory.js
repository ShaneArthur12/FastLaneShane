/* ========== FEATURED VEHICLES ==========
   Add, edit, or remove cars in this list. Save the file and refresh.
   No build step.

   year, make, model, color     Shown on the card and copied into the form
   condition                    Short label, usually "Pre-Owned" or "New"
   price                        Number. 140540 displays as $140,540
   milesLabel                   Exactly what to show, e.g. "12,272 miles"
   paint                        Two hex colors for the finish swatch (not a photo)
   ink                          Text color on that swatch. Light paint needs dark ink.
   image                        Optional relative photo, e.g. "images/car.jpg"
   url                          Optional dealer listing. Shown as a link when set.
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
    year: 2025,
    make: "Mercedes-Benz",
    model: "C 300 4MATIC",
    condition: "Pre-Owned",
    color: "Black / AMG Black",
    price: 34434,
    milesLabel: "21,728 miles",
    paint: ["#14161a", "#2a2e36"],
    ink: "#f4f6f8",
    image: "images/2025-mercedes-benz-c300.jpg",
    url: "https://www.bmwofschererville.com/inventory/used-2025-mercedes-benz-c-class-c-300-4matic%C2%AE-4d-sedan-w1kaf4hb0sr241268/",
    headline: "Accident-free",
    details: [
      "Stock P7284A",
      "255 HP turbo",
      "4MATIC AWD",
      "Heated MB-Tex seats",
      "11.9\" MBUX display",
      "Power moonroof",
      "Hands-free trunk",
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
  {
    year: 2022,
    make: "Subaru",
    model: "Forester Wilderness",
    condition: "Pre-Owned",
    color: "Crystal White Pearl / Gray StarTex",
    price: 19983,
    milesLabel: "90,263 miles",
    paint: ["#f4f6f4", "#d5d8dc"],
    ink: "#1a1c20",
    image: "images/2022-subaru-forester-wilderness.jpg",
    url: "https://www.bmwofschererville.com/inventory/used-2022-subaru-forester-wilderness-awd-4d-sport-utility-jf2skamc2nh408961/",
    headline: "Stock 26678A",
    details: [
      "9.2\" ground clearance",
      "X-MODE",
      "Panoramic moonroof",
      "Heated StarTex seats",
      "Starlink navigation",
      "Apple CarPlay",
    ],
  },
];
