import { features } from 'process';
import { z } from 'zod';

// Corresponds to the `points_record` array entries
const PointsRecordSchema = z.object({
  when: z.iso.datetime({ offset: true }),
  points: z.number(),
  reason: z.string(),
});

// Corresponds to the `profile` object
const ProfileSchema = z.object({
  name: z.string().optional(),
  title: z.string().optional(),
  organization: z.string().optional(),
  religion: z.string().optional(),
  age: z.string().optional(),
  birthday: z.string().optional(),
  eyes: z.string().optional(),
  hair: z.string().optional(),
  skin: z.string().optional(),
  handedness: z.string().optional(),
  gender: z.string().optional(),
  sm: z.number().optional(),
  height: z.string().optional(),
  weight: z.string().optional(),
  player_name: z.string().optional(),
  tech_level: z.string().optional(),
  portrait: z.string().optional(),
});

// Corresponds to the `settings.page` object
const SettingsPageSchema = z.object({
  paper_size: z.string(),
  orientation: z.string(),
  top_margin: z.string(),
  left_margin: z.string(),
  bottom_margin: z.string(),
  right_margin: z.string(),
});

// Corresponds to the threshold objects in `settings.attributes` (for HP/FP)
const ThresholdSchema = z.object({
  state: z.string(),
  value: z.string(),
  explanation: z.string().optional(),
  ops: z.array(z.string()).optional(),
});

// Corresponds to the attribute definitions in `settings.attributes`
const SettingsAttributeSchema = z.object({
  id: z.string(),
  type: z.string(),
  name: z.string(),
  full_name: z.string().optional(),
  base: z.string(),
  cost_per_point: z.number(),
  cost_adj_percent_per_sm: z.number().optional(),
  thresholds: z.array(ThresholdSchema).optional(),
});

// Corresponds to the location definitions in `settings.body_type.locations`
const BodyLocationSchema = z.object({
  id: z.string(),
  choice_name: z.string(),
  table_name: z.string(),
  slots: z.number().optional(),
  hit_penalty: z.number().optional(),
  dr_bonus: z.number().optional(),
  description: z.string().optional(),
  calc: z.object({
    roll_range: z.string(),
    dr: z.record(z.string(), z.number()),
  }),
});

// Corresponds to the `settings.body_type` object
const BodyTypeSchema = z.object({
  name: z.string(),
  roll: z.string(),
  locations: z.array(BodyLocationSchema),
});

// Corresponds to the `settings` object
const SettingsSchema = z.object({
  page: SettingsPageSchema,
  block_layout: z.array(z.string()),
  attributes: z.array(SettingsAttributeSchema),
  body_type: BodyTypeSchema,
  damage_progression: z.string(),
  default_length_units: z.string(),
  default_weight_units: z.string(),
  user_description_display: z.string(),
  modifiers_display: z.string(),
  notes_display: z.string(),
  skill_level_adj_display: z.string(),
  show_spell_adj: z.boolean(),
});

// Corresponds to the `calc` objects found throughout the character sheet
const UniversalCalcSchema = z.record(z.string(), z.any()).optional();

// Corresponds to the character's attributes in the top-level `attributes` array
const CharacterAttributeSchema = z.object({
  attr_id: z.string(),
  adj: z.number(),
  calc: UniversalCalcSchema,
});

// Schema for weapon damage definition
const WeaponDamageSchema = z.object({
  type: z.string(),
  st: z.string().optional(),
  base: z.string().optional(),
});

// Schema for weapon default definition (e.g., based on DX, or a skill)
const WeaponDefaultSchema = z.object({
    type: z.enum(["dx", "skill"]),
    name: z.string().optional(),
    specialization: z.string().optional(),
    modifier: z.number().optional(),
});

// Base schema for a weapon, used in traits and equipment
const WeaponSchema = z.object({
  id: z.string(),
  sv: z.number().optional(),
  damage: WeaponDamageSchema,
  strength: z.string().optional(),
  usage: z.string().optional(),
  reach: z.string().optional(),
  parry: z.string().optional(),
  accuracy: z.string().optional(),
  range: z.string().optional(),
  rate_of_fire: z.string().optional(),
  shots: z.string().optional(),
  bulk: z.string().optional(),
  recoil: z.string().optional(),
  defaults: z.array(WeaponDefaultSchema),
  calc: UniversalCalcSchema,
});

const FeatureSchema = z.object({
  type: z.string(),
  situation: z.string().optional(),
  amount: z.number().optional(),
});

const ModifierSchema = z.object({
  id: z.string(),
  name: z.string(),
  reference: z.string().optional(),
  cost: z.number().optional(),
  cost_type: z.string().optional(),
  features: z.array(FeatureSchema).optional(),
  disabled: z.boolean().default(false),
});

// Corresponds to entries in the `traits` array
const TraitSchema = z.object({
  id: z.string(),
  name: z.string(),
  reference: z.string().optional(),
  weapons: z.array(WeaponSchema).optional(),
  calc: UniversalCalcSchema,
  features: z.array(FeatureSchema).optional(),
  modifiers: z.array(ModifierSchema).optional(),
});

// Corresponds to `defaults` entries in a skill
const SkillDefaultSchema = z.object({
  type: z.string(),
  modifier: z.number().optional(),
  name: z.string().optional(),
});

// Corresponds to the `defaulted_from` object in a skill
const SkillDefaultedFromSchema = z.object({
  type: z.string(),
  modifier: z.number(),
  level: z.number(),
  adjusted_level: z.number(),
  points: z.number(),
});

// Base schema for a source reference
const SourceSchema = z.object({
  library: z.string(),
  path: z.string(),
  id: z.string(),
});

// Corresponds to entries in the `skills` array
const SkillSchema = z.object({
  id: z.string(),
  source: SourceSchema.optional(),
  name: z.string(),
  reference: z.string().optional(),
  tags: z.array(z.string()).optional(),
  difficulty: z.string(),
  points: z.number(),
  tech_level: z.string().optional(),
  defaults: z.array(SkillDefaultSchema).optional(),
  defaulted_from: SkillDefaultedFromSchema.optional(),
  calc: UniversalCalcSchema,
});

const SpellSchema = z.object({
  id: z.string(),
  source: SourceSchema.optional(),
  name: z.string(),
  reference: z.string().optional(),
  tags: z.array(z.string()).optional(),
  difficulty: z.string(),
  college: z.array(z.string()).optional(),
  power_source: z.string(),
  spell_class: z.string(),
  casting_cost: z.string(),
  maintenance_cost: z.string(),
  duration: z.string(),
  casting_time: z.string(),
  points: z.number(),
  calc: UniversalCalcSchema,
});

// Corresponds to `features` in equipment
const EquipmentFeatureSchema = z.object({
  type: z.string(),
  locations: z.array(z.string()).optional(),
  amount: z.number().optional(),
  selection_type: z.string().optional(),
  specialization: z.object({
      compare: z.string(),
      qualifier: z.string()
  }).optional()
});

// Corresponds to entries in the `equipment` and `other_equipment` arrays
const EquipmentSchema = z.object({
  id: z.string(),
  source: SourceSchema.optional(),
  description: z.string(),
  reference: z.string().optional(),
  tech_level: z.string().optional(),
  legality_class: z.string().optional(),
  tags: z.array(z.string()).optional(),
  base_value: z.string().optional(),
  base_weight: z.string().optional(),
  features: z.array(EquipmentFeatureSchema).optional(),
  weapons: z.array(WeaponSchema).optional(),
  quantity: z.number(),
  equipped: z.boolean().optional(),
  local_notes: z.string().optional(),
  calc: UniversalCalcSchema,
});

// Corresponds to the top-level `calc` object
const CharacterCalcSchema = z.object({
    swing: z.string(),
    thrust: z.string(),
    basic_lift: z.string(),
    move: z.array(z.number()),
    dodge: z.array(z.number()),
});

// The main schema for the entire character sheet file
export const CharacterSheetSchema = z.object({
  version: z.number(),
  id: z.string(),
  total_points: z.number(),
  points_record: z.array(PointsRecordSchema),
  profile: ProfileSchema,
  settings: SettingsSchema,
  attributes: z.array(CharacterAttributeSchema),
  traits: z.array(TraitSchema).optional(),
  skills: z.array(SkillSchema).optional(),
  spells: z.array(SpellSchema).optional(),
  equipment: z.array(EquipmentSchema).optional(),
  other_equipment: z.array(EquipmentSchema).optional(),
  notes: z.array(z.any()).optional(), // Define a NoteSchema if needed
  created_date: z.iso.datetime({ offset: true }),
  modified_date: z.iso.datetime({ offset: true }),
  calc: CharacterCalcSchema,
});

export type Weapon = z.infer<typeof WeaponSchema>;
export type Feature = z.infer<typeof FeatureSchema>;
export type BodyLocation = z.infer<typeof BodyLocationSchema>;
export type Trait = z.infer<typeof TraitSchema>;
export type Skill = z.infer<typeof SkillSchema>;
export type Spell = z.infer<typeof SpellSchema>;
export type Equipment = z.infer<typeof EquipmentSchema>;
export type GCSCharacterSheet = z.infer<typeof CharacterSheetSchema>;
