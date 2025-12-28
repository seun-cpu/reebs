// server/localSpots.js
// Curated urban spots for Reebs Smart-Plan
// Shape is designed to match index.js -> getLocalEventsForLocation
// Fields:
//  - id: stable slug
//  - name: display name
//  - city: major city / town
//  - approxPrice: rough per-person spend (USD)
//  - category: "Brunch" | "Restaurant" | "Dessert" | "Activity" | "Nightlife" | "Bar"
//  - kind: "food" | "activity" | "nightlife"
//  - vibe: array of tags used for mood matching
//  - description: short description (optional)

export const LOCAL_SPOTS = [
  /* ------------------------- BRUNCH / BREAKFAST ------------------------- */
  {
    "id": "union-square-donuts",
    "name": "Union Square Donuts",
    "city": "Somerville",
    "approxPrice": 15,
    "category": "Brunch",
    "kind": "food",
    "vibe": [
      "Donuts",
      "Casual",
      "Brunch"
    ],
    "description": "Creative donuts and coffee in a bright, low-key Somerville spot.",
    "lat": 42.3935133,
    "lng": -71.0804561
  },
  {
    "id": "friendly-toast-boston",
    "name": "The Friendly Toast",
    "city": "Boston",
    "approxPrice": 25,
    "category": "Brunch",
    "kind": "food",
    "vibe": [
      "Brunch",
      "Retro",
      "Comfort Food"
    ],
    "description": "Loud, retro diner energy with big portions and all-day brunch.",
    "lat": 42.3484832,
    "lng": -71.0732342
  },
  {
    "id": "family-affair-boston",
    "name": "Family Affair Restaurant",
    "city": "Boston",
    "approxPrice": 25,
    "category": "Brunch",
    "kind": "food",
    "vibe": [
      "Soul Food",
      "Brunch",
      "Neighborhood"
    ],
    "description": "Soul food brunch and plates in a warm neighborhood setting.",
    "lat": 42.3358194,
    "lng": -71.0742399
  
  },
  {
    "id": "broadway-south-boston",
    "name": "The Broadway",
    "city": "Boston",
    "approxPrice": 30,
    "category": "Brunch",
    "kind": "food",
    "vibe": [
      "Brunch",
      "Drinks",
      "Southie"
    ],
    "description": "Southie hotspot for boozy brunch, comfort food, and big groups.",
    "lat": 42.3424186,
    "lng": -71.0556849
  },
  {
    "id": "rail-stop-brighton",
    "name": "Rail Stop Restaurant & Bar",
    "city": "Brighton",
    "approxPrice": 35,
    "category": "Brunch",
    "kind": "food",
    "vibe": [
      "Brunch",
      "American",
      "Drinks"
    ],
    "description": "Upscale American brunch and cocktails steps from Boston Landing.",
    "lat": 42.3570967,
    "lng": -71.1433735
  },
  {
    "id": "donut-villa-cambridge",
    "name": "Donut Villa Diner",
    "city": "Cambridge",
    "approxPrice": 20,
    "category": "Brunch",
    "kind": "food",
    "vibe": [
      "Diner",
      "Brunch",
      "Casual"
    ],
    "description": "Classic diner vibes with oversized donuts and brunch plates.",
    "lat": 42.3658548,
    "lng": -71.1035519
  },
  {
    "id": "ball-square-cafe",
    "name": "Ball Square Cafe",
    "city": "Somerville",
    "approxPrice": 20,
    "category": "Brunch",
    "kind": "food",
    "vibe": [
      "Breakfast",
      "Neighborhood",
      "Brunch"
    ],
    "description": "Neighborhood breakfast spot known for big portions and a steady line.",
    "lat": 42.3998796,
    "lng": -71.1125057
  },
  {
    "id": "cafe-luna-cambridge",
    "name": "Cafe Luna",
    "city": "Cambridge",
    "approxPrice": 22,
    "category": "Brunch",
    "kind": "food",
    "vibe": [
      "Brunch",
      "Cozy",
      "Cafe"
    ],
    "description": "Cozy Cambridge cafe with one of the city’s favorite brunch menus.",
    "lat": 42.3628922,
    "lng": -71.094241
  },
  {
    "id": "walnut-grille",
    "name": "Walnut Grille",
    "city": "Newton",
    "approxPrice": 35,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Vegetarian",
      "Dinner",
      "Chill"
    ],
    "description": "Plant-forward, vegetarian comfort food in a relaxed Newton setting.",
    "lat": 42.3216212,
    "lng": -71.2063876

  
  },
  {
    "id": "bovas-bakery",
    "name": "Bova’s Bakery",
    "city": "Boston",
    "approxPrice": 12,
    "category": "Dessert",
    "kind": "food",
    "vibe": [
      "Bakery",
      "Late Night",
      "North End"
    ],
    "description": "24-hour North End bakery for late-night cannoli and snacks.",
    "lat": 42.3651955,
    "lng": -71.0555868
  },
  {
    "id": "rinas-pizzeria",
    "name": "Rina’s Pizzeria & Cafe",
    "city": "Boston",
    "approxPrice": 18,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Pizza",
      "Casual",
      "North End"
    ],
    "description": "Counter-service pizza and slices in the heart of the North End.",
    "lat": 42.3648818,
    "lng": -71.0531892
  },
  {
    "id": "alba-quincy",
    "name": "ALBA Restaurant & Roofdeck",
    "city": "Quincy",
    "approxPrice": 55,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Steakhouse",
      "Seafood",
      "Rooftop"
    ],
    "description": "Steak, seafood, and a lively rooftop scene on Quincy’s main strip.",
 "lat": 42.2503644,
"lng": -71.0020527

 
  },
  {
    "id": "island-style-boston",
    "name": "Island Style",
    "city": "Boston",
    "approxPrice": 30,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Caribbean",
      "Comfort Food",
      "Neighborhood"
    ],
    "description": "Caribbean comfort plates with generous portions and neighborhood energy.",
   "lat": 42.3274198,
    "lng": -71.0838594

  },
  {
    "id": "fox-and-the-knife",
    "name": "Fox & The Knife",
    "city": "Boston",
    "approxPrice": 45,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Italian",
      "Pasta",
      "Date Night"
    ],
    "description": "Modern Italian spot with house-made pasta and strong date-night energy.",
    "lat": 42.3426613,
    "lng": -71.0565479
  },
  {
    "id": "contessa-boston",
    "name": "Contessa",
    "city": "Boston",
    "approxPrice": 65,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Rooftop",
      "Italian",
      "Date Night"
    ],
    "description": "Glassy rooftop restaurant with luxe Italian plates and city views.",
    "lat": 42.3528214,
    "lng": -71.0714858
  },
  {
    "id": "mooo-steakhouse",
    "name": "Mooo.... Steakhouse",
    "city": "Boston",
    "approxPrice": 70,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Steakhouse",
      "Special Occasion"
    ],
    "description": "High-end steakhouse built for celebrations and long dinners.",
    "lat": 42.3587164,
    "lng": -71.0668199
    
  },
  {
    "id": "zuma-boston",
    "name": "Zuma Boston",
    "city": "Boston",
    "approxPrice": 70,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Japanese",
      "High-End",
      "Sushi"
    ],
    "description": "Upscale Japanese restaurant with sushi, robata, and a sleek bar scene.",
    "lat": 42.3458183,
    "lng": -71.0841108
  },
  {
   id: "o-ya-boston",
  name: "O Ya",
  city: "Boston",
  approxPrice: 90,
  category: "Restaurant",
  kind: "food",
  vibe: ["Omakase", "Japanese", "Fine Dining"],
  description: "Intimate omakase-style Japanese tasting menu with serious wow factor.",
  lat: 42.3522712,
  lng: -71.0583534
  },
  {
    "id": "krasi-boston",
    "name": "Krasi",
    "city": "Boston",
    "approxPrice": 45,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Greek",
      "Wine Bar",
      "Date Night"
    ],
    "description": "Greek wine bar with shareable plates and a tight, buzzy dining room.",
    "lat": 42.3486892,
    "lng": -71.0840674
  },
  {
    "id": "fugakyu-brookline",
    "name": "Fugakyu",
    "city": "Brookline",
    "approxPrice": 40,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Japanese",
      "Sushi",
      "Classic"
    ],
    "description": "Classic Brookline sushi house with private booths and a deep menu.",
    "lat": 42.3429473,
    "lng": -71.1193538
  },
  {
    "id": "omori-izakaya",
    "name": "Omori Izakaya",
    "city": "Boston",
    "approxPrice": 35,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Japanese",
      "Izakaya",
      "Casual"
    ],
    "description": "Casual Japanese izakaya for skewers, small plates, and drinks.",
  "lat": 42.3501473,
    "lng": -71.1318148

  },
  {
    "id": "hunters-kitchen-bar",
    "name": "Hunter’s Kitchen & Bar",
    "city": "Boston",
    "approxPrice": 35,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Southern",
      "Comfort Food",
      "Vibes"
    ],
    "description": "Southern-inspired comfort food with strong cocktails and loud energy.",
  "lat": 42.3373051,
  "lng": -71.0478354

  },
  {
    "id": "ruka-boston",
    "name": "Ruka",
    "city": "Boston",
    "approxPrice": 45,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Nikkei",
      "Peruvian",
      "Lively"
    ],
    "description": "Nikkei-style Peruvian-Japanese mashup in a moody downtown dining room.",
    "lat": 42.3544882,
    "lng": -71.0617394
  },
  {
    "id": "french-quarter-boston",
    "name": "French Quarter",
    "city": "Boston",
    "approxPrice": 40,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "New Orleans",
      "Cocktails",
      "Vibes"
    ],
    "description": "New Orleans-inspired plates and cocktails with live energy in the room.",
    "lat": 42.3538949,
    "lng": -71.0623015
  },
  {
    "id": "via-cannuccia",
    "name": "Via Cannuccia",
    "city": "Boston",
    "approxPrice": 35,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Italian",
      "Neighborhood",
      "Cozy"
    ],
    "description": "Small, cozy Italian spot that feels like a neighborhood secret.",
  "lat": 42.2908457,
  "lng": -71.062989

  },
  {
    "id": "rinos-eastie",
    "name": "Rino’s Place",
    "city": "Boston",
    "approxPrice": 30,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Italian",
      "East Boston",
      "Hearty"
    ],
    "description": "Hearty, old-school Italian in Eastie with famously large portions.",
    "lat": 42.3782956,
    "lng": -71.0321356
  },
  {
    "id": "gaslight-boston",
    "name": "Gaslight Brasserie",
    "city": "Boston",
    "approxPrice": 40,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "French",
      "Brasserie",
      "Date Night"
    ],
    "description": "French brasserie feel with bistro classics and a warm, dim-lit room.",
    "lat": 42.3409422,
    "lng": -71.0673326
  },
  {
    "id": "doms-malden",
    "name": "Dom’s Sausage Company",
    "city": "Malden",
    "approxPrice": 20,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Butcher",
      "Sandwiches",
      "Takeout"
    ],
    "description": "Old-school butcher shop known for marinated steak tips and sandwiches.",
  "lat": 42.4272074,
  "lng": -71.0752114

  },
  {
    "id": "porto-boston",
    "name": "Porto",
    "city": "Boston",
    "approxPrice": 50,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Mediterranean",
      "Patio",
      "Date Night"
    ],
    "description": "Mediterranean-inspired plates with a strong patio game near Back Bay.",
    "lat": 42.3482441,
    "lng": -71.0804749
  },
  {
    "id": "coquette-boston",
    "name": "Coquette",
    "city": "Boston",
    "approxPrice": 55,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "French",
      "Seaport",
      "Date Night"
    ],
    "description": "Playful French coastal restaurant with bold décor in the Seaport.",
  "lat": 42.3457025,
  "lng": -71.0410048

  },
  
  {
    "id": "baleia-boston",
    "name": "Baleia",
    "city": "Boston",
    "approxPrice": 45,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Portuguese",
      "Seafood",
      "Cozy"
    ],
    "description": "Portuguese-leaning plates with seafood and natural light-filled vibes.",
  "lat": 42.347198,
  "lng": -71.0667804

  },
  {
    "id": "umbria-boston",
    "name": "Umbria",
    "city": "Boston",
    "approxPrice": 60,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Italian",
      "Steakhouse",
      "Downtown"
    ],
    "description": "Downtown Italian steakhouse with a clubby, late-night energy upstairs.",
  "lat": 42.3530151,
  "lng": -71.0609029


  },
  {
    "id": "ciao-roma-boston",
    "name": "Ciao Roma",
    "city": "Boston",
    "approxPrice": 40,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Italian",
      "Pasta",
      "Classic"
    ],
    "description": "North End Italian restaurant offering classic pasta dishes and cozy trattoria vibes.",
  "lat": 42.3637393,
  "lng": -71.0550139

  },
  {
    "id": "strip-by-strega-boston",
    "name": "Strip by Strega",
    "city": "Boston",
    "approxPrice": 65,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Steakhouse",
      "Italian",
      "High-End"
    ],
    "description": "Upscale steakhouse-meets-Italian concept with a dramatic dining room and cocktails.",
  "lat": 42.3509138,
  "lng": -71.0679001

  
  },
  {
    "id": "teatro-boston",
    "name": "Teatro",
    "city": "Boston",
    "approxPrice": 45,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Italian",
      "Date Night",
      "Theater District"
    ],
    "description": "Italian-inspired small plates and pastas in a sleek room steps from Boston’s theaters.",
  "lat": 42.3527418,
  "lng": -71.0656469

  },
  {
    "id": "taqueria-jalisco-east-boston",
    "name": "Taqueria Jalisco",
    "city": "Boston",
    "approxPrice": 18,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Mexican",
      "Tacos",
      "Neighborhood"
    ],
    "description": "No-frills East Boston taqueria with solid tacos and everyday prices.",
  "lat": 42.3786422,
  "lng": -71.0304124

  
  },
  {
    "id": "loco-taqueria",
    "name": "Loco Taqueria & Oyster Bar",
    "city": "Boston",
    "approxPrice": 30,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Tacos",
      "Drinks",
      "Southie"
    ],
    "description": "Southie staple for tacos, margaritas, and weekend-night noise.",
    "lat": 42.3370536,
    "lng": -71.0477128
  },
  {
    "id": "bartaco-boston",
    "name": "bartaco",
    "city": "Boston",
    "approxPrice": 28,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Tacos",
      "Casual",
      "Cocktails"
    ],
    "description": "Beachy-chic taco spot with small plates and shareable cocktails.",
    "lat": 42.3508439,
    "lng": -71.0476148
  },
  {
    "id": "lolita-boston",
    "name": "Lolita",
    "city": "Boston",
    "approxPrice": 40,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Mexican",
      "Margaritas",
      "Moody"
    ],
    "description": "Dark, dramatic Mexican-inspired space with big margaritas and bites.",
    "lat": 42.350238,
    "lng": -71.0512763
  },
  {
    "id": "naco-taco-cambridge",
    "name": "Naco Taco",
    "city": "Cambridge",
    "approxPrice": 25,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Tacos",
      "Patio",
      "Casual"
    ],
    "description": "Casual taco counter with a patio and good drinks for small groups.",
    "lat": 42.3623342,
    "lng": -71.0981162
  },
  {
    "id": "puro-ceviche-bar",
    "name": "PURO Ceviche Bar",
    "city": "Boston",
    "approxPrice": 35,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Seafood",
      "Ceviche",
      "Cocktails"
    ],
    "description": "Seafood-forward ceviche bar with bright flavors and coastal energy.",
    "lat": 42.3492309,
    "lng": -71.0831297
  },
  {
    "id": "la-posada-boston",
    "name": "La Posada Restaurant & Tequila Bar",
    "city": "Boston",
    "approxPrice": 30,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Mexican",
      "Tequila",
      "Vibes"
    ],
    "description": "Mexican plates and an expansive tequila list in a lively room.",
  "lat": 42.3409822,
  "lng": -71.0715675

  
  },
  {
    "id": "toca-chida-boston",
    "name": "Toca Chida",
    "city": "Boston",
    "approxPrice": 40,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Mexican",
      "Trendy",
      "Cocktails"
    ],
    "description": "Trendy Mexican restaurant built for photos, drinks, and groups.",
  "lat": 42.3515369,
  "lng": -71.0444966

  
  },
  {
    "id": "tulum-somerville",
    "name": "Tulum",
    "city": "Somerville",
    "approxPrice": 30,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Mexican",
      "Casual",
      "Tacos"
    ],
    "description": "Casual neighborhood Mexican spot known for tacos, cocktails, and relaxed energy.",
  "lat": 42.3894548,
  "lng": -71.0996063

  },
  {
    "id": "dumpling-daughter-brookline",
    "name": "Dumpling Daughter",
    "city": "Brookline",
    "approxPrice": 22,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Dumplings",
      "Casual",
      "Comfort"
    ],
    "description": "Casual dumpling shop serving noodles, buns, and crispy comfort food.",
  "lat": 42.3414008,
  "lng": -71.1217751
 
  },
  {
    "id": "purple-shell-boston",
    "name": "Purple Shell",
    "city": "Boston",
    "approxPrice": 30,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Asian",
      "Seafood",
      "Cozy"
    ],
    "description": "Compact Asian spot with seafood-leaning plates and cozy ambiance.",
  "lat": 42.3325604,
  "lng": -71.0567897

  
  },
  {
    "id": "sojuba-boston",
    "name": "SOJUBA",
    "city": "Boston",
    "approxPrice": 28,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Korean",
      "Soju",
      "Late Night"
    ],
    "description": "Korean bar food, soju, and late-night energy near campus crowds.",
    "lat": 42.3452714,
    "lng": -71.0963611
  },
  {
    "id": "karma-burlington",
    "name": "Karma Restaurant",
    "city": "Burlington",
    "approxPrice": 35,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Sushi",
      "Lounge",
      "Modern"
    ],
    "description": "Modern sushi and Asian fusion in a sleek suburban lounge space.",
    "lat": 42.4829096,
    "lng": -71.2148435
  },
  {
    "id": "japanese-south-bay",
    "name": "Japanese South Bay",
    "city": "Boston",
    "approxPrice": 28,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Japanese",
      "Casual",
      "Mall"
    ],
    "description": "Casual Japanese spot in South Bay for sushi, bowls, and quick bites.",
  "lat": 42.3283957,
  "lng": -71.0622482

  
  },
  {
    "id": "bbq-quincy",
    "name": "Korean BBQ Quincy",
    "city": "Quincy",
    "approxPrice": 35,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Korean BBQ",
      "Groups",
      "Grill"
    ],
    "description": "Tabletop Korean BBQ built for groups and long, smoky dinners.",
    "lat": 42.2443929,
    "lng": -71.0035862
  },
  {
    "id": "bright-star-filipino",
    "name": "Bright Star Filipino",
    "city": "Boston",
    "approxPrice": 25,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Filipino",
      "Comfort Food",
      "Casual"
    ],
    "description": "Filipino comfort plates and rice dishes in a low-key setting.",
  "lat": 42.310216,
  "lng": -71.0620958

  
  },
  {
    "id": "crackd-andover",
    "name": "Crack’d",
    "city": "Andover",
    "approxPrice": 20,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Breakfast",
      "Sandwiches",
      "Casual"
    ],
    "description": "Casual breakfast and sandwich shop focused on egg sandwiches and coffee.",
    "lat": 42.6484518,
    "lng": -71.1836104
  },
  {
    "id": "flip-the-bird-beverly",
    "name": "Flip The Bird",
    "city": "Beverly",
    "approxPrice": 20,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Fried Chicken",
      "Casual",
      "Takeout"
    ],
    "description": "Crispy fried chicken sandwiches and sides with a fast-casual feel."
  },
  {
    "id": "smoke-shop-somerville",
    "name": "The Smoke Shop BBQ",
    "city": "Somerville",
    "approxPrice": 30,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "BBQ",
      "Casual",
      "Drinks"
    ],
    "description": "BBQ plates, whiskey, and sports in a fun, slightly rowdy room.",
    "lat": 42.3923694,
    "lng": -71.0786416
  },
  {
    "id": "aceituna-grill-boston",
    "name": "Aceituna Grill",
    "city": "Boston",
    "approxPrice": 18,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Mediterranean",
      "Fast-Casual",
      "Bowls"
    ],
    "description": "Build-your-own Mediterranean bowls and plates for a quick, filling meal.",
    "lat": 42.355079,
    "lng": -71.055369
  },
  {
    "id": "greco-boston",
    "name": "GreCo",
    "city": "Boston",
    "approxPrice": 18,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Greek",
      "Street Food",
      "Casual"
    ],
    "description": "Greek street food—gyros, fries, and pita—made to grab and go.",
    "lat": 42.3521915,
    "lng": -71.0429109
  },
  {
    "id": "cafe-luna-second",
    "name": "Johnny’s Luncheonette",
    "city": "Newton",
    "approxPrice": 22,
    "category": "Brunch",
    "kind": "food",
    "vibe": [
      "Brunch",
      "Diner",
      "Retro"
    ],
    "description": "Retro-style diner serving big breakfast plates and milkshakes.",
    "lat": 42.3309285,
    "lng": -71.1932373
  },
  {
    "id": "honeycomb-creamery",
    "name": "Honeycomb Creamery",
    "city": "Cambridge",
    "approxPrice": 10,
    "category": "Dessert",
    "kind": "food",
    "vibe": [
      "Ice Cream",
      "Local",
      "Cute"
    ],
    "description": "Small-batch ice cream shop with seasonal flavors and a neighborhood feel.",
    "lat": 42.3831991,
    "lng": -71.119797
  },
  {
    "id": "sweet-waffles-boba",
    "name": "Sweet Waffles & Boba",
    "city": "Boston",
    "approxPrice": 12,
    "category": "Dessert",
    "kind": "food",
    "vibe": [
      "Boba",
      "Dessert",
      "Instagrammable"
    ],
    "description": "Dessert shop specializing in bubble waffles, ice cream, and boba tea.",
    "lat": 42.351533,
    "lng": -71.060972
  },
  {
    "id": "lime-red-tea-house",
    "name": "LimeRed Tea House",
    "city": "Boston",
    "approxPrice": 12,
    "category": "Dessert",
    "kind": "food",
    "vibe": [
      "Bubble Tea",
      "Dessert",
      "Hangout"
    ],
    "description": "Bubble tea and snacks in a casual space great for a quick link-up.",
    "lat": 42.350993,
    "lng": -71.060018
  },
  {
    "id": "caffe-bene-boston",
    "name": "Caffè Bene",
    "city": "Boston",
    "approxPrice": 15,
    "category": "Dessert",
    "kind": "food",
    "vibe": [
      "Coffee",
      "Dessert",
      "Waffles"
    ],
    "description": "Cafe chain with waffles, coffee, and late-night study vibes.",
    "lat": 42.3423715,
    "lng": -71.0848027
  },
  {
    "id": "revival-cafe-somerville",
    "name": "Revival Cafe",
    "city": "Somerville",
    "approxPrice": 12,
    "category": "Dessert",
    "kind": "food",
    "vibe": [
      "Coffee",
      "Bakery",
      "Cafe"
    ],
    "description": "Bright cafe with coffee, pastries, and laptop-friendly seating.",
    "lat": 42.3934579,
    "lng": -71.1205137
  },
  {
    "id": "christinas-cambridge",
    "name": "Christina’s Ice Cream",
    "city": "Cambridge",
    "approxPrice": 10,
    "category": "Dessert",
    "kind": "food",
    "vibe": [
      "Ice Cream",
      "Local",
      "Classic"
    ],
    "description": "Cambridge institution for small-batch ice cream and inventive flavors.",
    "lat": 42.3735276,
    "lng": -71.0984054
  },
  {
    "id": "stage-karaoke",
    "name": "Stage Karaoke",
    "city": "Boston",
    "approxPrice": 30,
    "category": "Activity",
    "kind": "activity",
    "vibe": [
      "Karaoke",
      "Night Out",
      "Groups"
    ],
    "description": "Private-room karaoke lounge built for groups and late nights.",
    "lat": 42.3528052,
    "lng": -71.1317464
  },
  {
    "id": "muse-paintbar-dedham",
    "name": "Muse Paintbar",
    "city": "Dedham",
    "approxPrice": 40,
    "category": "Activity",
    "kind": "activity",
    "vibe": [
      "Paint Night",
      "Drinks",
      "Creative"
    ],
    "description": "Guided paint sessions with drinks and music for date nights or groups.",
    "lat": 42.243462,
    "lng": -71.176213

  },
  {
    "id": "a4cade-cambridge",
    "name": "A4cade",
    "city": "Cambridge",
    "approxPrice": 35,
    "category": "Activity",
    "kind": "activity",
    "vibe": [
      "Arcade",
      "Bar",
      "Nostalgia"
    ],
    "description": "Hidden arcade bar behind a restaurant with games, drinks, and neon.",
  "lat": 42.3642991,
  "lng": -71.1011222

  },
  {
    "id": "time-out-market-boston",
    "name": "Time Out Market Boston",
    "city": "Boston",
    "approxPrice": 30,
    "category": "Activity",
    "kind": "activity",
    "vibe": [
      "Food Hall",
      "Casual",
      "Groups"
    ],
    "description": "Food hall packed with multiple vendors, drinks, and open seating.",
    "lat": 42.3440365,
    "lng": -71.1024687
  },
  {
    "id": "bow-market-somerville",
    "name": "Bow Market",
    "city": "Somerville",
    "approxPrice": 25,
    "category": "Activity",
    "kind": "activity",
    "vibe": [
      "Shops",
      "Food",
      "Drinks"
    ],
    "description": "Outdoor courtyard of small shops, bars, and snacks in Somerville.",
    "lat": 42.3809272,
    "lng": -71.0983499
  },
  {
    "id": "hub-hall-boston",
    "name": "Hub Hall",
    "city": "Boston",
    "approxPrice": 30,
    "category": "Activity",
    "kind": "activity",
    "vibe": [
      "Food Hall",
      "Pre-Game",
      "North Station"
    ],
    "description": "Indoor food hall attached to TD Garden, ideal for pre-game hangs.",
    "lat": 42.3657437,
    "lng": -71.0620728
  },
  {
    "id": "colonnade-rooftop-pool",
    "name": "Rooftop Pool at The Colonnade",
    "city": "Boston",
    "approxPrice": 35,
    "category": "Activity",
    "kind": "activity",
    "vibe": [
      "Pool",
      "Rooftop",
      "Summer"
    ],
    "description": "Seasonal rooftop pool with loungers, city views, and a summer crowd.",
    "lat": 42.345895,
    "lng": -71.082020

  },
  {
    "id": "tall-ship-boston",
    "name": "The Tall Ship",
    "city": "Boston",
    "approxPrice": 30,
    "category": "Activity",
    "kind": "activity",
    "vibe": [
      "Outdoor",
      "Waterfront",
      "Drinks"
    ],
    "description": "Floating bar setup with food trucks and harbor views on the pier.",
    "lat": 42.3649637,
    "lng": -71.0415335
  },
  {
    "id": "petes-pop-peabody",
    "name": "Pete’s Pop Exotic Snacks",
    "city": "Peabody",
    "approxPrice": 15,
    "category": "Activity",
    "kind": "activity",
    "vibe": [
      "Snacks",
      "Novelty",
      "Casual"
    ],
    "description": "Snack shop featuring rare and international candy, chips, and drinks.",
    "lat": 42.536734,
    "lng": -70.981489

  },
  {
    "id": "venu-nightclub",
    "name": "Venu Nightclub",
    "city": "Boston",
    "approxPrice": 35,
    "category": "Nightlife",
    "kind": "nightlife",
    "vibe": [
      "Club",
      "Bottle Service",
      "Dance"
    ],
    "description": "Downtown nightclub with bottle service, DJs, and dressed-up energy."
  },
  {
    "id": "han-korean-bar-grill",
    "name": "Han Korean Bar & Grill",
    "city": "Boston",
    "approxPrice": 30,
    "category": "Nightlife",
    "kind": "nightlife",
    "vibe": [
      "Korean",
      "Soju",
      "Late Night"
    ],
    "description": "Korean bar and grill with shared plates, soju, and late-night vibes.",
  "lat": 42.3501295,
"lng": -71.1306807

  
  },
  {
    "id": "roxannes-boston",
    "name": "Roxanne’s",
    "city": "Boston",
    "approxPrice": 30,
    "category": "Bar",
    "kind": "nightlife",
    "vibe": [
      "Cocktails",
      "Speakeasy Vibes",
      "Downtown"
    ],
    "description": "Cocktail bar with vintage décor and a slightly hidden, speakeasy feel.",
    "lat": 42.3581795,
    "lng": -71.0615308
  },
  {
    "id": "hecate-boston",
    "name": "Hecate",
    "city": "Boston",
    "approxPrice": 32,
    "category": "Bar",
    "kind": "nightlife",
    "vibe": [
      "Speakeasy",
      "Cocktails",
      "Back Bay"
    ],
    "description": "Tiny, reservation-heavy speakeasy with theatrical cocktails."
  },
  {
    "id": "beehive-boston",
    "name": "Beehive",
    "city": "Boston",
    "approxPrice": 35,
    "category": "Nightlife",
    "kind": "nightlife",
    "vibe": [
      "Live Music",
      "Bar",
      "Restaurant"
    ],
    "description": "Live jazz, cocktails, and bistro food in a bohemian South End space.",
    "lat": 42.3443729,
    "lng": -71.0713814
  },
  {
    "id": "bar-mezzana-boston",
    "name": "Bar Mezzana",
    "city": "Boston",
    "approxPrice": 45,
    "category": "Restaurant",
    "kind": "nightlife",
    "vibe": [
      "Italian",
      "Crudo",
      "Cocktails"
    ],
    "description": "Coastal Italian-inspired plates and crudo with a polished bar scene.",
    "lat": 42.344587,
    "lng": -71.0635124
  },
  {
    "id": "sip-wine-bar-boston",
    "name": "Sip Wine Bar & Kitchen",
    "city": "Boston",
    "approxPrice": 30,
    "category": "Bar",
    "kind": "nightlife",
    "vibe": [
      "Wine Bar",
      "Small Plates",
      "Downtown"
    ],
    "description": "Downtown wine bar with shareable plates and a relaxed after-work crowd.",
    "lat": 42.3533122,
    "lng": -71.0626995
  },
  {
    "id": "six-west-rooftop",
    "name": "Six West Rooftop Bar",
    "city": "Boston",
    "approxPrice": 35,
    "category": "Nightlife",
    "kind": "nightlife",
    "vibe": [
      "Rooftop",
      "Views",
      "Cocktails"
    ],
    "description": "Rooftop bar with skyline views and a good mix of brunch and night energy.",
    "lat": 42.338694,
    "lng": -71.072187

  },
  {
    "id": "lookout-rooftop",
    "name": "Lookout Rooftop",
    "city": "Boston",
    "approxPrice": 40,
    "category": "Nightlife",
    "kind": "nightlife",
    "vibe": [
      "Rooftop",
      "Seaport",
      "Views"
    ],
    "description": "High-elevation Seaport rooftop with fire pits and photo-friendly views.",
    "lat": 42.353879,
    "lng": -71.0482573
  },
  {
    "id": "blossom-bar-brookline",
    "name": "Blossom Bar",
    "city": "Brookline",
    "approxPrice": 30,
    "category": "Bar",
    "kind": "nightlife",
    "vibe": [
      "Cocktails",
      "Vibes",
      "Snacky"
    ],
    "description": "Cocktail-focused bar with Sichuan-inspired snacks and dim lighting."
  },
  {
    "id": "mariel-underground",
    "name": "Mariel Underground",
    "city": "Boston",
    "approxPrice": 35,
    "category": "Nightlife",
    "kind": "nightlife",
    "vibe": [
      "Club",
      "Latin Vibes",
      "Downtown"
    ],
    "description": "Basement dance floor under Mariel with Latin playlists and bottle sparkers.",
    "lat": 42.358587,
    "lng": -71.050863

  },
  {
    "id": "wig-shop-boston",
    "name": "Wig Shop",
    "city": "Boston",
    "approxPrice": 30,
    "category": "Bar",
    "kind": "nightlife",
    "vibe": [
      "Cocktails",
      "Speakeasy",
      "Downtown"
    ],
    "description": "Intimate cocktail bar hidden behind a faux wig storefront.",
    "lat": 42.3551912,
    "lng": -71.0622169
  },
  {
    "id": "leku-boston",
    "name": "Leku",
    "city": "Boston",
    "approxPrice": 35,
    "category": "Bar",
    "kind": "nightlife",
    "vibe": [
      "Cocktails",
      "Chill",
      "Lounge"
    ],
    "description": "Chill lounge-style bar with polished cocktails and low lighting.",
  "lat": 42.3442971,
  "lng": -71.0679354
  
  },
  {
    "id": "city-bar-back-bay",
    "name": "City Bar Back Bay",
    "city": "Boston",
    "approxPrice": 30,
    "category": "Bar",
    "kind": "nightlife",
    "vibe": [
      "Hotel Bar",
      "Cocktails",
      "Back Bay"
    ],
    "description": "Hotel bar with leather seating and a classic Back Bay cocktail vibe.",
  "lat": 42.3488414,
  "lng": -71.0821423

  },
  {
    "id": "shore-leave-boston",
    "name": "Shore Leave",
    "city": "Boston",
    "approxPrice": 30,
    "category": "Bar",
    "kind": "nightlife",
    "vibe": [
      "Tiki",
      "Cocktails",
      "Tropical"
    ],
    "description": "Tiki-inspired bar with big-format drinks and playful tropical décor.",
    "lat": 42.345422,
    "lng": -71.064269
  },
  {
    "id": "bootleg-special-boston",
    "name": "Bootleg Special",
    "city": "Boston",
    "approxPrice": 40,
    "category": "Nightlife",
    "kind": "nightlife",
    "vibe": [
      "Seafood",
      "Cocktails",
      "Vibes"
    ],
    "description": "Seafood boil and cocktail spot made for messy dinners and pre-games.",
    "lat": 42.3473007,
    "lng": -71.06839
  },
  {
    "id": "citrus-and-salt-boston",
    "name": "Citrus & Salt",
    "city": "Boston",
    "approxPrice": 35,
    "category": "Restaurant",
    "kind": "nightlife",
    "vibe": [
      "Pink",
      "Instagrammable",
      "Cocktails"
    ],
    "description": "Highly designed pink dining room with Mexican-inspired bites and drinks.",
  "lat": 42.3498161,
  "lng": -71.0769445

  
  },
  {
    "id": "trifecta-four-seasons",
    "name": "Trifecta at Four Seasons",
    "city": "Boston",
    "approxPrice": 40,
    "category": "Bar",
    "kind": "nightlife",
    "vibe": [
      "Hotel Bar",
      "Cocktails",
      "Upscale"
    ],
    "description": "Four Seasons lobby bar with polished service and elevated cocktails."
  },
  {
    "id": "scholars-boston",
    "name": "Scholar’s",
    "city": "Boston",
    "approxPrice": 30,
    "category": "Bar",
    "kind": "nightlife",
    "vibe": [
      "Sports Bar",
      "Games",
      "Late Night"
    ],
    "description": "Multi-room bar with pool tables, TV screens, and late-night crowds.",
    "lat": 42.3576641,
    "lng": -71.0590082
  },
  {
    "id": "the-flamingo-boston",
    "name": "The Flamingo",
    "city": "Boston",
    "approxPrice": 30,
    "category": "Bar",
    "kind": "nightlife",
    "vibe": [
      "Cocktails",
      "Colorful",
      "Vibes"
    ],
    "description": "Colorful cocktail bar with playful design and a social crowd.",
  "lat": 42.3490653,
  "lng": -71.0839281
  },
  {
    "id": "hopsters-brewing-boston",
    "name": "Hopsters Brewing Co.",
    "city": "Boston",
    "approxPrice": 28,
    "category": "Bar",
    "kind": "nightlife",
    "vibe": [
      "Brewery",
      "Beer",
      "Casual"
    ],
    "description": "Brewery-bar hybrid where you can drink, snack, and sometimes brew your own.",
    "lat": 42.3526443,
    "lng": -71.048519
  },
  {
    "id": "rebel-rebel-somerville",
    "name": "Rebel Rebel Wine Bar",
    "city": "Somerville",
    "approxPrice": 35,
    "category": "Bar",
    "kind": "nightlife",
    "vibe": [
      "Wine Bar",
      "Natural Wine",
      "Intimate"
    ],
    "description": "Tiny natural wine bar with a rotating list and close-quarters conversation."
  },
  {
    "id": "boston-winery",
    "name": "Boston Winery",
    "city": "Boston",
    "approxPrice": 30,
    "category": "Bar",
    "kind": "nightlife",
    "vibe": [
      "Winery",
      "Tastings",
      "Casual"
    ],
    "description": "Urban winery on the water offering tastings and casual hangs.",
    "lat": 42.291784,
    "lng": -71.0402002
  },
  {
    "id": "lamplighter-brewing",
    "name": "Lamplighter Brewing Co.",
    "city": "Cambridge",
    "approxPrice": 25,
    "category": "Bar",
    "kind": "nightlife",
    "vibe": [
      "Brewery",
      "Casual",
      "Board Games"
    ],
    "description": "Cambridge brewery with board games, snacks, and rotating taps.",
    "lat": 42.3679737,
    "lng": -71.0979339
  },
  {
    "id": "night-shift-encore",
    "name": "Night Shift Brewing at Encore",
    "city": "Everett",
    "approxPrice": 30,
    "category": "Bar",
    "kind": "nightlife",
    "vibe": [
      "Brewery",
      "Casino",
      "Groups"
    ],
    "description": "Brewery outpost inside Encore for casino-adjacent beers and bites.",
  "lat": 42.3939213,
"lng": -71.0708720

  
  },
  {
    "id": "common-craft-burlington",
    "name": "Common Craft",
    "city": "Burlington",
    "approxPrice": 30,
    "category": "Bar",
    "kind": "nightlife",
    "vibe": [
      "Beer Hall",
      "Food",
      "Groups"
    ],
    "description": "Beer hall-style space with multiple drink options and comfort food.",
    "lat": 42.4838748,
    "lng": -71.2137175
  },
  {
    "id": "jacs-cafe-rockland",
    "name": "Jacs Cafe",
    "city": "Rockland",
    "approxPrice": 20,
    "category": "Brunch",
    "kind": "food",
    "vibe": [
      "Breakfast",
      "Neighborhood",
      "Casual"
    ],
    "description": "Casual local cafe for pancakes, eggs, and classic breakfast plates."
  },
  {
    "id": "in-a-pickle-waltham",
    "name": "In a Pickle",
    "city": "Waltham",
    "approxPrice": 22,
    "category": "Brunch",
    "kind": "food",
    "vibe": [
      "Brunch",
      "Hearty",
      "Casual"
    ],
    "description": "Hearty brunch spot known for over-the-top pancakes and long waits.",
    "lat": 42.3716386,
    "lng": -71.2370577
  },
  {
    "id": "kellys-diner-somerville",
    "name": "Kelly’s Diner",
    "city": "Somerville",
    "approxPrice": 18,
    "category": "Brunch",
    "kind": "food",
    "vibe": [
      "Diner",
      "Breakfast",
      "Retro"
    ],
    "description": "Retro train-car diner serving eggs, coffee, and old-school plates.",
    "lat": 42.3995488,
    "lng": -71.1115911
  },
  {
    "id": "koffee-n-box-everett",
    "name": "Koffee N Box",
    "city": "Everett",
    "approxPrice": 15,
    "category": "Brunch",
    "kind": "food",
    "vibe": [
      "Coffee",
      "Pastries",
      "Grab-and-Go"
    ],
    "description": "Small coffee and pastry spot ideal for a quick morning stop."
  },
  {
    "id": "bird-and-wolf-north-andover",
    "name": "Bird & Wolf",
    "city": "North Andover",
    "approxPrice": 25,
    "category": "Brunch",
    "kind": "food",
    "vibe": [
      "Cafe",
      "Cozy",
      "Brunch"
    ],
    "description": "Design-forward cafe focused on coffee, brunch plates, and good light."
  },
  {
    "id": "place-2-be-springfield",
    "name": "Place 2 Be",
    "city": "Springfield",
    "approxPrice": 28,
    "category": "Brunch",
    "kind": "food",
    "vibe": [
      "Brunch",
      "Drinks",
      "Trendy"
    ],
    "description": "Trendy brunch restaurant with colorful plates and big cocktails.",
    "lat": 42.0932545,
    "lng": -72.5850528
  },
  {
    "id": "donnas-donuts-tewksbury",
    "name": "Donna’s Donuts",
    "city": "Tewksbury",
    "approxPrice": 12,
    "category": "Brunch",
    "kind": "food",
    "vibe": [
      "Donuts",
      "Classic",
      "Takeout"
    ],
    "description": "Old-school donut shop with classic flavors and no-fuss energy.",
    "lat": 42.5862269,
    "lng": -71.1987604
  },
  {
    id: "palate-springfield",
  name: "Palate",
  city: "Springfield",
  approxPrice: 28,
  category: "Brunch",
  kind: "food",
  vibe: ["Brunch", "Comfort Food", "Neighborhood"],
  description: "Local brunch spot with comfort-driven plates and a relaxed room.",
  lat: 42.101483,
  lng: -72.589811
  },
  {
    "id": "deweys-jazz-lounge-springfield",
    "name": "Dewey’s Jazz Lounge",
    "city": "Springfield",
    "approxPrice": 35,
    "category": "Brunch",
    "kind": "food",
    "vibe": [
      "Live Music",
      "Brunch",
      "Cocktails"
    ],
    "description": "Brunch and cocktails with live jazz in an intimate Springfield space."
  },
  {
    "id": "melting-pot-bedford",
    "name": "The Melting Pot",
    "city": "Bedford",
    "approxPrice": 45,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Fondue",
      "Date Night",
      "Groups"
    ],
    "description": "Fondue-focused chain that turns dinner into a slow, shared experience.",
    "lat": 42.5012589,
    "lng": -71.2356536
  },
  {
    "id": "pickle-haus-northboro",
    "name": "Pickle Haus",
    "city": "Northboro",
    "approxPrice": 25,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Casual",
      "Burgers",
      "Family-Friendly"
    ],
    "description": "Casual burger and comfort food spot with family-friendly energy."
  },
  {
    "id": "detroits-pizza-mass",
    "name": "Detroit’s Pizza",
    "city": "Boston",
    "approxPrice": 20,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Pizza",
      "Casual",
      "Takeout"
    ],
    "description": "Detroit-style square pizza with crispy edges and a casual vibe."
  },
  {
    "id": "northboro-pizza-northboro",
    "name": "Northboro Pizza",
    "city": "Northboro",
    "approxPrice": 18,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Pizza",
      "Neighborhood",
      "Casual"
    ],
    "description": "Neighborhood pizza shop for quick slices and takeout nights."
  },
  {
    "id": "good-guys-worcester",
    "name": "Good Guys",
    "city": "Worcester",
    "approxPrice": 22,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Burgers",
      "Casual",
      "Sports"
    ],
    "description": "Burgers, beer, and game-day screens in a laid-back Worcester bar."
  },
  {
    "id": "saus-boston",
    "name": "Saus",
    "city": "Boston",
    "approxPrice": 18,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Fries",
      "Comfort Food",
      "Late Night"
    ],
    "description": "Poutine, fries, and comfort food open late near the downtown action.",
    "lat": 42.3611464,
    "lng": -71.0567876
  },
  {
    "id": "midici-pizza-somerville",
    "name": "Midici Pizza",
    "city": "Somerville",
    "approxPrice": 22,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Pizza",
      "Fast-Casual",
      "Modern"
    ],
    "description": "Neapolitan-style pies in a modern fast-casual space at Assembly Row."
  },
  {
    "id": "ciao-pizza-chelsea",
    "name": "Ciao Pizza",
    "city": "Chelsea",
    "approxPrice": 20,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Pizza",
      "Neighborhood",
      "Casual"
    ],
    "description": "Tiny Chelsea pizza shop with serious pies and local regulars.",
    "lat": 42.389208,
    "lng": -71.0409462
  },
  {
    "id": "college-pizza-boston",
    "name": "College Pizza & More",
    "city": "Boston",
    "approxPrice": 15,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Late Night",
      "Pizza",
      "Takeout"
    ],
    "description": "Late-night pizza and slices aimed squarely at the student crowd."
  },
  {
    "id": "playmakers-waltham",
    "name": "Playmakers",
    "city": "Waltham",
    "approxPrice": 22,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Sports Bar",
      "Burgers",
      "Casual"
    ],
    "description": "Sports bar with burgers, wings, and plenty of TVs for game night."
  },
  {
    "id": "mare-seafood-bar-boston",
    "name": "Mare Seafood Bar",
    "city": "Boston",
    "approxPrice": 45,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Seafood",
      "North End",
      "Date Night"
    ],
    "description": "North End seafood spot with a sleek patio and raw bar focus.",
  "lat": 42.3643351,
  "lng": -71.054274
  },
  {
    "id": "toro-boston",
    "name": "Toro",
    "city": "Boston",
    "approxPrice": 45,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Tapas",
      "Spanish",
      "Lively"
    ],
    "description": "Barcelona-style tapas joint with a loud room and shareable plates.",
  "lat": 42.3437162,
  "lng": -71.0709076
  
  },
  {
    "id": "brick-and-mortar-cambridge",
    "name": "Brick and Mortar",
    "city": "Cambridge",
    "approxPrice": 30,
    "category": "Restaurant",
    "kind": "nightlife",
    "vibe": [
      "Cocktails",
      "Bar",
      "Hidden"
    ],
    "description": "Hidden Cambridge cocktail bar with an unmarked entrance and late hours.",
  "lat": 42.3646587,
  "lng": -71.1021524

  },
  {
    "id": "banks-fish-house-boston",
    "name": "The Banks Fish House",
    "city": "Boston",
    "approxPrice": 50,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Seafood",
      "New American",
      "Upscale"
    ],
    "description": "Upscale seafood and New American plates in a modern Back Bay space."
  },
  {
    "id": "rochambeau-boston",
    "name": "Rochambeau",
    "city": "Boston",
    "approxPrice": 45,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "French",
      "Brasserie",
      "Back Bay"
    ],
    "description": "Multi-level French brasserie with a big bar and patio on Boylston.",
    "lat": 42.3482542,
    "lng": -71.0834149
  },
  {
    "id": "rare-steakhouse-everett",
    "name": "Rare Steakhouse",
    "city": "Everett",
    "approxPrice": 70,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Steakhouse",
      "Encore",
      "Special Occasion"
    ],
    "description": "Encore’s signature steakhouse with polished service and casino energy.",
  lat: 42.3943026,
lng: -71.0704651

  },
  {
    "id": "pier-6-charlestown",
    "name": "Pier 6",
    "city": "Charlestown",
    "approxPrice": 45,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Waterfront",
      "Seafood",
      "Views"
    ],
    "description": "Waterfront restaurant with harbor views and a strong patio scene.",
    "lat": 42.3732019,
    "lng": -71.0500122
  },
  {
    "id": "committee-boston",
    "name": "Committee",
    "city": "Boston",
    "approxPrice": 45,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Greek",
      "Small Plates",
      "Seaport"
    ],
    "description": "Greek-inspired small plates and cocktails in a high-energy Seaport room.",
    "lat": 42.3533809,
    "lng": -71.0461504
  },
  {
    "id": "grana-langham-boston",
    "name": "GRANA at The Langham",
    "city": "Boston",
    "approxPrice": 55,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Italian",
      "Hotel",
      "Elegant"
    ],
    "description": "Grand dining room inside The Langham with Italian-leaning menus."
  },
  {
    "id": "porch-medford",
    "name": "The Porch",
    "city": "Medford",
    "approxPrice": 30,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "BBQ",
      "Live Music",
      "Casual"
    ],
    "description": "Southern-style BBQ joint with live music and a casual roadhouse feel."
  },
  {
    "id": "citizens-crust-foxboro",
    "name": "Citizen’s Crust",
    "city": "Foxboro",
    "approxPrice": 25,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Pizza",
      "Beer",
      "Casual"
    ],
    "description": "Pizza, beers, and pre-game food near Gillette and Patriot Place."
  },
  {
    "id": "lilly-ps-cambridge",
    "name": "Lilly P’s",
    "city": "Cambridge",
    "approxPrice": 22,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Fried Chicken",
      "Casual",
      "Bar"
    ],
    "description": "Crispy fried chicken, biscuits, and a fun bar program in Kendall.",
  "lat": 42.3687862,
  "lng": -71.0905135

  },
  {
    "id": "cunard-tavern-boston",
    "name": "Cunard Tavern",
    "city": "Boston",
    "approxPrice": 28,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Gastropub",
      "Rooftop",
      "East Boston"
    ],
    "description": "East Boston gastropub with a rooftop deck and neighborhood views.",
    "lat": 42.3673549,
    "lng": -71.0387427
  },
  {
    "id": "lexington-cambridge",
    "name": "The Lexington",
    "city": "Cambridge",
    "approxPrice": 40,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "New American",
      "Rooftop",
      "Date Night"
    ],
    "description": "Rooftop New American restaurant overlooking Cambridge Crossing.",
    "lat": 42.3719839,
    "lng": -71.0754661
  },
  {
    "id": "boston-chops-boston",
    "name": "Boston Chops",
    "city": "Boston",
    "approxPrice": 60,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Steakhouse",
      "South End",
      "Upscale"
    ],
    "description": "Modern steakhouse with a buzzy bar scene in the South End.",
    "lat": 42.3550938,
    "lng": -71.0616029
  },
  {
    "id": "fogo-de-chao-burlington",
    "name": "Fogo De Chão",
    "city": "Burlington",
    "approxPrice": 65,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Brazilian Steakhouse",
      "All-You-Can-Eat",
      "Groups"
    ],
    "description": "Brazilian steakhouse chain with endless tableside meat service.",
    "lat": 42.4842415,
    "lng": -71.214077
  },
  {
    "id": "victory-point-quincy",
    "name": "Victory Point",
    "city": "Quincy",
    "approxPrice": 40,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Waterfront",
      "Seafood",
      "Marina Bay"
    ],
    "description": "Marina Bay waterfront restaurant with cocktails and coastal plates.",
    "lat": 42.2993262,
    "lng": -71.0305407
  },
  {
    "id": "sandbar-west-dennis",
    "name": "The Sandbar",
    "city": "West Dennis",
    "approxPrice": 30,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Beach Bar",
      "Seafood",
      "Summer"
    ],
    "description": "Beachy Cape spot with live music, seafood, and summer bar vibes.",
    "lat": 41.667705,
    "lng": -70.176165

  },
  {
    "id": "barrels-and-grill-raynham",
    "name": "Barrels & Grill",
    "city": "Raynham",
    "approxPrice": 25,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "American",
      "Sports Bar",
      "Casual"
    ],
    "description": "Casual American restaurant with TVs, burgers, and family groups."
  },
  {
    "id": "uva-wine-bar-plymouth",
    "name": "UVA Wine Bar",
    "city": "Plymouth",
    "approxPrice": 35,
    "category": "Restaurant",
    "kind": "nightlife",
    "vibe": [
      "Wine Bar",
      "Cozy",
      "Dates"
    ],
    "description": "Cozy Plymouth wine bar with small plates and an intimate feel.",
    "lat": 41.9567849,
    "lng": -70.6649316
  },
  {
    "id": "district-kitchen-malden",
    "name": "District Kitchen",
    "city": "Malden",
    "approxPrice": 30,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "Asian",
      "Small Plates",
      "Lively"
    ],
    "description": "Asian-inspired small plates and cocktails in a lively Malden room.",
    "lat": 42.4275529,
    "lng": -71.0735807
  },
  {
    "id": "the-joint-jp",
    "name": "The Joint",
    "city": "Boston",
    "approxPrice": 25,
    "category": "Restaurant",
    "kind": "food",
    "vibe": [
      "BBQ",
      "Comfort Food",
      "Neighborhood"
    ],
    "description": "Jamaica Plain barbecue shop serving smoked meats, sandwiches, and homestyle sides.",
    "lat": 42.3147474,
    "lng": -71.1142615
  },
  {
    "id": "achushnet-creamery",
    "name": "Achushnet Creamery",
    "city": "Achushnet",
    "approxPrice": 8,
    "category": "Dessert",
    "kind": "food",
    "vibe": [
      "Ice Cream",
      "Local",
      "Seasonal"
    ],
    "description": "Seasonal ice cream stand with classic New England summer energy.",
    "lat": 41.682775,
    "lng": -70.904214
  },
  {
    "id": "kevs-ice-cream-taunton",
    "name": "Kev’s Ice Cream",
    "city": "Taunton",
    "approxPrice": 8,
    "category": "Dessert",
    "kind": "food",
    "vibe": [
      "Ice Cream",
      "Family-Friendly",
      "Casual"
    ],
    "description": "Family-friendly ice cream shop with plenty of flavors and outdoor seating.",
    "lat": 41.895474,
    "lng": -71.103577

  },
  {
    "id": "munchies-lynn",
    "name": "Munchies",
    "city": "Lynn",
    "approxPrice": 10,
    "category": "Dessert",
    "kind": "food",
    "vibe": [
      "Dessert",
      "Snacks",
      "Late Night"
    ],
    "description": "Dessert and snack shop built for late cravings and sweet tooth runs.",
    "lat": 42.463757,
    "lng": -70.953383

  },
  {
    "id": "holy-cow-gloucester",
    "name": "Holy Cow",
    "city": "Gloucester",
    "approxPrice": 9,
    "category": "Dessert",
    "kind": "food",
    "vibe": [
      "Ice Cream",
      "Local",
      "Popular"
    ],
    "description": "Beloved ice cream spot with creative flavors and coastal crowds.",
    "lat": 42.614651,
    "lng": -70.666986

  },
  {
    "id": "wicked-craft-mass",
    "name": "Wicked Craft",
    "city": "Boston",
    "approxPrice": 28,
    "category": "Nightlife",
    "kind": "nightlife",
    "vibe": [
      "Craft Beer",
      "Sunday Funday",
      "Casual"
    ],
    "description": "Craft beer-focused bar with a relaxed Sunday Funday energy."
  },
  {
    "id": "wallys-jazz-boston",
    "name": "Wally’s Jazz Club",
    "city": "Boston",
    "approxPrice": 25,
    "category": "Nightlife",
    "kind": "nightlife",
    "vibe": [
      "Live Music",
      "Jazz",
      "Historic"
    ],
    "description": "Legendary tiny jazz club with nightly live sets and intimate seating."
  },
  {
    "id": "two-twenty-two-boston",
    "name": "2Twenty2",
    "city": "Boston",
    "approxPrice": 28,
    "category": "Bar",
    "kind": "nightlife",
    "vibe": [
      "Bar",
      "Games",
      "Casual"
    ],
    "description": "Casual bar with arcade games, beer, and a social after-work crowd."
  },
  {
    "id": "the-mix-mass",
    "name": "The Mix",
    "city": "Boston",
    "approxPrice": 25,
    "category": "Bar",
    "kind": "nightlife",
    "vibe": [
      "Cocktails",
      "Casual",
      "Neighborhood"
    ],
    "description": "Neighborhood bar for simple drinks, conversation, and low-key nights.",
  "lat": 42.3562664,
  "lng": -71.0605755
  
  },
  {
    "id": "pearl-south-bay",
    "name": "The Pearl",
    "city": "Boston",
    "approxPrice": 30,
    "category": "Restaurant",
    "kind": "nightlife",
    "vibe": [
      "Seafood",
      "Drinks",
      "South Bay"
    ],
    "description": "Seafood and cocktails in South Bay with a buzzy, social crowd.",
    "lat": 42.3250969,
    "lng": -71.0623889
  },
  {
    "id": "dkeys-south-boston",
    "name": "Ds Keys",
    "city": "Boston",
    "approxPrice": 30,
    "category": "Nightlife",
    "kind": "nightlife",
    "vibe": [
      "Dueling Pianos",
      "Sing-Along",
      "Night Out"
    ],
    "description": "Dueling piano bar where the whole room ends up singing along.",
  "lat": 42.3604485,
  "lng": -71.0569662

  },
  {
    "id": "surf-house-cape-cod",
    "name": "Surf House",
    "city": "Cape Cod",
    "approxPrice": 30,
    "category": "Nightlife",
    "kind": "nightlife",
    "vibe": [
      "Beach Bar",
      "Summer",
      "Live Music"
    ],
    "description": "Beach bar energy with surfy décor, live music, and seasonal crowds.",
    "lat": 41.666970,
    "lng": -70.128960

  },
  {
    "id": "yotel-boston",
    "name": "YOTEL Boston",
    "city": "Boston",
    "approxPrice": 40,
    "category": "Activity",
    "kind": "activity",
    "vibe": [
      "Hotel",
      "Rooftop",
      "Seaport"
    ],
    "description": "Modern Seaport hotel with a rooftop bar that works as a pregame stop.",
    "lat": 42.3523205,
    "lng": -71.0472854
  }];
