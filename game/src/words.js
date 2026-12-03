/**
 * Original compound-word bank (56 entries), distractor pool, and
 * unambiguous round deck builder for Word Fusion.
 */

import { shuffleWithRng } from './random.js';

export const COMPOUND_WORDS = [
  { first: 'SUN', second: 'FLOWER', compound: 'SUNFLOWER', clue: 'A tall golden flower that turns toward the sun' },
  { first: 'RAIN', second: 'BOW', compound: 'RAINBOW', clue: 'A colorful arch of light across the sky after a shower' },
  { first: 'BUTTER', second: 'FLY', compound: 'BUTTERFLY', clue: 'A bright winged insect that flutters from bloom to bloom' },
  { first: 'LIGHT', second: 'HOUSE', compound: 'LIGHTHOUSE', clue: 'A coastal tower whose sweeping beam guides ships safely' },
  { first: 'STAR', second: 'FISH', compound: 'STARFISH', clue: 'A five-armed sea creature clinging to rocky tide pools' },
  { first: 'SNOW', second: 'FLAKE', compound: 'SNOWFLAKE', clue: 'A tiny six-sided ice crystal drifting down in winter' },
  { first: 'BOOK', second: 'MARK', compound: 'BOOKMARK', clue: 'A flat slip tucked between pages to save your spot' },
  { first: 'CAMP', second: 'FIRE', compound: 'CAMPFIRE', clue: 'A crackling outdoor blaze where hikers toast marshmallows' },
  { first: 'MOON', second: 'LIGHT', compound: 'MOONLIGHT', clue: "The silvery glow cast across the night by Earth's satellite" },
  { first: 'WATER', second: 'FALL', compound: 'WATERFALL', clue: 'A river plunging dramatically down a steep rocky cliff' },
  { first: 'HONEY', second: 'COMB', compound: 'HONEYCOMB', clue: 'A golden grid of hexagonal wax cells built by bees' },
  { first: 'PINE', second: 'APPLE', compound: 'PINEAPPLE', clue: 'A spiky tropical fruit with sweet yellow flesh inside' },
  { first: 'FIRE', second: 'WORKS', compound: 'FIREWORKS', clue: 'Exploding bursts of colored sparks lighting up a holiday sky' },
  { first: 'FOOT', second: 'PRINT', compound: 'FOOTPRINT', clue: 'A shoe-shaped impression left behind in wet sand or mud' },
  { first: 'TIME', second: 'LINE', compound: 'TIMELINE', clue: 'A straight chart showing historical events in order' },
  { first: 'KEY', second: 'BOARD', compound: 'KEYBOARD', clue: 'A bank of lettered buttons used to type on a computer' },
  { first: 'BACK', second: 'PACK', compound: 'BACKPACK', clue: 'A zippered travel bag worn over both shoulders' },
  { first: 'DRAGON', second: 'FLY', compound: 'DRAGONFLY', clue: 'A swift pond insect with long shimmering double wings' },
  { first: 'SAND', second: 'CASTLE', compound: 'SANDCASTLE', clue: 'A miniature beach fortress sculpted from damp grains' },
  { first: 'THUNDER', second: 'STORM', compound: 'THUNDERSTORM', clue: 'A dark rumbling cloudburst with flashes of lightning' },
  { first: 'TREE', second: 'HOUSE', compound: 'TREEHOUSE', clue: 'A cozy wooden hideout perched high among leafy branches' },
  { first: 'EAR', second: 'RING', compound: 'EARRING', clue: 'A small piece of jewelry clipped or pierced onto an earlobe' },
  { first: 'PAN', second: 'CAKE', compound: 'PANCAKE', clue: 'A warm griddle-cooked breakfast disc topped with maple syrup' },
  { first: 'SNOW', second: 'MAN', compound: 'SNOWMAN', clue: 'A frosty yard figure stacked from three white spheres' },
  { first: 'CUP', second: 'CAKE', compound: 'CUPCAKE', clue: 'A single-serving frosted sponge treat baked in a paper liner' },
  { first: 'JELLY', second: 'FISH', compound: 'JELLYFISH', clue: 'A translucent pulsing sea drifter with trailing tentacles' },
  { first: 'WIND', second: 'MILL', compound: 'WINDMILL', clue: 'A spinning tower whose giant blades harness the breeze' },
  { first: 'DOOR', second: 'BELL', compound: 'DOORBELL', clue: 'A button beside the front entry that chimes inside the home' },
  { first: 'TOOTH', second: 'BRUSH', compound: 'TOOTHBRUSH', clue: 'A bristled handle used morning and night to polish teeth' },
  { first: 'SEA', second: 'SHELL', compound: 'SEASHELL', clue: 'A hard spiraled treasure washed ashore by ocean waves' },
  { first: 'NIGHT', second: 'MARE', compound: 'NIGHTMARE', clue: 'A frightening dream that wakes you up in the dark' },
  { first: 'BLACK', second: 'BOARD', compound: 'BLACKBOARD', clue: 'A dark slate classroom wall written on with sticks of chalk' },
  { first: 'HEAD', second: 'PHONES', compound: 'HEADPHONES', clue: 'Padded ear speakers worn to listen to music privately' },
  { first: 'POP', second: 'CORN', compound: 'POPCORN', clue: 'Heated kernels that puff into a crunchy movie snack' },
  { first: 'SUN', second: 'GLASSES', compound: 'SUNGLASSES', clue: 'Tinted eyewear that shields your eyes from bright glare' },
  { first: 'RAIN', second: 'COAT', compound: 'RAINCOAT', clue: 'A waterproof jacket worn to stay dry during a downpour' },
  { first: 'WATCH', second: 'TOWER', compound: 'WATCHTOWER', clue: 'A tall lookout post where guards scan the horizon' },
  { first: 'GOLD', second: 'FISH', compound: 'GOLDFISH', clue: 'A bright orange pet swimming circles inside a glass bowl' },
  { first: 'SKATE', second: 'BOARD', compound: 'SKATEBOARD', clue: 'A narrow deck on four small wheels ridden at the park' },
  { first: 'EARTH', second: 'QUAKE', compound: 'EARTHQUAKE', clue: 'A sudden violent shaking of the ground from shifting plates' },
  { first: 'GREEN', second: 'HOUSE', compound: 'GREENHOUSE', clue: 'A sunlit glass building that keeps growing plants warm' },
  { first: 'LADY', second: 'BUG', compound: 'LADYBUG', clue: 'A tiny red garden beetle dotted with neat black spots' },
  { first: 'CLOCK', second: 'WORK', compound: 'CLOCKWORK', clue: 'Precision spinning gears that run with flawless regularity' },
  { first: 'SHIP', second: 'WRECK', compound: 'SHIPWRECK', clue: 'The sunken hull of a vessel resting on the ocean floor' },
  { first: 'DAY', second: 'DREAM', compound: 'DAYDREAM', clue: 'A pleasant waking fantasy when your thoughts drift away' },
  { first: 'BLUE', second: 'BERRY', compound: 'BLUEBERRY', clue: 'A small round indigo fruit baked into sweet morning muffins' },
  { first: 'SPACE', second: 'SHIP', compound: 'SPACESHIP', clue: 'A rocket-powered craft built to voyage beyond the atmosphere' },
  { first: 'FIRE', second: 'PLACE', compound: 'FIREPLACE', clue: 'A brick hearth where logs burn to warm a living room' },
  { first: 'CLOUD', second: 'BURST', compound: 'CLOUDBURST', clue: 'A sudden heavy torrent of rain pouring all at once' },
  { first: 'PASS', second: 'WORD', compound: 'PASSWORD', clue: 'A secret string of characters that unlocks an account' },
  { first: 'NEWS', second: 'PAPER', compound: 'NEWSPAPER', clue: 'Folded printed sheets delivering daily headlines and stories' },
  { first: 'BED', second: 'ROOM', compound: 'BEDROOM', clue: 'The quiet upstairs space furnished with pillows and blankets' },
  { first: 'MAIL', second: 'BOX', compound: 'MAILBOX', clue: 'A roadside metal container where letters await pickup' },
  { first: 'HAND', second: 'SHAKE', compound: 'HANDSHAKE', clue: 'A friendly clasped greeting exchanged when two people meet' },
  { first: 'FOOT', second: 'BALL', compound: 'FOOTBALL', clue: 'A stadium team sport played on a lined grassy field' },
  { first: 'CANDLE', second: 'LIGHT', compound: 'CANDLELIGHT', clue: 'The warm flickering glow of a melting wax wick at dinner' },
];

export const EXTRA_DISTRACTORS = [
  'BRIDGE', 'CROWN', 'RIVER', 'STONE', 'SILVER', 'FOREST',
  'LANTERN', 'POCKET', 'COPPER', 'SHADOW', 'GARDEN', 'ANCHOR',
  'VELVET', 'HARBOR', 'BRANCH', 'MIRROR', 'CANYON', 'NEEDLE',
  'FEATHER', 'MARBLE', 'RIBBON', 'MEADOW', 'PEBBLE', 'WHISTLE',
];

function buildForbiddenPartnersMap() {
  const partners = new Map();
  for (const entry of COMPOUND_WORDS) {
    if (!partners.has(entry.first)) partners.set(entry.first, new Set());
    if (!partners.has(entry.second)) partners.set(entry.second, new Set());
    partners.get(entry.first).add(entry.second);
    partners.get(entry.second).add(entry.first);
  }
  return partners;
}

const KNOWN_PARTNERS = buildForbiddenPartnersMap();

function buildCandidatePool() {
  const unique = new Set(EXTRA_DISTRACTORS);
  for (const entry of COMPOUND_WORDS) {
    unique.add(entry.first);
    unique.add(entry.second);
  }
  return Array.from(unique);
}

const DISTRACTOR_POOL = buildCandidatePool();

export function buildRoundTiles(entry, tileCount, rng) {
  const forbidden = new Set([entry.first, entry.second]);
  for (const p of KNOWN_PARTNERS.get(entry.first) ?? []) forbidden.add(p);
  for (const p of KNOWN_PARTNERS.get(entry.second) ?? []) forbidden.add(p);

  const validDistractors = DISTRACTOR_POOL.filter((w) => !forbidden.has(w));
  const shuffledDistractors = shuffleWithRng(validDistractors, rng);
  const picked = shuffledDistractors.slice(0, tileCount - 2);
  const rawTiles = [entry.first, entry.second, ...picked];
  return shuffleWithRng(rawTiles, rng);
}

export function buildGameDeck(totalRounds, tileCount, rng) {
  const chosen = shuffleWithRng(COMPOUND_WORDS, rng).slice(0, totalRounds);
  return chosen.map((entry, idx) => ({
    roundNumber: idx + 1,
    first: entry.first,
    second: entry.second,
    compound: entry.compound,
    clue: entry.clue,
    tiles: buildRoundTiles(entry, tileCount, rng),
  }));
}
