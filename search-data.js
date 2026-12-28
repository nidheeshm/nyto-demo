/* NYTO search catalogue.
   Every entry below is copied from content that already exists on the site (kit names, prices and piece counts from the
   "Starter kits" section, room names and descriptions from "Shop by room", the single cot page, and the section headings).
   Nothing here is invented. When a new product or page is added to the site, add one line here.
   Loaded on demand by search.js the first time the search drawer opens. */
window.NYTO_SEARCH = {
  items: [
    { type: 'Product', title: 'Single cot', desc: 'A modular steel cot built from three frames, eight central rails, eight side rails and a set of clips.', meta: '9 assembly steps', url: 'single-cot.html', img: 'images/nyto-route-piece.svg', terms: 'Single pieces steel frame rails clips' },

    { type: 'Kit', title: '1BHK Complete', desc: 'Bed, dining, storage and a work desk', meta: '₹54,280 · 9 pieces', url: 'index.html#kits-title', img: 'images/nyto-kit-1bhk.svg', terms: 'Double bed Dining set Storage shelf Work desk Recommended for 1BHK' },
    { type: 'Kit', title: 'Couple Starter', desc: 'Double cot, tea table and a 3-tier shelf', meta: '₹38,960 · 6 pieces', url: 'index.html#kits-title', img: 'images/nyto-kit-couple.svg', terms: 'Double cot Tea table 3-tier shelf For couples' },
    { type: 'Kit', title: 'Studio Basic', desc: 'Single cot, work table and a utility rack', meta: '₹24,640 · 5 pieces', url: 'index.html#kits-title', img: 'images/nyto-kit-studio.svg', terms: 'Single cot Work table Utility rack Studio or 1 room' },

    { type: 'Room', title: 'Bedroom', desc: 'Cots, beds, covers', url: 'index.html#shop-title', img: 'images/nyto-shop-bedroom.svg', terms: 'Shop by room' },
    { type: 'Room', title: 'Living', desc: 'Sofas, tea tables', url: 'index.html#shop-title', img: 'images/nyto-shop-living.svg', terms: 'Shop by room' },
    { type: 'Room', title: 'Dining', desc: 'Tables, chairs, benches', url: 'index.html#shop-title', img: 'images/nyto-shop-dining.svg', terms: 'Shop by room' },
    { type: 'Room', title: 'Work', desc: 'Work tables, shelves', url: 'index.html#shop-title', img: 'images/nyto-shop-work.svg', terms: 'Shop by room' },
    { type: 'Room', title: 'Kids', desc: 'Kids cots, kids sofa', url: 'index.html#shop-title', img: 'images/nyto-shop-kids.svg', terms: 'Shop by room' },
    { type: 'Room', title: 'Kitchen', desc: 'Racks, stools', url: 'index.html#shop-title', img: 'images/nyto-shop-kitchen.svg', terms: 'Shop by room' },

    { type: 'Tool', title: 'Find my home kit', desc: 'A priced kit in 30 seconds', url: 'kit-finder.html', terms: 'New home' },
    { type: 'Page', title: 'Free Board', desc: 'Real homes. Real questions. The makers answer.', url: 'index.html#board' },
    { type: 'Page', title: 'How it works', desc: 'One joint. Every piece. Push a pipe in and it locks.', url: 'index.html#how', terms: 'Tool-free build No screws, no drill' },
    { type: 'Page', title: 'For business', desc: 'Furnishing a PG, hostel or office? Volume pricing and a GST invoice for bulk orders.', url: 'index.html#for-business', terms: 'Bulk quote' }
  ]
};
