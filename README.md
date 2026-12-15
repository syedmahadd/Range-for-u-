# RANGE FOR U

Open index.html in a modern browser. The site works directly from the folder and needs no installation. Keep the assets directory next to index.html.

For local development with Node.js, run `node server.mjs` in this directory and visit http://127.0.0.1:4288. To host the static site, upload index.html, shop.js, style.css and assets together. To create a self-contained HTML copy with all artwork and fonts embedded, run `node offline.mjs` from this folder. This writes Range-For-U-Offline.html one directory up.

## Editing

Product names, sample USD prices, copy, seasons, categories and departments live in the products list in shop.js. Each row maps to the corresponding numbered WebP file in assets. Keep row positions stable so saved items stay linked to the correct products. The order array controls display order. The slides list selects campaign images and featured pieces. The CSS variables at the start of style.css control the accent, spacing and header.

The portrait carousel supports swipes and arrow keys. Scroll effects respect reduced motion. Wishlist and bag data stay in the visitor’s browser where local storage is available.

## Before launch

Replace the sample catalog with verified inventory, prices, sizing and product photography. The campaign and garment imagery was created with the built-in image generator. See ARTWORK.md for all prompts. The Inter font license is in assets.

The order review is a local demo. It does not collect payment, save real orders, manage stock, or send any data to a merchant. Connect a commerce backend and payment provider to sell products.

## Interactive lookbook

The lookbook appears below the hero. Its three settings use the storm, haze and ridge images plus terrain.webp for the landscape strip. Edit the looks array in shop.js to change headlines, descriptions, product IDs and hotspot coordinates in percentages. Product 18 is the sample Arc Sunglasses. If you add products or images, also update offline.mjs to include them in the standalone file.

Use the numbered buttons, scene thumbnails, arrows, keyboard or swipe to change looks. Select a label to see an individual item, or use Shop the look to see the pair. Pointer effects apply only to precision pointers. Reduced motion disables parallax, hover tilt and animations.

## Eyewear fitting and footer

Scroll from the opening campaign into Alpine to rotate the Arc frames into place. Scroll back to reverse, or use the circular replay control at the top right of the portrait to watch again. Reduced motion shows the finished photograph directly. eyewear.js projects the curved rims, lenses, bridge and temple arms onto the same square coordinates as storm.webp and storm-open.webp. The finished portrait supplies the final frame. Keep both photos aligned when replacing them.

The centered header and glowing footer use the same store controls as the rest of the site. The footer icons open search, saved pieces and the shopping bag, and return to the top. Social profiles and contact details have not been provided.
