import type {
  FeatureEvidence,
  FeatureRecord,
  FeatureReference,
  ReferenceSource,
  ReferenceStatus,
} from './feature-inventory'

/**
 * Reference feature parity ledger.
 *
 * Each row records a feature documented in the frozen reference
 * `takeokunn/ts-minecraft` (docs/reference/vanilla-parity.md and
 * phase/04-performance-requirements.md) and the composed game's verified state
 * at the compose baseline `f603ce2`. `reference.status` is the reference's own
 * state; `absent` marks a compose-original extension. `status` is the COMPOSED
 * game's state. `unverified` means the composed state could not be determined,
 * and `unverifiedReason` names the missing connection.
 *
 * PROVENANCE IS NOT VERIFICATION. `pin` (compose evidence) and `ref`
 * (reference source) record WHICH revision a path's file existence was
 * confirmed against, via `git ls-tree` on the sibling bare clone. They do not
 * by themselves assert that the behavior is implemented in the composed game:
 * that claim is carried by `status` together with the `kind` (`source` /
 * `test` / `gate`) of the evidence and, where a prior audit established it,
 * the host wiring. A row is `implemented` only when its evidence both
 * implements the claimed behavior and asserts it; `pin` never upgrades an
 * `unverified` row.
 */
const COMPOSE_BASELINE = 'f603ce2'
const REFERENCE_REF = 'main @ 2026-07-11'

const source = (repository: string, path: string, note: string, pin: string): FeatureEvidence => ({
  repository,
  path,
  kind: 'source',
  note,
  pin,
})

const test = (repository: string, path: string, note: string, pin: string): FeatureEvidence => ({
  repository,
  path,
  kind: 'test',
  note,
  pin,
})

const referenceSource = (path: string, note: string): ReferenceSource => ({ path, note, ref: REFERENCE_REF })

const reference = (status: ReferenceStatus, sources: ReadonlyArray<ReferenceSource>): FeatureReference => ({
  status,
  sources,
})

/** Version pins the composed evidence was verified against, per repository. */
const PIN = {
  kernel: 'v0.7.1',
  worldgen: 'v0.3.2',
  render: 'v0.7.0',
  meshing: 'v0.1.6',
  sim: 'v0.4.2',
  physics: 'v0.2.2',
  audio: 'v0.2.8',
  save: 'v0.4.2',
  gameplay: 'v0.6.0',
  ui: 'v0.5.3',
  redstone: 'v0.3.3',
  multiplayer: 'v0.11.0',
  compose: COMPOSE_BASELINE,
} as const

export const PARITY_INVENTORY: ReadonlyArray<FeatureRecord> = [
  // -- Content inventory counts (count parity vs vanilla is unverified for every one) --
  {
    id: 'parity/content/block-types',
    owner: 'mc-kernel',
    scope: 'kernel-contract',
    status: 'unverified',
    summary: 'Vanilla parity of the block vocabulary: the reference ships 108 block types; mc-kernel owns a block registry but the count has not been asserted against vanilla.',
    management: 'audit-only',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('packages/core/domain/block-type.ts', 'Reference block-type vocabulary (108 types).'),
      referenceSource('docs/reference/vanilla-parity.md', 'Content inventory: Block types 108.'),
    ]),
    unverifiedReason: 'mc-kernel block-registry exists but no 108-count parity assertion against vanilla has been located.',
  },
  {
    id: 'parity/content/item-types',
    owner: 'mc-kernel',
    scope: 'kernel-contract',
    status: 'unverified',
    summary: 'Vanilla parity of the item vocabulary: the reference ships 122 item types; mc-kernel owns an item registry but the count is unverified.',
    management: 'audit-only',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('packages/core/domain/item-type.ts', 'Reference item-type vocabulary (122 types).'),
      referenceSource('docs/reference/vanilla-parity.md', 'Content inventory: Item types 122.'),
    ]),
    unverifiedReason: 'mc-kernel item-registry exists but no 122-count parity assertion against vanilla has been located.',
  },
  {
    id: 'parity/content/recipes',
    owner: 'mc-kernel',
    scope: 'kernel-contract',
    status: 'unverified',
    summary: 'Crafting/smelting/brewing recipe corpus: the reference ships 112 recipes; the composed recipe corpus count is unverified.',
    management: 'audit-only',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('packages/inventory/application/recipes', 'Reference recipe corpus (112 recipes).'),
      referenceSource('docs/reference/vanilla-parity.md', 'Content inventory: recipes 112.'),
    ]),
    unverifiedReason: 'mc-kernel/mc-sim recipe registries exist but the 112-corpus count has not been asserted against vanilla.',
  },
  {
    id: 'parity/content/enchantments',
    owner: 'mc-kernel',
    scope: 'kernel-contract',
    status: 'unverified',
    summary: 'Enchantment set: the reference ships 24 enchantments with applied effects; the composed enchantment set count is unverified.',
    management: 'audit-only',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Content inventory: Enchantments 24.'),
    ]),
    unverifiedReason: 'mc-kernel enchantment vocabulary exists but the 24-enchantment parity count is unverified.',
  },
  {
    id: 'parity/content/mob-types',
    owner: 'mx-gameplay',
    scope: 'experience',
    status: 'unverified',
    summary: 'Mob roster: the reference ships 20 mob kinds including passive animals; the composed roster has hostile kinds plus villager, no passive animals, and its full count is unverified.',
    management: 'audit-only',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Content inventory: Mob types 20 (Zombie..Bee roster).'),
    ]),
    unverifiedReason: 'mx-gameplay has hostile mobs plus villager but no passive animals; the full 20-kind roster parity is unverified.',
  },
  {
    id: 'parity/content/biomes',
    owner: 'mc-worldgen',
    scope: 'foundation',
    status: 'unverified',
    summary: 'Biome set: the reference ships 12 biome kinds; the composed biome-classifier kind count is unverified.',
    management: 'audit-only',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('packages/world/domain/biome-classifier.ts', 'Reference biome classifier (12 kinds).'),
      referenceSource('docs/reference/vanilla-parity.md', 'Content inventory: Biomes 12.'),
    ]),
    unverifiedReason: 'mc-worldgen biome-classifier exists but the 12-kind count has no host assertion against vanilla.',
  },
  {
    id: 'parity/content/texture-atlas',
    owner: 'mc-render',
    scope: 'foundation',
    status: 'unverified',
    summary: 'Texture atlas: the reference generates 140 tiles; the composed atlas tile count is unverified.',
    management: 'audit-only',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Content inventory: Texture atlas 140 tiles.'),
    ]),
    unverifiedReason: 'no composed texture-atlas tile count has been located or asserted against the reference 140.',
  },

  // -- Core survival loop --
  {
    id: 'parity/survival/movement',
    owner: 'mc-physics',
    scope: 'stable-library',
    status: 'implemented',
    summary: 'Walk/sprint/sneak/jump movement is implemented and tested in mc-physics; the reference measured live speeds are not re-measured against vanilla constants.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-physics', 'src/domain/movement.ts', 'Movement model and speed constants.', PIN.physics),
      test('mc-physics', 'test/movement.test.ts', 'Movement invariants.', PIN.physics),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Movement measured live: 4.18 / 6.0 / jump 1.21.'),
    ]),
  },
  {
    id: 'parity/survival/mining',
    owner: 'mx-gameplay',
    scope: 'experience',
    status: 'implemented',
    summary: 'Hold-to-break mining, tool tiers, harvest gating, and break progress are implemented and tested.',
    management: 'downstream-runtime',
    evidence: [
      source('mx-gameplay', 'src/domain/interactions/block-loot.ts', 'Mining block-loot rules.', PIN.gameplay),
      test('mx-gameplay', 'test/mining-progress.test.ts', 'Mining progress tests.', PIN.gameplay),
      test('mx-gameplay', 'test/block-loot.test.ts', 'Block loot tests.', PIN.gameplay),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Mining (hold-to-break, tool tiers, harvest gating).'),
    ]),
  },
  {
    id: 'parity/survival/placement',
    owner: 'mx-gameplay',
    scope: 'experience',
    status: 'implemented',
    summary: 'Face-adjacent block placement is implemented and tested.',
    management: 'downstream-runtime',
    evidence: [
      source('mx-gameplay', 'src/domain/interactions/place-block.ts', 'Block placement interaction.', PIN.gameplay),
      test('mx-gameplay', 'test/place-block.test.ts', 'Placement tests.', PIN.gameplay),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Block placement (face-adjacent, right-click).'),
    ]),
  },
  {
    id: 'parity/survival/drops',
    owner: 'mx-gameplay',
    scope: 'experience',
    status: 'implemented',
    summary: 'Dropped-item gravity, ground rest, merge, pickup, and despawn are implemented and tested.',
    management: 'downstream-runtime',
    evidence: [
      source('mx-gameplay', 'src/domain/mob/mob-drop.ts', 'Mob/item drop rules.', PIN.gameplay),
      test('mx-gameplay', 'test/dropped-item-lifetime.test.ts', 'Dropped-item lifetime and despawn.', PIN.gameplay),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Drops (gravity, ground rest, merge, pickup, despawn).'),
    ]),
  },
  {
    id: 'parity/survival/hunger',
    owner: 'mc-sim',
    scope: 'foundation',
    status: 'implemented',
    summary: 'Hunger, saturation, exhaustion, starvation, and eating are implemented and tested.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-sim', 'src/domain/vitals-hunger.ts', 'Hunger vitals model.', PIN.sim),
      test('mc-sim', 'test/vitals.test.ts', 'Vitals (hunger/saturation) tests.', PIN.sim),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Hunger / saturation / exhaustion / starvation / eating.'),
    ]),
  },
  {
    id: 'parity/survival/health-fall-regen',
    owner: 'mc-sim',
    scope: 'foundation',
    status: 'implemented',
    summary: 'Health, fall damage, and regeneration are implemented and tested.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-sim', 'src/domain/vitals-health.ts', 'Health vitals model.', PIN.sim),
      test('mc-sim', 'test/vitals.test.ts', 'Vitals tests.', PIN.sim),
      test('mx-gameplay', 'test/fall-damage.test.ts', 'Fall-damage rules.', PIN.gameplay),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Health, fall damage (ceil(d-3)), regen.'),
    ]),
  },
  {
    id: 'parity/survival/death-respawn',
    owner: 'mx-gameplay',
    scope: 'experience',
    status: 'implemented',
    summary: 'Death scattering items and respawn are implemented and tested.',
    management: 'downstream-runtime',
    evidence: [
      source('mx-gameplay', 'src/domain/mob/mob-drop.ts', 'Death item scatter.', PIN.gameplay),
      test('mx-gameplay', 'test/dropped-item-death.test.ts', 'Death item-scatter tests.', PIN.gameplay),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Death -> item scatter -> respawn (bed spawn honored).'),
    ]),
  },
  {
    id: 'parity/survival/save-load',
    owner: 'mc-save',
    scope: 'stable-library',
    status: 'implemented',
    summary: 'Versioned save envelopes, migration, and IndexedDB persistence round-trip are implemented and tested.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-save', 'src/domain/envelope.ts', 'Versioned save envelope.', PIN.save),
      test('mc-save', 'test/format-roundtrip.test.ts', 'Format round-trip tests.', PIN.save),
      test('mc-save', 'test/migration.test.ts', 'Migration tests.', PIN.save),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Save/load (position, inventory, XP, equipment, hunger, time, chests, furnaces, crops, entities).'),
    ]),
  },
  {
    id: 'parity/survival/day-night',
    owner: 'mc-sim',
    scope: 'foundation',
    status: 'implemented',
    summary: 'The 20-minute day/night cycle is implemented and tested.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-sim', 'src/domain/time-of-day.ts', 'Time-of-day model.', PIN.sim),
      test('mc-sim', 'test/time-of-day.test.ts', 'Time tests.', PIN.sim),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Day/night cycle (20-min day, twilight, moon phases).'),
    ]),
  },
  {
    id: 'parity/survival/xp',
    owner: 'mc-sim',
    scope: 'foundation',
    status: 'partial',
    summary: 'Experience levels (levelling curve, level-for-total, add-experience) are implemented and tested in mc-sim vitals-experience; XP orbs and the mending hook are not evidenced.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-sim', 'src/domain/vitals-experience.ts', 'Experience levelling curve and level math.', PIN.sim),
      test('mc-sim', 'test/vitals.test.ts', 'Experience regression tests (NaN award, levelling curve).', PIN.sim),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'XP (orbs, levels, mending hook).'),
    ]),
  },

  // -- Crafting & stations --
  {
    id: 'parity/crafting/grid-2x2',
    owner: 'mc-sim',
    scope: 'foundation',
    status: 'implemented',
    summary: '2x2 inventory crafting is implemented and tested.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-sim', 'src/domain/crafting.ts', 'Crafting model.', PIN.sim),
      test('mc-sim', 'test/crafting.test.ts', 'Crafting tests.', PIN.sim),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', '2x2 inventory crafting + recipe book.'),
    ]),
  },
  {
    id: 'parity/crafting/grid-3x3',
    owner: 'mc-sim',
    scope: 'foundation',
    status: 'implemented',
    summary: '3x3 shaped table crafting is implemented and tested.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-sim', 'src/domain/crafting.ts', 'Shaped crafting model.', PIN.sim),
      test('mc-sim', 'test/crafting.test.ts', 'Crafting tests.', PIN.sim),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', '3x3 shaped crafting with interactive grid.'),
    ]),
  },
  {
    id: 'parity/crafting/furnace',
    owner: 'mx-gameplay',
    scope: 'experience',
    status: 'implemented',
    summary: 'Furnace select-by-open, fuel burn, output slot, and XP are implemented and tested.',
    management: 'downstream-runtime',
    evidence: [
      source('mx-gameplay', 'src/domain/interactions/advance-furnace.ts', 'Furnace advancement.', PIN.gameplay),
      test('mx-gameplay', 'test/advance-furnace.test.ts', 'Furnace tests.', PIN.gameplay),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Furnace (select-by-open, fuel burn, output + XP).'),
    ]),
  },
  {
    id: 'parity/crafting/chest',
    owner: 'mc-sim',
    scope: 'foundation',
    status: 'implemented',
    summary: 'Chest storage (27 slots) and inventory persistence are implemented and tested.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-sim', 'src/domain/inventory.ts', 'Inventory and container model.', PIN.sim),
      test('mc-sim', 'test/inventory.test.ts', 'Inventory tests.', PIN.sim),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Chest storage (27 slots, cursor drag UI, persistence).'),
    ]),
  },
  {
    id: 'parity/crafting/brewing',
    owner: 'mx-gameplay',
    scope: 'experience',
    status: 'implemented',
    summary: 'Brewing stand recipes (wart->awkward->potions, glowstone, redstone) are implemented and tested.',
    management: 'downstream-runtime',
    evidence: [
      source('mx-gameplay', 'src/domain/brewing.ts', 'Brewing rules.', PIN.gameplay),
      test('mx-gameplay', 'test/brewing.test.ts', 'Brewing tests.', PIN.gameplay),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Brewing stand (wart->awkward->potions, glowstone amplify, redstone extend).'),
    ]),
  },
  {
    id: 'parity/crafting/anvil',
    owner: 'mc-kernel',
    scope: 'kernel-contract',
    status: 'implemented',
    summary: 'Anvil XP-cost repair planning and rename are implemented and tested in the kernel vocabulary.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-kernel', 'src/domain/anvil.ts', 'Anvil planning model.', PIN.kernel),
      test('mc-kernel', 'test/anvil.test.ts', 'Anvil tests.', PIN.kernel),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Anvil (XP-cost repair + rename).'),
    ]),
  },
  {
    id: 'parity/crafting/enchanting-table',
    owner: 'mc-kernel',
    scope: 'kernel-contract',
    status: 'implemented',
    summary: 'Enchanting table (lapis + levels, enchantment set) is implemented and tested in the kernel vocabulary.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-kernel', 'src/domain/enchantment-table.ts', 'Enchanting table model.', PIN.kernel),
      test('mc-kernel', 'test/enchantment-table.test.ts', 'Enchanting table tests.', PIN.kernel),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Enchanting table (lapis + levels, 24 enchantments).'),
    ]),
  },

  // -- Combat --
  {
    id: 'parity/combat/melee',
    owner: 'mx-gameplay',
    scope: 'experience',
    status: 'implemented',
    summary: 'Melee damage tiers, crits, knockback, attack cooldown, and durability are implemented and tested.',
    management: 'downstream-runtime',
    evidence: [
      source('mx-gameplay', 'src/domain/mob/hostile-combat.ts', 'Combat resolution.', PIN.gameplay),
      test('mx-gameplay', 'test/melee-attack.test.ts', 'Melee attack tests.', PIN.gameplay),
      test('mx-gameplay', 'test/hostile-combat.test.ts', 'Hostile combat tests.', PIN.gameplay),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Melee: damage tiers, crits, knockback, cooldown, durability.'),
    ]),
  },
  {
    id: 'parity/combat/bow',
    owner: 'mx-gameplay',
    scope: 'experience',
    status: 'implemented',
    summary: 'Bow charge scaling, hitscan, and enchantment hooks are implemented and tested.',
    management: 'downstream-runtime',
    evidence: [
      source('mx-gameplay', 'src/domain/interactions/bow-shot.ts', 'Bow shot resolution.', PIN.gameplay),
      source('mx-gameplay', 'src/domain/interactions/draw-bow.ts', 'Bow charge draw.', PIN.gameplay),
      test('mx-gameplay', 'test/bow.test.ts', 'Bow charge and projectile tests.', PIN.gameplay),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Bow: charge scaling, hitscan + LOS, Power/Punch/Infinity/Unbreaking.'),
    ]),
  },
  {
    id: 'parity/combat/armor',
    owner: 'mx-gameplay',
    scope: 'experience',
    status: 'implemented',
    summary: 'Four armor tiers across four slots with damage reduction are implemented and tested.',
    management: 'downstream-runtime',
    evidence: [
      source('mx-gameplay', 'src/domain/combat/armor.ts', 'Armor model.', PIN.gameplay),
      test('mx-gameplay', 'test/armor.test.ts', 'Armor tests.', PIN.gameplay),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Armor: 4 tiers x 4 slots, damage reduction.'),
    ]),
  },
  {
    id: 'parity/combat/shield',
    owner: 'mx-gameplay',
    scope: 'experience',
    status: 'unverified',
    summary: 'Shield blocking is documented in the reference; no shield-defense source or assertion has been located in the composed packages.',
    management: 'downstream-runtime',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Shield blocking.'),
    ]),
    unverifiedReason: 'no shield-defense source/test located in mx-gameplay (combat/armor.ts is armor, not blocking); needs re-search before asserting absent.',
  },
  {
    id: 'parity/combat/status-effects',
    owner: 'mx-gameplay',
    scope: 'experience',
    status: 'partial',
    summary: 'The status-effect model is implemented and tested; the HUD-chip display of active effects is not evidenced.',
    management: 'downstream-runtime',
    evidence: [
      source('mx-gameplay', 'src/domain/status-effect.ts', 'Status effect model.', PIN.gameplay),
      test('mx-gameplay', 'test/status-effect.test.ts', 'Status effect tests.', PIN.gameplay),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Status effects with HUD chips (Speed, Slowness, Regen, Hunger...).'),
    ]),
  },
  {
    id: 'parity/combat/hit-feedback',
    owner: 'mc-render',
    scope: 'foundation',
    status: 'unverified',
    summary: 'Hit-stop, tracers, directional damage indicator, and gameplay particles are in the reference; composed wiring is unverified.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-render', 'src/domain/particle-pool.ts', 'Particle pool exists; does not by itself prove hit-stop/tracer/damage-indicator wiring.', PIN.render),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Hit feedback: hit-stop, tracers, directional damage indicator, particles.'),
      referenceSource('packages/rendering/infrastructure/particles/particle-system.ts', 'Reference particle system and composition-layer bundle.'),
    ]),
    unverifiedReason: 'composed hit-stop/tracer/damage-indicator wiring and particle emission for block/mob events not located in the host.',
  },

  // -- World generation & progression --
  {
    id: 'parity/worldgen/terrain-biomes',
    owner: 'mc-worldgen',
    scope: 'foundation',
    status: 'implemented',
    summary: 'fBm terrain and biome distribution are implemented and tested.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-worldgen', 'src/domain/terrain.ts', 'Terrain generation.', PIN.worldgen),
      source('mc-worldgen', 'src/domain/biome.ts', 'Biome model.', PIN.worldgen),
      test('mc-worldgen', 'test/terrain-levels.test.ts', 'Terrain level tests.', PIN.worldgen),
      test('mc-worldgen', 'test/biome-and-trees.test.ts', 'Biome and tree tests.', PIN.worldgen),
    ],
    reference: reference('implemented', [
      referenceSource('packages/world/domain/noise-primitives.ts', 'Reference fBm noise primitives.'),
      referenceSource('docs/reference/vanilla-parity.md', 'fBm terrain, 13 biomes, rivers/lakes with graded shores.'),
    ]),
  },
  {
    id: 'parity/worldgen/caves-ores',
    owner: 'mc-worldgen',
    scope: 'foundation',
    status: 'implemented',
    summary: 'Caves, ravines, and ores (fortune/silk-touch aware) are implemented and tested.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-worldgen', 'src/domain/carver.ts', 'Cave/ravine carving.', PIN.worldgen),
      source('mc-worldgen', 'src/domain/ore.ts', 'Ore placement.', PIN.worldgen),
      test('mc-worldgen', 'test/carver.test.ts', 'Carver tests.', PIN.worldgen),
      test('mc-worldgen', 'test/ore.test.ts', 'Ore tests.', PIN.worldgen),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Caves, ravines, ores (fortune/silk-touch aware), gravel/flint.'),
    ]),
  },
  {
    id: 'parity/worldgen/trees-farming',
    owner: 'mc-worldgen',
    scope: 'foundation',
    status: 'implemented',
    summary: 'Biome-variant trees and crop farming (hoe/till/bonemeal) are implemented and tested; passive animals are tracked separately.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-worldgen', 'src/domain/tree-placement.ts', 'Tree placement.', PIN.worldgen),
      test('mc-worldgen', 'test/biome-and-trees.test.ts', 'Tree tests.', PIN.worldgen),
      test('mx-gameplay', 'test/till-soil.test.ts', 'Hoe/till farming tests.', PIN.gameplay),
      test('mx-gameplay', 'test/plant-crop.test.ts', 'Crop planting tests.', PIN.gameplay),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Trees (biome variants), crops + farming (hoe/till/bonemeal), animals.'),
    ]),
  },
  {
    id: 'parity/worldgen/passive-animals',
    owner: 'mx-gameplay',
    scope: 'experience',
    status: 'unimplemented',
    summary: 'Passive animals and breeding are absent from the composed game: no cow/pig/sheep/chicken/bat/squid/bee mob or breeding domain exists in mx-gameplay at the pin.',
    management: 'downstream-runtime',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('packages/entity/domain/mob/breeding.ts', 'Reference breeding domain.'),
      referenceSource('docs/reference/vanilla-parity.md', 'Animals are part of the reference world-gen row.'),
    ]),
  },
  {
    id: 'parity/worldgen/villages',
    owner: 'mc-worldgen',
    scope: 'foundation',
    status: 'implemented',
    summary: 'Villages are implemented in mc-worldgen (village.ts) and trading in mx-gameplay; full seed-deterministic village simulation parity is unverified.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-worldgen', 'src/domain/village.ts', 'Village generation.', PIN.worldgen),
      test('mc-worldgen', 'test/village.test.ts', 'Village tests.', PIN.worldgen),
      test('mx-gameplay', 'test/villager-trade.test.ts', 'Villager trading tests.', PIN.gameplay),
    ],
    reference: reference('implemented', [
      referenceSource('packages/entity/domain/village/village-creation.ts', 'Reference full village simulation (placement, growth, population).'),
      referenceSource('docs/reference/vanilla-parity.md', 'Villages (seed-deterministic sites, houses, farms, villagers, trading).'),
    ]),
  },
  {
    id: 'parity/worldgen/structures',
    owner: 'mc-worldgen',
    scope: 'foundation',
    status: 'implemented',
    summary: 'Structure generation (temples, monuments, strongholds, and others) is implemented and tested as single-chunk variants.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-worldgen', 'src/domain/natural-structure.ts', 'Natural structure model.', PIN.worldgen),
      source('mc-worldgen', 'src/domain/stronghold-structure.ts', 'Stronghold structure.', PIN.worldgen),
      test('mc-worldgen', 'test/natural-structure.test.ts', 'Natural structure tests.', PIN.worldgen),
      test('mc-worldgen', 'test/structure-siting.test.ts', 'Structure siting tests.', PIN.worldgen),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Structures: temples, ocean monument, woodland mansion, shipwreck, stronghold.'),
    ]),
  },
  {
    id: 'parity/worldgen/nether',
    owner: 'mc-worldgen',
    scope: 'foundation',
    status: 'implemented',
    summary: 'Nether terrain and portal travel (8:1) are implemented and tested.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-worldgen', 'src/domain/nether-terrain.ts', 'Nether terrain.', PIN.worldgen),
      test('mc-worldgen', 'test/nether-terrain.test.ts', 'Nether terrain tests.', PIN.worldgen),
      test('mx-gameplay', 'test/portal-travel.test.ts', 'Portal travel tests.', PIN.gameplay),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Nether (portal travel 8:1, netherrack/soul-sand terrain, fortress, blazes).'),
    ]),
  },
  {
    id: 'parity/worldgen/end-dragon',
    owner: 'mx-gameplay',
    scope: 'experience',
    status: 'partial',
    summary: 'The Ender Dragon fight is implemented and tested but one dragon phase is deliberately excluded (per the existing gameplay catalog).',
    management: 'downstream-runtime',
    evidence: [
      source('mx-gameplay', 'src/domain/mob/ender-dragon-encounter.ts', 'Ender dragon encounter.', PIN.gameplay),
      test('mx-gameplay', 'test/ender-dragon-encounter.test.ts', 'Ender dragon encounter tests.', PIN.gameplay),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'The End (eye-of-ender gate, dragon fight, egg + return portal).'),
    ]),
  },
  {
    id: 'parity/worldgen/weather',
    owner: 'mx-gameplay',
    scope: 'experience',
    status: 'implemented',
    summary: 'Rain/thunder with lightning damage and snow-biome precipitation are implemented and tested.',
    management: 'downstream-runtime',
    evidence: [
      source('mx-gameplay', 'src/domain/weather.ts', 'Weather model.', PIN.gameplay),
      test('mx-gameplay', 'test/weather.test.ts', 'Weather tests.', PIN.gameplay),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Weather (rain/thunder + lightning damage, snow biome precipitation).'),
    ]),
  },
  {
    id: 'parity/worldgen/sleep',
    owner: 'mx-gameplay',
    scope: 'experience',
    status: 'partial',
    summary: 'Bed sleeping, night skip, and spawn set are implemented and tested; the fade overlay UI is not evidenced.',
    management: 'downstream-runtime',
    evidence: [
      source('mx-gameplay', 'src/domain/bed-sleep.ts', 'Bed sleep lifecycle.', PIN.gameplay),
      test('mx-gameplay', 'test/bed-sleep.test.ts', 'Bed sleep tests.', PIN.gameplay),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Sleep (bed, night skip, spawn set, fade overlay).'),
    ]),
  },
  {
    id: 'parity/survival/creative-flight',
    owner: 'mx-gameplay',
    scope: 'experience',
    status: 'unimplemented',
    summary: 'Creative-mode flight is absent: no flight/noclip domain exists in mc-physics, mc-sim, or mx-gameplay at the pins (glide.ts is elytra glide, not creative flight).',
    management: 'downstream-runtime',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('packages/entity/domain/flight.ts', 'Reference creative-flight domain with DEFAULT_FLY_VERTICAL_SPEED.'),
    ]),
  },

  // -- Redstone --
  {
    id: 'parity/redstone/basic-components',
    owner: 'mx-redstone',
    scope: 'experience',
    status: 'implemented',
    summary: 'Wire, torch, lever, button, pressure plate, and lamp power propagation are implemented and tested.',
    management: 'downstream-runtime',
    evidence: [
      source('mx-redstone', 'src/domain/power-graph.ts', 'Power propagation graph.', PIN.redstone),
      source('mx-redstone', 'src/domain/pressure-plate.ts', 'Pressure plate rule.', PIN.redstone),
      test('mx-redstone', 'test/power-graph.test.ts', 'Power graph tests.', PIN.redstone),
      test('mx-redstone', 'test/pressure-plate.test.ts', 'Pressure plate tests.', PIN.redstone),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Wire, torch, lever, button, pressure plate, lamp.'),
    ]),
  },
  {
    id: 'parity/redstone/repeater',
    owner: 'mx-redstone',
    scope: 'experience',
    status: 'implemented',
    summary: 'Repeater delay and button pulse timing are implemented and tested.',
    management: 'downstream-runtime',
    evidence: [
      source('mx-redstone', 'src/domain/power-timing.ts', 'Repeater delay and button pulse.', PIN.redstone),
      test('mx-redstone', 'test/power-timing.test.ts', 'Power timing tests.', PIN.redstone),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Repeater (rear-cell power -> full-strength re-emission, 1-tick delay).'),
    ]),
  },
  {
    id: 'parity/redstone/piston',
    owner: 'mx-redstone',
    scope: 'experience',
    status: 'implemented',
    summary: 'Piston push planning and sticky-pull planning are implemented and tested against the kernel adhesion contract.',
    management: 'downstream-runtime',
    evidence: [
      source('mx-redstone', 'src/domain/piston.ts', 'Piston push/pull planning.', PIN.redstone),
      test('mx-redstone', 'test/piston.test.ts', 'Piston tests.', PIN.redstone),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Piston (12-block trains, sticky semantics, arm lifecycle).'),
    ]),
  },
  {
    id: 'parity/redstone/observer',
    owner: 'mx-redstone',
    scope: 'experience',
    status: 'implemented',
    summary: 'Observer pulses on watched-block change with a 2-tick pulse are implemented and tested.',
    management: 'downstream-runtime',
    evidence: [
      source('mx-redstone', 'src/domain/observer.ts', 'Observer rule.', PIN.redstone),
      test('mx-redstone', 'test/observer.test.ts', 'Observer tests.', PIN.redstone),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Observer (watched-block change, 2-tick pulse).'),
    ]),
  },
  {
    id: 'parity/redstone/hopper',
    owner: 'mx-redstone',
    scope: 'experience',
    status: 'partial',
    summary: 'The hopper redstone-rule slice (transfer cadence) is implemented; dropped-item to chest transfer is not evidenced (item interaction is out of scope).',
    management: 'downstream-runtime',
    evidence: [
      source('mx-redstone', 'src/domain/hopper.ts', 'Hopper transfer cadence.', PIN.redstone),
      test('mx-redstone', 'test/hopper.test.ts', 'Hopper tests.', PIN.redstone),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Hopper (down-only transfer into chest below; simplified vs vanilla).'),
    ]),
  },
  {
    id: 'parity/redstone/comparator',
    owner: 'mx-redstone',
    scope: 'experience',
    status: 'implemented',
    summary: 'Comparator compare/subtract modes are implemented and tested.',
    management: 'downstream-runtime',
    evidence: [
      source('mx-redstone', 'src/domain/comparator.ts', 'Comparator rules.', PIN.redstone),
      test('mx-redstone', 'test/comparator.test.ts', 'Comparator tests.', PIN.redstone),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Comparator (compare and subtract modes).'),
    ]),
  },
  {
    id: 'parity/redstone/dispenser',
    owner: 'mx-redstone',
    scope: 'experience',
    status: 'partial',
    summary: 'The dispenser redstone-rule slice (rising edge) is implemented; item/projectile behavior (arrow firing, TNT detonation) is out of scope and not evidenced.',
    management: 'downstream-runtime',
    evidence: [
      source('mx-redstone', 'src/domain/dispenser.ts', 'Dispenser rising-edge rule.', PIN.redstone),
      test('mx-redstone', 'test/dispenser.test.ts', 'Dispenser tests.', PIN.redstone),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Dispenser (rising-edge draw, ARROW projectiles, TNT detonation).'),
    ]),
  },

  // -- Multiplayer (co-op) --
  {
    id: 'parity/multiplayer/seed-handshake',
    owner: 'mx-multiplayer',
    scope: 'experience',
    status: 'partial',
    summary: 'Transport and protocol are implemented and tested but the authoritative command application is only 4 of 20 tags and unwired from the compose frame pipeline.',
    management: 'downstream-runtime',
    evidence: [
      source('mx-multiplayer', 'src/domain/protocol.ts', 'Synchronization protocol.', PIN.multiplayer),
      source('mx-multiplayer', 'src/domain/transport.ts', 'Transport contract.', PIN.multiplayer),
      test('mx-multiplayer', 'test/transport.test.ts', 'Transport tests.', PIN.multiplayer),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Seed handshake + world adoption, block-edit log replay on join.'),
    ]),
  },
  {
    id: 'parity/multiplayer/entity-authority',
    owner: 'mx-multiplayer',
    scope: 'experience',
    status: 'partial',
    summary: 'Entity host authority with reassign-on-leave maps to the partial authoritative command application (entity pickup among the 4 wired tags).',
    management: 'downstream-runtime',
    evidence: [
      source('mx-multiplayer', 'src/application/server/command-application.ts', 'applyAuthoritativeCommand: 4 of 20 tags write through.', PIN.multiplayer),
      test('mx-multiplayer', 'test/command-application.test.ts', 'Command application tests.', PIN.multiplayer),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Entity host authority with reassign-on-leave, ghost cleanup.'),
    ]),
  },
  {
    id: 'parity/multiplayer/player-time-sync',
    owner: 'mx-multiplayer',
    scope: 'experience',
    status: 'partial',
    summary: 'Player, time-of-day, explosion, and portal replication map to the partial authoritative command set.',
    management: 'downstream-runtime',
    evidence: [
      source('mx-multiplayer', 'src/domain/protocol.ts', 'Replication protocol tags.', PIN.multiplayer),
      test('mx-multiplayer', 'test/transport.test.ts', 'Transport tests.', PIN.multiplayer),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Player sync, time-of-day sync, explosion/portal replication.'),
    ]),
  },
  {
    id: 'parity/multiplayer/reconnect-binding',
    owner: 'mx-multiplayer',
    scope: 'experience',
    status: 'unverified',
    summary: 'Reconnect binding (isSelf echo) is in the reference; the composed connection module is an abstract state-transition model with no isSelf assertion.',
    management: 'downstream-runtime',
    evidence: [
      source('mx-multiplayer', 'src/domain/connection.ts', 'Connection lifecycle state transitions.', PIN.multiplayer),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Reconnect binding (isSelf echo).'),
    ]),
    unverifiedReason: 'connection.ts is an abstract state-transition model; no isSelf-echo behavior or assertion has been located.',
  },
  {
    id: 'parity/multiplayer/dedicated-server',
    owner: 'mx-multiplayer',
    scope: 'experience',
    status: 'partial',
    summary: 'Compose-original extension: an authoritative server with per-subsystem wire protocols is implemented and tested; dedicated-server scale, anti-cheat, and chunk-delta compression are unverified.',
    management: 'downstream-runtime',
    evidence: [
      source('mx-multiplayer', 'src/application/server/command-application.ts', 'Authoritative command dispatch.', PIN.multiplayer),
      source('mx-multiplayer', 'src/domain/protocol.ts', 'Per-subsystem wire protocol union.', PIN.multiplayer),
      test('mx-multiplayer', 'test/command-application.test.ts', 'Command application tests.', PIN.multiplayer),
    ],
    reference: reference('absent', [
      referenceSource('docs/reference/vanilla-parity.md', 'Dedicated-server scale, anti-cheat, chunk delta compression marked as a reference gap (co-op only).'),
    ]),
  },

  // -- UX & accessibility --
  {
    id: 'parity/ux/difficulty-selector',
    owner: 'mc-sim',
    scope: 'foundation',
    status: 'implemented',
    summary: 'The difficulty selector is implemented and persisted through settings.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-sim', 'src/application/settings-service.ts', 'Settings service.', PIN.sim),
      test('mc-sim', 'test/settings.test.ts', 'Settings tests.', PIN.sim),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Difficulty selector (peaceful/easy/normal/hard), persisted.'),
    ]),
  },
  {
    id: 'parity/ux/key-remapping',
    owner: 'mc-render',
    scope: 'foundation',
    status: 'partial',
    summary: 'Key bindings are implemented and tested; the click-to-capture remapping UI flow is not evidenced.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-render', 'src/domain/input-bindings.ts', 'Input bindings.', PIN.render),
      test('mc-render', 'test/input.test.ts', 'Input tests.', PIN.render),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Full key remapping (click-to-capture, blank=default).'),
    ]),
  },
  {
    id: 'parity/ux/reduced-motion-ui-scale',
    owner: 'mx-ui',
    scope: 'experience',
    status: 'unverified',
    summary: 'Reduced-motion (camera bob/roll) and UI scale 75-150% are in the reference; composed wiring is unverified.',
    management: 'downstream-runtime',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Reduced motion (camera bob/roll), UI scale 75-150%.'),
    ]),
    unverifiedReason: 'no reduced-motion or UI-scale control located in mx-ui settings or the host settings surface.',
  },
  {
    id: 'parity/ux/gamepad',
    owner: 'mc-render',
    scope: 'foundation',
    status: 'unverified',
    summary: 'mc-render ships a gamepad input domain and adapter, but the compose host construction/wiring of the adapter is unproven.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-render', 'src/domain/gamepad-input.ts', 'Gamepad input domain.', PIN.render),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Gamepad: sticks, face buttons, triggers->mouse, bumpers->hotbar.'),
    ]),
    unverifiedReason: 'mc-render gamepad-input domain exists but the browser gamepad-input-adapter wiring into the compose host input stage is unproven.',
  },
  {
    id: 'parity/ux/onboarding',
    owner: 'mx-ui',
    scope: 'experience',
    status: 'unverified',
    summary: 'Onboarding hints and How-to-Play are in the reference; composed first-run onboarding flow is unverified.',
    management: 'downstream-runtime',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Onboarding hints ("Quick Controls", dismissible), How to Play.'),
    ]),
    unverifiedReason: 'mx-ui session overlays exist but no onboarding-specific DOM/flow has been located in the host.',
  },
  {
    id: 'parity/ux/graphics-presets-adaptive',
    owner: 'mc-render',
    scope: 'foundation',
    status: 'unverified',
    summary: 'Graphics presets (low->ultra) and per-pass toggles are in the reference; composed preset gating and adaptive downgrade are unverified.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-render', 'src/domain/post-processing.ts', 'Post-processing preset values.', PIN.render),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Graphics presets (low->ultra) + per-pass toggles + adaptive quality.'),
    ]),
    unverifiedReason: 'mc-render post-processing presets exist but the compose host preset chain and runtime adaptive downgrade (FR-1.2/FR-4.5) are unproven.',
  },
  {
    id: 'parity/ux/f3-overlay',
    owner: 'mx-ui',
    scope: 'experience',
    status: 'unverified',
    summary: 'The F3 debug overlay is in the reference; composed F3 input-to-overlay wiring is unverified.',
    management: 'downstream-runtime',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'F3 debug overlay.'),
    ]),
    unverifiedReason: 'no F3 key handler or debug overlay DOM/update located in the compose host or mx-ui surface.',
  },
  {
    id: 'parity/ux/screenshot-key',
    owner: 'mx-ui',
    scope: 'experience',
    status: 'unverified',
    summary: 'The screenshot key is in the reference; composed screenshot capture wiring is unverified.',
    management: 'downstream-runtime',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Screenshot key.'),
    ]),
    unverifiedReason: 'no screenshot key binding or capture handler located in the host.',
  },
  {
    id: 'parity/ux/pause-settings-savequit',
    owner: 'mc-sim',
    scope: 'foundation',
    status: 'partial',
    summary: 'Settings persistence is implemented; the full pause/save-quit menu flow is not evidenced as a single verified path.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-sim', 'src/application/settings-service.ts', 'Settings service.', PIN.sim),
      test('mc-sim', 'test/settings.test.ts', 'Settings tests.', PIN.sim),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Pause/settings/save-quit flow.'),
    ]),
  },
  {
    id: 'parity/ux/colorblind',
    owner: 'mx-ui',
    scope: 'experience',
    status: 'unverified',
    summary: 'Colorblind correction (protanopia/deuteranopia/tritanopia) is in the reference; composed implementation is unverified.',
    management: 'downstream-runtime',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Colorblind correction (protanopia/deuteranopia/tritanopia).'),
    ]),
    unverifiedReason: 'no colorblind daltonization path located in mx-ui or the host post-processing/settings surface.',
  },
  {
    id: 'parity/ux/captions',
    owner: 'mc-audio',
    scope: 'stable-library',
    status: 'implemented',
    summary: 'Sound-cue captions (work with audio muted) are implemented in mc-audio and covered by the compose audio runtime; the aria-live DOM attribute is not separately re-verified.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-audio', 'src/domain/caption.ts', 'Caption event model.', PIN.audio),
      test('mc-audio', 'test/caption-gate.test.ts', 'Caption gate tests.', PIN.audio),
      test('mc-audio', 'test/music-and-captions.test.ts', 'Music and captions tests.', PIN.audio),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Sound-cue captions (work with audio muted, aria-live).'),
    ]),
  },
  {
    id: 'parity/ux/fov-celebration',
    owner: 'mx-ui',
    scope: 'experience',
    status: 'unverified',
    summary: 'FOV slider 30-110 degrees and level-up/achievement celebration cues are in the reference; composed wiring is unverified.',
    management: 'downstream-runtime',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'FOV slider 30-110, level-up/achievement celebration cues.'),
    ]),
    unverifiedReason: 'FOV slider and celebration-cue wiring not located in the host settings/surface.',
  },

  // -- Known gaps (reference-marked partial) --
  {
    id: 'parity/gap/modding',
    owner: 'mc-compose',
    scope: 'composition',
    status: 'partial',
    summary: 'The reference ships a data-driven custom-recipe surface; compose exposes a modding entry point (existing compose catalog) but no recipe-pack surface.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-compose', 'src/domain/composition.ts', 'Modding entry point is part of composition.', PIN.compose),
    ],
    reference: reference('partial', [
      referenceSource('docs/reference/vanilla-parity.md', 'Modding: data-driven custom recipe packs via localStorage; no scripting API.'),
    ]),
  },
  {
    id: 'parity/gap/boats',
    owner: 'mx-gameplay',
    scope: 'experience',
    status: 'partial',
    summary: 'Boat riding as a movement modality is implemented and tested; a parked/free-floating boat entity remains absent.',
    management: 'downstream-runtime',
    evidence: [
      source('mx-gameplay', 'src/domain/vehicle/vehicle-motion.ts', 'Vehicle motion includes boat modality.', PIN.gameplay),
      test('mx-gameplay', 'test/vehicle-motion.test.ts', 'Vehicle motion tests.', PIN.gameplay),
    ],
    reference: reference('partial', [
      referenceSource('docs/reference/vanilla-parity.md', 'Boats: riding modality shipped; parked boat entity remains absent.'),
    ]),
  },
  {
    id: 'parity/gap/minecarts',
    owner: 'mx-gameplay',
    scope: 'experience',
    status: 'partial',
    summary: 'Minecart riding and rail curves are implemented and tested (0.6.0); a parked cart entity, rail junctions, and slope gravity remain absent.',
    management: 'downstream-runtime',
    evidence: [
      source('mx-gameplay', 'src/domain/vehicle/rail-shape.ts', 'Rail shape and curve steering.', PIN.gameplay),
      test('mx-gameplay', 'test/vehicle-rail-simulation.test.ts', 'Closed-circuit rail simulation tests.', PIN.gameplay),
    ],
    reference: reference('partial', [
      referenceSource('docs/reference/vanilla-parity.md', 'Minecarts: riding + powered rails; parked entity, curves/junctions, slope gravity absent.'),
    ]),
  },
  {
    id: 'parity/gap/ocean-depth',
    owner: 'mc-worldgen',
    scope: 'foundation',
    status: 'unverified',
    summary: 'Kelp forests and seagrass are in the reference; guardians and deepslate cave variety are reference gaps; composed ocean-depth content is unverified.',
    management: 'downstream-runtime',
    evidence: [],
    reference: reference('partial', [
      referenceSource('docs/reference/vanilla-parity.md', 'Ocean depth: kelp + seagrass shipped; guardians and deepslate variety remain.'),
    ]),
    unverifiedReason: 'composed kelp/seagrass/guardian ocean-depth content has not been located in mc-worldgen at the pin.',
  },
  {
    id: 'parity/gap/audio-live',
    owner: 'mc-audio',
    scope: 'stable-library',
    status: 'implemented',
    summary: 'The audio pipeline was live-verified in the reference and is implemented in mc-audio (WebAudio surface).',
    management: 'downstream-runtime',
    evidence: [
      source('mc-audio', 'src/domain/webaudio-surface.ts', 'WebAudio integration surface.', PIN.audio),
      test('mc-audio', 'test/webaudio-surface.test.ts', 'Surface tests.', PIN.audio),
    ],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Audio live validation RESOLVED (48 kHz, oscillator/gain scheduling).'),
    ]),
  },

  // -- Compose-original extensions --
  {
    id: 'parity/extension/wither',
    owner: 'mx-gameplay',
    scope: 'experience',
    status: 'implemented',
    summary: 'Compose-original extension: the Wither boss is implemented and tested; the reference has no wither (zero hits in its tree).',
    management: 'downstream-runtime',
    evidence: [
      source('mx-gameplay', 'src/domain/boss/wither.ts', 'Wither boss model.', PIN.gameplay),
      test('mx-gameplay', 'test/wither.test.ts', 'Wither tests.', PIN.gameplay),
    ],
    reference: reference('absent', [
      referenceSource('docs/reference/vanilla-parity.md', 'Wither is absent from the reference mob roster and tree.'),
    ]),
  },

  // -- Performance measured floor (reference observational metrics; composed not measured) --
  {
    id: 'parity/performance/fps-rd5',
    owner: 'mc-render',
    scope: 'foundation',
    status: 'unverified',
    summary: 'Reference FPS at render distance 5 (225 meshes) was 65; the composed equivalent is unmeasured.',
    management: 'audit-only',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Performance: FPS @ render distance 5 = 65.'),
    ]),
    unverifiedReason: 'no composed FPS measurement at render distance 5 has been produced or asserted.',
  },
  {
    id: 'parity/performance/fps-rd8',
    owner: 'mc-render',
    scope: 'foundation',
    status: 'unverified',
    summary: 'Reference FPS at render distance 8 (289 meshes) was 41.7; the composed equivalent is unmeasured.',
    management: 'audit-only',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Performance: FPS @ render distance 8 = 41.7.'),
    ]),
    unverifiedReason: 'no composed FPS measurement at render distance 8 has been produced or asserted.',
  },
  {
    id: 'parity/performance/frustum-cull-ratio',
    owner: 'mc-render',
    scope: 'foundation',
    status: 'unverified',
    summary: 'Reference frustum cull ratio was ~55-60% of loaded meshes; the composed equivalent is unmeasured.',
    management: 'audit-only',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Performance: frustum cull ratio ~55-60%.'),
    ]),
    unverifiedReason: 'no composed frustum-cull ratio measurement has been produced or asserted.',
  },
  {
    id: 'parity/performance/teleport-readiness',
    owner: 'mc-worldgen',
    scope: 'foundation',
    status: 'unverified',
    summary: 'Reference 200-block teleport reached a full visible ring in seconds via worker-pool terrain gen; the composed equivalent is unmeasured.',
    management: 'audit-only',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Performance: 200-block teleport -> full visible ring in seconds.'),
    ]),
    unverifiedReason: 'no composed teleport-readiness measurement has been produced or asserted.',
  },
  {
    id: 'parity/performance/test-suite-count',
    owner: 'mc-compose',
    scope: 'composition',
    status: 'unverified',
    summary: 'Reference suite was 9,287 unit + 64 e2e passing; the composed suite size has no parity assertion.',
    management: 'audit-only',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('docs/reference/vanilla-parity.md', 'Performance: test suite 9,287 unit / 808 files + 64 e2e.'),
    ]),
    unverifiedReason: 'no composed test-suite size parity assertion has been produced.',
  },

  // -- Performance FRs (22 total: 20 implemented + 2 deferred in the reference) --
  {
    id: 'perf/fr-0.1',
    owner: 'mc-render',
    scope: 'foundation',
    status: 'unverified',
    summary: 'GPU timer queries (WebGL2 EXT_disjoint_timer_query_webgl2) as a service.',
    management: 'downstream-runtime',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('phase/04-performance-requirements.md', 'FR-0.1 GPU timer queries.'),
      referenceSource('packages/rendering/infrastructure/perf/gpu-timer-service.ts', 'Reference gpu-timer-service.'),
    ]),
    unverifiedReason: 'no composed GPU-timer-service equivalent located in mc-render at the pin.',
  },
  {
    id: 'perf/fr-0.2',
    owner: 'mc-render',
    scope: 'foundation',
    status: 'unverified',
    summary: 'User-Timing performance.mark/measure for per-stage frame breakdown.',
    management: 'downstream-runtime',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('phase/04-performance-requirements.md', 'FR-0.2 User-Timing marks.'),
      referenceSource('packages/rendering/infrastructure/perf/perf-marks.ts', 'Reference perf-marks.'),
    ]),
    unverifiedReason: 'no composed per-stage performance.mark breakdown located in mc-render at the pin.',
  },
  {
    id: 'perf/fr-0.3',
    owner: 'mc-compose',
    scope: 'composition',
    status: 'unverified',
    summary: 'Headless e2e FPS-threshold harness.',
    management: 'downstream-runtime',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('phase/04-performance-requirements.md', 'FR-0.3 headless e2e FPS harness.'),
    ]),
    unverifiedReason: 'compose e2e/performance-budget existence was reported but not re-verified at the pin.',
  },
  {
    id: 'perf/fr-1.1',
    owner: 'mc-compose',
    scope: 'composition',
    status: 'unverified',
    summary: 'Multi-stage frame pipeline with per-stage cancellation.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-compose', 'src/domain/stage-order.ts', 'Stage ordering resolver.', PIN.compose),
    ],
    reference: reference('implemented', [
      referenceSource('phase/04-performance-requirements.md', 'FR-1.1 multi-stage frame pipeline, per-stage cancellation.'),
    ]),
    unverifiedReason: 'stage-order.ts is an order resolver; per-stage cancellation of a running frame pipeline is not evidenced.',
  },
  {
    id: 'perf/fr-1.2',
    owner: 'mc-render',
    scope: 'foundation',
    status: 'unverified',
    summary: 'Adaptive performance mode (downgrade preset on sustained budget overrun).',
    management: 'downstream-runtime',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('phase/04-performance-requirements.md', 'FR-1.2 adaptive performance mode (manual toggle only).'),
    ]),
    unverifiedReason: 'composed runtime adaptive downgrade policy is not wired (only a manual platform-adapter preset exists).',
  },
  {
    id: 'perf/fr-1.3',
    owner: 'mc-physics',
    scope: 'stable-library',
    status: 'implemented',
    summary: 'Fixed-step physics integration with a deltaTime cap (max 0.05 s).',
    management: 'downstream-runtime',
    evidence: [
      source('mc-physics', 'src/domain/integrate.ts', 'Time-step integration.', PIN.physics),
      source('mc-physics', 'src/domain/delta-time.ts', 'Delta-time model.', PIN.physics),
      test('mc-physics', 'test/integrate.test.ts', 'Integration tests.', PIN.physics),
    ],
    reference: reference('implemented', [
      referenceSource('phase/04-performance-requirements.md', 'FR-1.3 fixed-step physics, deltaTime cap 0.05s.'),
    ]),
  },
  {
    id: 'perf/fr-1.4',
    owner: 'mc-compose',
    scope: 'composition',
    status: 'unverified',
    summary: 'Effect.forkDaemon for frame processing plus 5s auto-save cadence.',
    management: 'downstream-runtime',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('phase/04-performance-requirements.md', 'FR-1.4 forkDaemon + auto-save Schedule.spaced(5s).'),
    ]),
    unverifiedReason: 'the reference uses Effect.forkDaemon; the composed frame loop uses a different runtime, and the exact auto-save cadence equivalence is unverified.',
  },
  {
    id: 'perf/fr-2.1',
    owner: 'mc-worldgen',
    scope: 'foundation',
    status: 'unverified',
    summary: 'LRU chunk cache with explicit eviction.',
    management: 'downstream-runtime',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('phase/04-performance-requirements.md', 'FR-2.1 LRU chunk cache.'),
    ]),
    unverifiedReason: 'composed chunk-store LRU eviction has not been asserted against the reference cache contract.',
  },
  {
    id: 'perf/fr-2.2',
    owner: 'mc-worldgen',
    scope: 'foundation',
    status: 'unverified',
    summary: 'Asynchronous chunk load via Effect.all({ concurrency }) capped at 4 fibers.',
    management: 'downstream-runtime',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('phase/04-performance-requirements.md', 'FR-2.2 async chunk load capped at 4.'),
    ]),
    unverifiedReason: 'composed chunk-load concurrency cap has not been located or asserted at the pin.',
  },
  {
    id: 'perf/fr-2.3',
    owner: 'mc-save',
    scope: 'stable-library',
    status: 'implemented',
    summary: 'Auto-save backed by IndexedDB with a spaced cadence.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-save', 'src/domain/indexeddb-storage.ts', 'IndexedDB storage.', PIN.save),
      source('mc-sim', 'src/application/autosave.ts', 'Auto-save coordinator.', PIN.sim),
      test('mc-save', 'test/indexeddb-storage.test.ts', 'IndexedDB storage tests.', PIN.save),
    ],
    reference: reference('implemented', [
      referenceSource('phase/04-performance-requirements.md', 'FR-2.3 auto-save via IndexedDB.'),
    ]),
  },
  {
    id: 'perf/fr-2.4',
    owner: 'mc-worldgen',
    scope: 'foundation',
    status: 'unverified',
    summary: 'Deterministic lake-generator seed.',
    management: 'downstream-runtime',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('phase/04-performance-requirements.md', 'FR-2.4 deterministic lake seed.'),
      referenceSource('packages/world/domain/terrain/lake-generator.ts', 'Reference lake generator.'),
    ]),
    unverifiedReason: 'composed lake-generator determinism has not been asserted at the pin.',
  },
  {
    id: 'perf/fr-3.1',
    owner: 'mc-meshing',
    scope: 'stable-library',
    status: 'unverified',
    summary: 'Distance-based LOD with 3 levels (0 full, 1 ~25-30%, 2 ~6-10% verts).',
    management: 'downstream-runtime',
    evidence: [
      source('mc-meshing', 'src/domain/lod.ts', 'LOD simplification.', PIN.meshing),
    ],
    reference: reference('implemented', [
      referenceSource('phase/04-performance-requirements.md', 'FR-3.1 distance LOD, 3 levels.'),
      referenceSource('packages/rendering/infrastructure/meshing/lod-simplification.ts', 'Reference LOD simplification.'),
    ]),
    unverifiedReason: 'mc-meshing lod.ts exists but the compose host LOD selection wiring and 3-level vertex-ratio assertion are unproven.',
  },
  {
    id: 'perf/fr-3.2',
    owner: 'mc-meshing',
    scope: 'stable-library',
    status: 'unverified',
    summary: 'LOD applies to the opaque pass only; water/fluid stays at LOD 0.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-meshing', 'src/domain/lod.ts', 'LOD simplification (opaque-only exclusion).', PIN.meshing),
    ],
    reference: reference('implemented', [
      referenceSource('phase/04-performance-requirements.md', 'FR-3.2 LOD excludes water/fluid.'),
    ]),
    unverifiedReason: 'the fluid-exclusion assertion lives in the mc-meshing lod test, but the compose host applying LOD to opaque-only meshes is unproven.',
  },
  {
    id: 'perf/fr-3.3',
    owner: 'mc-meshing',
    scope: 'stable-library',
    status: 'implemented',
    summary: 'Greedy meshing produces opaque plus water sub-meshes.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-meshing', 'src/domain/mesh-greedy.ts', 'Greedy meshing.', PIN.meshing),
      source('mc-meshing', 'src/domain/fluid-mesh.ts', 'Fluid mesh.', PIN.meshing),
      test('mc-meshing', 'test/mesh-greedy.test.ts', 'Greedy mesh tests.', PIN.meshing),
      test('mc-meshing', 'test/fluid-mesh.test.ts', 'Fluid mesh tests.', PIN.meshing),
    ],
    reference: reference('implemented', [
      referenceSource('phase/04-performance-requirements.md', 'FR-3.3 greedy meshing opaque+water sub-meshes.'),
    ]),
  },
  {
    id: 'perf/fr-3.4',
    owner: 'mc-meshing',
    scope: 'stable-library',
    status: 'unverified',
    summary: 'Six-axis greedy passes share AO computation.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-meshing', 'src/domain/ambient-occlusion.ts', 'Ambient occlusion rules.', PIN.meshing),
    ],
    reference: reference('implemented', [
      referenceSource('phase/04-performance-requirements.md', 'FR-3.4 six-axis greedy shares AO.'),
    ]),
    unverifiedReason: 'the specific six-axis shared-AO assertion in the composed meshing path is unverified.',
  },
  {
    id: 'perf/fr-3.5',
    owner: 'mc-worldgen',
    scope: 'foundation',
    status: 'implemented',
    summary: 'Light propagation reports cardinal-neighbour boundary changes.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-worldgen', 'src/domain/light-propagation.ts', 'Light propagation.', PIN.worldgen),
      test('mc-worldgen', 'test/light.test.ts', 'Light tests.', PIN.worldgen),
    ],
    reference: reference('implemented', [
      referenceSource('phase/04-performance-requirements.md', 'FR-3.5 light propagation boundary changes.'),
    ]),
  },
  {
    id: 'perf/fr-4.1',
    owner: 'mc-meshing',
    scope: 'stable-library',
    status: 'unverified',
    summary: 'Sub-region greedy meshing entrypoint accepts a dirty AABB.',
    management: 'downstream-runtime',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('phase/04-performance-requirements.md', 'FR-4.1 sub-region entrypoint (worker still full-re-meshes).'),
      referenceSource('packages/rendering/infrastructure/meshing/subregion-greedy.ts', 'Reference subregion-greedy.'),
    ]),
    unverifiedReason: 'the composed dirty-AABB entrypoint and worker full-re-mesh vs sub-region protocol are unverified.',
  },
  {
    id: 'perf/fr-4.2',
    owner: 'mc-worldgen',
    scope: 'foundation',
    status: 'unverified',
    summary: 'Per-chunk dirty AABB accumulated and drained from the render-dirty queue.',
    management: 'downstream-runtime',
    evidence: [],
    reference: reference('implemented', [
      referenceSource('phase/04-performance-requirements.md', 'FR-4.2 per-chunk dirty AABB drain.'),
      referenceSource('packages/world/domain/chunk-aabb.ts', 'Reference chunk-aabb.'),
    ]),
    unverifiedReason: 'the composed dirty-AABB accumulation/drain into the mesher is unproven.',
  },
  {
    id: 'perf/fr-4.3',
    owner: 'mc-render',
    scope: 'foundation',
    status: 'partial',
    summary: 'CompositePass merging Bloom+GodRays+Bokeh, preset-gated; compose ships a fixed post-processing chain without preset gating.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-render', 'src/domain/post-processing.ts', 'Post-processing preset values.', PIN.render),
    ],
    reference: reference('implemented', [
      referenceSource('phase/04-performance-requirements.md', 'FR-4.3 CompositePass preset-gated.'),
      referenceSource('packages/rendering/infrastructure/post-processing/composite-pass.ts', 'Reference composite-pass.'),
    ]),
  },
  {
    id: 'perf/fr-4.4',
    owner: 'mc-render',
    scope: 'foundation',
    status: 'unverified',
    summary: 'Refraction pre-pass skipped when on-screen water ratio is below refractionMinScreenRatio.',
    management: 'downstream-runtime',
    evidence: [
      source('mc-render', 'src/domain/water-refraction.ts', 'Water refraction rules.', PIN.render),
    ],
    reference: reference('implemented', [
      referenceSource('phase/04-performance-requirements.md', 'FR-4.4 refraction screen-ratio gate.'),
    ]),
    unverifiedReason: 'mc-render water-refraction domain exists but the compose host screen-ratio gate connection is unproven.',
  },
  {
    id: 'perf/fr-4.5',
    owner: 'mc-render',
    scope: 'foundation',
    status: 'deferred',
    summary: 'Perceptual SSIM auto-quality gate (runtime downgrade when SSIM < 0.95). Deferred in the reference itself.',
    management: 'downstream-runtime',
    evidence: [],
    reference: reference('deferred', [
      referenceSource('phase/04-performance-requirements.md', 'FR-4.5 SSIM auto-quality gate, explicitly deferred.'),
    ]),
  },
  {
    id: 'perf/fr-4.6',
    owner: 'mc-render',
    scope: 'foundation',
    status: 'deferred',
    summary: 'Cross-frame slice cache for sub-region greedy meshing. Deferred in the reference itself.',
    management: 'downstream-runtime',
    evidence: [],
    reference: reference('deferred', [
      referenceSource('phase/04-performance-requirements.md', 'FR-4.6 cross-frame slice cache, explicitly deferred.'),
    ]),
  },
] as const
