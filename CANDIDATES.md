# CANDIDATES — best-open-world-game-20261224-0000, v3 upgrade

Judge view (from RULES.txt): a 1,536-token dossier view — one contact
sheet (cover fitted in 768x480, three smaller cells beneath) plus a
source outline. Criteria, most important first: (1) a complete open
world shown in screenshots — map, character, route, landmarks, task,
crossable on foot or by vehicle; (2) fun and depth; (3) feel and
polish; (4) look and originality; (5) source structure.

## Why v2 lost ground (r1 1869/5471 -> r2 3337/6357)
The board around it is saturated with same-name green-valley couriers
("Emberfall Vale" twice in the five places above). In its own sheet the
player and cart are small and lost among hundreds of identical pine
triangles, landmark labels are tiny, the volcano is a flat triangle,
the lagoon an empty ellipse, the map a flat green rectangle, and the
night cell is muddy and dark. It reads as a map, not a game.

## Concepts compared
A. **Legibility rombak with a new identity (chosen).** Keep the proven
   systems (Dijkstra route, foot/cart/skiff state machine, six-delivery
   chain, minimap + full chart) but rewrite every file hand-written
   with a new world: "Tidebrass Isles", a teal-sea island at golden
   hour, coral roofs, sand rim, five brass beacons to light. Player
   2.2x bigger with red scarf, parcel, outline and shadow; big brass
   cart; destination as a pillar of light plus a huge bouncing star;
   route as thick gold chevrons; chunky outlined palms/pines/buildings
   with cast shadows; balloon, sailboats and gulls for horizon life;
   HUD with one huge quest card, beacon pips and a discovery banner;
   a rich coloured chart; fourth shot sailing at dusk past the lit
   lighthouse (foot / cart / chart / boat across the four cells).
B. Brand-new world and mechanics: more novelty, but unproven staging
   and bug risk against the round-3 cutoff. Rejected.
C. 3D low-poly with a vendored engine: horizon depth, but labels,
   route, map and task shrink badly in the sheet and vendoring adds
   bulk and authoring risk. Rejected.

## Risks and counters
- Sheet legibility: every label, HUD card and marker sized for the
  768x480 cover and the small cells first, checked by shrinking the
  actual screenshots and comparing v3 against v2 side by side.
- Originality: new name, palette, silhouette language and goal
  (light five beacons) so the entry cannot be mistaken for the
  green-valley clones around it on the board.
- Gate compliance: static game/index.html, no network, vendor
  byte-identical to the kit, four JPEG screenshots under 256 KiB,
  MIT license, repository created after the bounty opened.
