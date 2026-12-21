Colour
mt-maroon is the brand field and the primary action. Pink mt-pink is the booked dot and the accent on maroon. Rose mt-rose is the ee stroke and a display accent at 24px+ only (3.6:1 on cream), never body text. mt-blush is the light brand ground, mt-cream the page, mt-ink the text. mt-marigold means open time and nothing else.
Build with the semantic aliases (bg-*, fg-*, border-*, status-*, action-*); the ramps (maroon-*, pink-*, rose-*, neutral-*, marigold-*) exist to define them.
Proportion: cream 45 · maroon 20 · blush 15 · ink 10 · pink 5 · rose 3 · marigold 2.
At most two grounds per section: cream + maroon, or cream + blush.
Body text is fg-1 (ink) or fg-brand (maroon). On maroon, text is fg-on-brand, secondary fg-on-brand-2.
No gradients, glass, blur, 3D blobs, neon or purple/blue. The one exception is the four official mascots, which are 3D and multicoloured by design.
Community topic pills (.mt-topic--1 to --8) are the one multicoloured surface. A topic hashes its name to a fixed tone drawn from existing tokens only (maroon-600, maroon-800, rose-500, pink-400, marigold-400, green-600, blue-600, neutral-700). Red is excluded so a topic never reads as an error.
Catalog category accents (mt-cat-*-bg / -fg) give each catalog kind one hue: service rose, product orange, course violet, membership emerald, offer amber. They are scoped to category chips only and are pending founder sign-off.
Status logic: booked = status-booked-bg cell + status-booked dot · open = status-open · busy = hatched status-busy · selected = rose ring.