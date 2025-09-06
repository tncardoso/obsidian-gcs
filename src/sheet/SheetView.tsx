import { GCSCharacterSheet } from '../model';
import { Skill } from './Skill';
import { Equipment } from './Equipment';
import { BodyLocation } from './BodyLocation';
import { Trait } from './Trait';
import { Feature } from './Feature';
import { Spell } from './Spell';
import { MeleeWeapon } from './MeleeWeapon';
import { MissileWeapon } from './MissileWeapon';

function computePoints(sheet: GCSCharacterSheet) {
    let ret = {
        attributes: 0,
        advantages: 0,
        disadvantages: 0,
        quirks: 0,
        skills: 0,
        spells: 0,
        unspent: sheet.total_points,
    };

    for (let attr of sheet.attributes) {
        ret.attributes += attr.calc?.points;
    }
    ret.unspent -= ret.attributes;

    for (let trait of sheet.traits || []) {
        if (trait.calc?.points == -1) {
            ret.quirks += trait.calc?.points;
        } else if (trait.calc?.points > 0) {
            ret.advantages += trait.calc?.points;
        } else {
            ret.disadvantages += trait.calc?.points;
        }
    }
    ret.unspent -= ret.quirks + ret.advantages + ret.disadvantages;

    for (let skill of sheet.skills || []) {
        ret.skills += skill.points;
    }
    ret.unspent -= ret.skills;

    for (let spell of sheet.spells || []) {
        ret.spells += spell.points;
    }
    ret.unspent -= ret.spells;

    return ret;
}

interface Attribute {
    name: string;
    value: number;
	current: number | undefined;
	points: number;
}

function getAttributes(sheet: GCSCharacterSheet) {
    let ret = new Map<string, Attribute>();

    for (let attr of sheet.attributes) {
        ret.set(attr.attr_id, {
			name: attr.attr_id,
			value: attr.calc?.value,
			points: attr.calc?.points,
			current: attr.calc?.current,
		});
    }

    for (let attr of sheet.settings.attributes) {
        let data = ret.get(attr.id);
        if (data) {
            data.name = attr.name;
        }
    }

    return ret;
}

export const SheetView = (props: {sheet: GCSCharacterSheet | null}) => {
    if (!props.sheet) { return <div>Loading...</div> };

    const points = computePoints(props.sheet);
    const attributes = getAttributes(props.sheet);

    const body = [];
    for (let part of props.sheet.settings.body_type.locations) {
		body.push(<BodyLocation key={part.table_name} bodyloc={part} />);
    }

	const baseLiftSpt = props.sheet.calc.basic_lift.split(' ');
	const baseLiftUnit = baseLiftSpt[1];
	const baseLift = parseInt(baseLiftSpt[0]);

    const traits = [];
	const conditional = [];
	const reactions = [];
    for (let trait of props.sheet.traits || []) {
        traits.push(<Trait key={trait.id} trait={trait} />);

		for (let feat of trait.features || []) {
			if (feat.type == 'conditional_modifier') {
				conditional.push(<Feature key={trait.id} feat={feat} />);
			}
		}

		for (let mod of trait.modifiers || []) {
			if (!mod.disabled) {
				for (let feat of mod.features || []) {
					if (feat.type == 'reaction_bonus') {
						reactions.push(<Feature key={trait.id} feat={feat} />);
					}
				}
			}
		}
    }

    const skills = [];
    for (let skill of props.sheet.skills || []) {
        skills.push(<Skill key={skill.id} skill={skill} />);
    }

    const spells = [];
    for (let spell of props.sheet.spells || []) {
        spells.push(<Spell key={spell.id} spell={spell} />);
    }

    const melee = [];
    const ranged = [];
	const equipment = [];
    for (let eq of props.sheet.equipment || []) {
		equipment.push(<Equipment key={eq.id} equipment={eq} other={false} />)
        if (eq.tags?.includes('Melee Weapon')) {
            for (let weapon of eq.weapons || []) {
                melee.push(<MeleeWeapon key={eq.id + '-' + weapon.id} description={eq.description} weapon={weapon} />);
            }
        }

        if (eq.tags?.includes('Missile Weapon')) {
            for (let weapon of eq.weapons || []) {
                ranged.push(<MissileWeapon key={eq.id + '-' + weapon.id} description={eq.description} weapon={weapon} />);
            }
        }
    } 

	const otherEquipment = [];
	for (let eq of props.sheet.other_equipment || []) {
		otherEquipment.push(<Equipment key={eq.id} equipment={eq} other={true} />);
	}

    for (let trait of props.sheet.traits || []) {
        for (let weapon of trait.weapons || []) {
				melee.push(<MeleeWeapon key={trait.id + '-' + weapon.id} description={trait.name} weapon={weapon} />);
        }
    }

    return (<main className="flex justify-center">
	<div id="sheet">
	<div id="personal">
		<div id="portrait">
			<div className="header">Portrait</div>
			<div className="portrait" style={{backgroundImage: 'url(data:image/webp;base64,'+props.sheet.profile.portrait+')'}}></div>
		</div>
		<div id="identity">
			<div className="header">Identity</div>
			<div className="fieldblock">
				<div className="label">Name</div>
				<div className="field">{props.sheet.profile.name}</div>
				<div className="label">Title</div>
				<div className="field">{props.sheet.profile.title}</div>
				<div className="label">Organization</div>
				<div className="field">{props.sheet.profile.organization}</div>
			</div>
		</div>
		<div id="miscellaneous">
			<div className="header">Miscellaneous</div>
			<div className="fieldblock">
				<div className="label">Created</div>
				<div className="field">{props.sheet.created_date}</div>
				<div className="label">Modified</div>
				<div className="field">{props.sheet.modified_date}</div>
				<div className="label">Player</div>
				<div className="field">{props.sheet.profile.player_name}</div>
			</div>
		</div>
		<div id="description">
			<div className="header">Description</div>
			<div className="fieldblock">
				<div className="label">Gender</div>
				<div className="field">{props.sheet.profile.gender}</div>
				<div className="label">Age</div>
				<div className="field">{props.sheet.profile.age}</div>
				<div className="label">Birthday</div>
				<div className="field">{props.sheet.profile.birthday}</div>
				<div className="label">Religion</div>
				<div className="field">{props.sheet.profile.religion}</div>
			</div>
			<div className="fieldblock">
				<div className="label">Height</div>
				<div className="field">{props.sheet.profile.height}</div>
				<div className="label">Weight</div>
				<div className="field">{props.sheet.profile.weight}</div>
				<div className="label">Size</div>
				<div className="field">{props.sheet.profile.sm}</div>
				<div className="label">TL</div>
				<div className="field">{props.sheet.profile.tech_level}</div>
			</div>
			<div className="fieldblock">
				<div className="label">Hair</div>
				<div className="field">{props.sheet.profile.hair}</div>
				<div className="label">Eyes</div>
				<div className="field">{props.sheet.profile.eyes}</div>
				<div className="label">Skin</div>
				<div className="field">{props.sheet.profile.skin}</div>
				<div className="label">Hand</div>
				<div className="field">{props.sheet.profile.handedness}</div>
			</div>
		</div>
		<div id="points">
			<div className="header">{props.sheet.total_points} Points</div>
			<div className="fieldblock">
				<div className="field noedit">{points.unspent}</div>
				<div className="label">Unspent</div>
				<div className="field noedit">NA</div>
				<div className="label">Race</div>
				<div className="field noedit">{points.attributes}</div>
				<div className="label">Attributes</div>
				<div className="field noedit">{points.advantages}</div>
				<div className="label">Advantages</div>
				<div className="field noedit">{points.disadvantages}</div>
				<div className="label">Disadvantages</div>
				<div className="field noedit">{points.quirks}</div>
				<div className="label">Quirks</div>
				<div className="field noedit">{points.skills}</div>
				<div className="label">Skills</div>
				<div className="field noedit">{points.spells}</div>
				<div className="label">Spells</div>
			</div>
		</div>
	</div>
	<div id="stats">
		<div id="attributes">
			<div id="primary-attributes">
				<div className="header">Primary Attributes</div>
				<div className="fieldblock3">
					
					<div className="points">[{ attributes.get("st")?.points }]</div>
					<div className="field">{ attributes.get("st")?.value }</div>
					<div className="label">Strength (ST)</div>
					
					<div className="points">[{ attributes.get("dx")?.points }]</div>
					<div className="field">{ attributes.get("dx")?.value }</div>
					<div className="label">Dexterity (DX)</div>
					
					<div className="points">[{ attributes.get("iq")?.points }]</div>
					<div className="field">{ attributes.get("iq")?.value }</div>
					<div className="label">Intelligence (IQ)</div>
					
					<div className="points">[{ attributes.get("ht")?.points }]</div>
					<div className="field">{ attributes.get("ht")?.value }</div>
					<div className="label">Health (HT)</div>
					
				</div>
			</div>
			<div id="basic-damage">
				<div className="header">Basic Damage</div>
				<div className="fieldblock3">
					<div className="points">[NA]</div>
					<div className="field noedit">{props.sheet.calc.thrust}</div>
					<div className="label">Basic Thrust</div>
					<div className="points">[NA]</div>
					<div className="field noedit">{props.sheet.calc.swing}</div>
					<div className="label">Basic Swing</div>
				</div>
			</div>
			<div id="secondary-attributes">
				<div className="header">Secondary Attributes</div>
				<div className="fieldblock3">
					
					<div className="points">[{ attributes.get("will")?.points }]</div>
					<div className="field">{ attributes.get("will")?.value }</div>
					<div className="label">Will</div>
					
					<div className="points">[{ attributes.get("fright_check")?.points }]</div>
					<div className="field">{ attributes.get("fright_check")?.value }</div>
					<div className="label">Fright Check</div>
					
					<div className="points">[{ attributes.get("per")?.points }]</div>
					<div className="field">{ attributes.get("per")?.value }</div>
					<div className="label">Perception (Per)</div>
					
					<div className="points">[{ attributes.get("vision")?.points }]</div>
					<div className="field">{ attributes.get("vision")?.value }</div>
					<div className="label">Vision</div>
					
					<div className="points">[{ attributes.get("hearing")?.points }]</div>
					<div className="field">{ attributes.get("hearing")?.value }</div>
					<div className="label">Hearing</div>
					
					<div className="points">[{ attributes.get("taste_smell")?.points }]</div>
					<div className="field">{ attributes.get("taste_smell")?.value }</div>
					<div className="label">Taste &amp; Smell</div>
					
					<div className="points">[{ attributes.get("touch")?.points }]</div>
					<div className="field">{ attributes.get("touch")?.value }</div>
					<div className="label">Touch</div>
					
					<div className="points">[{ attributes.get("basic_speed")?.points }]</div>
					<div className="field">{ attributes.get("basic_speed")?.value }</div>
					<div className="label">Basic Speed</div>
					
					<div className="points">[{ attributes.get("basic_move")?.points }]</div>
					<div className="field">{ attributes.get("basic_move")?.value }</div>
					<div className="label">Basic Move</div>
					
				</div>
			</div>
			<div id="pool-attributes">
				<div className="header">Point Pools</div>
				<div className="fieldblock5">
					
					<div className="points">[{ attributes.get("fp")?.points}]</div>
					<div className="field">{ attributes.get("fp")?.current}</div>
					<div className="label">of</div>
					<div className="field">{ attributes.get("fp")?.value}</div>
					<div className="label">Fatigue Points (FP)</div>
					
					<div className="points">[{ attributes.get("hp")?.points}]</div>
					<div className="field">{ attributes.get("hp")?.current}</div>
					<div className="label">of</div>
					<div className="field">{ attributes.get("hp")?.value}</div>
					<div className="label">Hit Points (HP)</div>
					
				</div>
			</div>
		</div>
		<div id="hit-locations">
			<div className="header body-plan">Humanoid</div>
			<div className="header entry-parent" aria-readonly="true"></div>
			<div className="header roll">Roll</div>
			<div className="header location">Location</div>
			<div className="header dr">DR</div>

			{body}
						
		</div>
		<div id="encumbrance-lifting">
			<div id="encumbrance">
				<div className="header title">Encumbrance, Move &amp; Dodge</div>
				<div className="header level">Level</div>
				<div className="header max-load">Max Load</div>
				<div className="header move">Move</div>
				<div className="header dodge">Dodge</div>
				
				<div className="encumbrance-marker current">
					
					<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
						<path className="current"
							  d="m510.3 445.9-73-292.1c-3.8-15.3-16.5-25.8-30.9-25.8h-60.3c3.625-9.1 5.875-20.75 5.875-32 0-53-42.1-96-96-96S159.1 43 159.1 96c0 11.25 2.25 22 5.875 32H105.6c-14.38 0-27.13 10.5-30.88 25.75L1.71 445.85C-6.641 479.1 16.36 512 47.99 512h416c31.61 0 54.61-32.9 46.31-66.1zM256 128c-17.6 0-32.9-14.4-32.9-32s15.3-32 32.9-32c17.63 0 32 14.38 32 32s-14.4 32-32 32z">
						</path>
					</svg>
					
				</div>

				<div className="level-number">0</div>
				<div className="level">None</div>
				<div className="max-load">{baseLift} {baseLiftUnit}</div>
				<div className="move">{props.sheet.calc.move[0]}</div>
				<div className="dodge">{props.sheet.calc.dodge[0]}</div>
				
				<div className="encumbrance-marker ">
					
				</div>
				<div className="level-number ">1</div>
				<div className="level ">Light</div>
				<div className="max-load ">{baseLift * 2} {baseLiftUnit}</div>
				<div className="move">{props.sheet.calc.move[1]}</div>
				<div className="dodge">{props.sheet.calc.dodge[1]}</div>
				
				<div className="encumbrance-marker ">
					
				</div>
				<div className="level-number ">2</div>
				<div className="level ">Medium</div>
				<div className="max-load ">{baseLift * 3} {baseLiftUnit}</div>
				<div className="move">{props.sheet.calc.move[2]}</div>
				<div className="dodge">{props.sheet.calc.dodge[2]}</div>
				
				<div className="encumbrance-marker ">
					
				</div>
				<div className="level-number ">3</div>
				<div className="level ">Heavy</div>
				<div className="max-load ">{baseLift * 6} {baseLiftUnit}</div>
				<div className="move">{props.sheet.calc.move[3]}</div>
				<div className="dodge">{props.sheet.calc.dodge[3]}</div>
				
				<div className="encumbrance-marker ">
					
				</div>
				<div className="level-number ">4</div>
				<div className="level ">X-Heavy</div>
				<div className="max-load ">{baseLift * 10} {baseLiftUnit}</div>
				<div className="move">{props.sheet.calc.move[4]}</div>
				<div className="dodge">{props.sheet.calc.dodge[4]}</div>
				
			</div>
			<div id="lifting">
				<div className="header">Lifting &amp; Moving Things</div>
				<div className="lift">{baseLift} {baseLiftUnit}</div>
				<div className="label">Basic Lift</div>
				<div className="lift">{baseLift * 2} {baseLiftUnit}</div>
				<div className="label">One-Handed Lift</div>
				<div className="lift">{baseLift * 8} {baseLiftUnit}</div>
				<div className="label">Two-Handed Lift</div>
				<div className="lift">{baseLift * 12} {baseLiftUnit}</div>
				<div className="label">Shove &amp; Knock Over</div>
				<div className="lift">{baseLift * 24} {baseLiftUnit}</div>
				<div className="label">Running Shove &amp; Knock Over</div>
				<div className="lift">{baseLift * 15} {baseLiftUnit}</div>
				<div className="label">Carry on Back</div>
				<div className="lift">{baseLift * 50} {baseLiftUnit}</div>
				<div className="label">Shift Slightly</div>
			</div>
		</div>
	</div>
	<div id="embeds">
		<div id="reactions">
			<div className="entry-parent header" aria-readonly="true"></div>
			<div className="modifier header">&#177;</div>
			<div className="situation header">Reaction</div>

			{reactions}
			
		</div>
		<div id="conditional-modifiers">
			<div className="entry-parent header" aria-readonly="true"></div>
			<div className="modifier header">&#177;</div>
			<div className="situation header">Condition</div>
			
			{conditional}
			
		</div>
		<div id="melee">
			<div className="header entry-parent" aria-readonly="true"></div>
			<div className="header desc">Melee Weapon</div>
			<div className="header usage">Usage</div>
			<div className="header level">SL</div>
			<div className="header parry">Parry</div>
			<div className="header block">Block</div>
			<div className="header damage">Damage</div>
			<div className="header reach">Reach</div>
			<div className="header st">ST</div>
			
			{melee}
			
		</div>

		<div id="ranged">
			<div className="header entry-parent" aria-readonly="true"></div>
			<div className="header desc">Ranged Weapon</div>
			<div className="header usage">Usage</div>
			<div className="header level">SL</div>
			<div className="header acc">Acc</div>
			<div className="header range">Range</div>
			<div className="header damage">Damage</div>
			<div className="header rof">RoF</div>
			<div className="header shots">Shots</div>
			<div className="header bulk">Bulk</div>
			<div className="header recoil">Recoil</div>
			<div className="header st">ST</div>
			
			{ranged}
			
		</div>
		
		<div id="traits">
			<div className="header entry-parent" aria-readonly="true"></div>
			<div className="header desc">Trait</div>
			<div className="header points">Pts</div>
			<div className="header reference">
				<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
					<path d="M384 48v464L192 400 0 512V48C0 21.5 21.5 0 48 0h288c26.5 0 48 21.5 48 48z"></path>
				</svg>
			</div>

			{traits}
			
		</div>
		
		
		<div id="skills">
			<div className="header entry-parent" aria-readonly="true"></div>
			<div className="header desc">Skill / Technique</div>
			<div className="header level">SL</div>
			<div className="header rsl">RSL</div>
			<div className="header points">Pts</div>
			<div className="header reference">
				<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
					<path d="M384 48v464L192 400 0 512V48C0 21.5 21.5 0 48 0h288c26.5 0 48 21.5 48 48z"></path>
				</svg>
			</div>
			
			{skills}
			
		</div>
		
		
		<div id="spells">
			<div className="header entry-parent" aria-readonly="true"></div>
			<div className="header desc">Spell</div>
			<div className="header college">College</div>
			<div className="header level">SL</div>
			<div className="header rsl">RSL</div>
			<div className="header points">Pts</div>
			<div className="header reference">
				<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
					<path d="M384 48v464L192 400 0 512V48C0 21.5 21.5 0 48 0h288c26.5 0 48 21.5 48 48z"></path>
				</svg>
			</div>
			
			{spells}

		</div>
		
		
		<div id="equipment">
			<div className="header entry-parent" aria-readonly="true"></div>
			<div className="header equipped">
				<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
					<path
							d="M 492.1883,51.561176 447.69973,21.315702 C 435.38472,12.98066 418.51958,16.176634 410.28207,28.39411 L 192.1793,350.02095 91.94873,249.79038 c -10.469445,-10.46569 -27.533399,-10.46569 -37.999091,0 L 15.849269,287.887 c -10.4656924,10.46569 -10.4656924,27.52965 0,38.09662 L 169.97628,480.10687 c 8.62763,8.62763 22.19551,15.22215 34.40924,15.22215 12.21748,0 24.52498,-7.65984 32.47365,-19.19461 L 499.36048,88.881308 c 8.33505,-12.213725 5.13907,-28.98509 -7.17594,-37.323883 z">
					</path>
				</svg>
			</div>
			<div className="header quantity">#</div>
			<div className="header desc">Carried Equipment (6.4 lb; $520)</div>
			<div className="header uses">Uses</div>
			<div className="header tech-level">TL</div>
			<div className="header legality-class">LC</div>
			<div className="header value">
				<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
					<path
							d="M512 80c0 18.01-14.3 34.6-38.4 48-29.1 16.1-72.4 27.5-122.3 30.9-3.6-1.7-7.4-3.4-11.2-5C300.6 137.4 248.2 128 192 128c-8.3 0-16.4.2-24.5.6l-1.1-.6C142.3 114.6 128 98.01 128 80c0-44.18 85.1-80 192-80 106 0 192 35.82 192 80zm-351.3 81.1c10.2-.7 20.6-1.1 31.3-1.1 62.2 0 117.4 12.3 152.5 31.4 24.8 13.5 39.5 30.3 39.5 48.6 0 3.1-.7 7.9-2.1 11.7-4.6 13.2-17.8 25.3-35 35.6-.1 0-.3.1-.4.2-.3.2-.6.3-.9.5-35 19.4-90.8 32-153.6 32-59.6 0-112.94-11.3-148.16-29.1-1.87-1-3.69-2.8-5.45-2.9C14.28 274.6 0 258 0 240c0-34.8 53.43-64.5 128-75.4 10.5-1.6 21.4-2.8 32.7-3.5zm231.2 25.5c28.3-4.4 54.2-11.4 76.2-20.5 16.3-6.8 31.4-15.2 43.9-25.5V176c0 19.3-16.5 37.1-43.8 50.9-14.7 7.4-32.4 13.6-52.4 18.4.1-1.7.2-3.5.2-5.3 0-21.9-10.6-39.9-24.1-53.4zM384 336c0 18-14.3 34.6-38.4 48-1.8.1-3.6 1.9-5.4 2.9C304.9 404.7 251.6 416 192 416c-62.8 0-118.58-12.6-153.61-32C14.28 370.6 0 354 0 336v-35.4c12.45 10.3 27.62 18.7 43.93 25.5C83.44 342.6 135.8 352 192 352c56.2 0 108.6-9.4 148.1-25.9 7.8-3.2 15.3-6.9 22.4-10.9 6.1-3.4 11.8-7.2 17.2-11.2 1.5-1.1 2.9-2.3 4.3-3.4V336zm32-57.9c18.1-5 36.5-9.5 52.1-16 16.3-6.8 31.4-15.2 43.9-25.5V272c0 10.5-5 21-14.9 30.9-16.3 16.3-45 29.7-81.3 38.4.1-1.7.2-3.5.2-5.3v-57.9zM192 448c56.2 0 108.6-9.4 148.1-25.9 16.3-6.8 31.4-15.2 43.9-25.5V432c0 44.2-86 80-192 80C85.96 512 0 476.2 0 432v-35.4c12.45 10.3 27.62 18.7 43.93 25.5C83.44 438.6 135.8 448 192 448z">
					</path>
				</svg>
			</div>
			<div className="header weight">
				<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
					<path
							d="m510.3 445.9-73-292.1c-3.8-15.3-16.5-25.8-30.9-25.8h-60.3c3.625-9.1 5.875-20.75 5.875-32 0-53-42.1-96-96-96S159.1 43 159.1 96c0 11.25 2.25 22 5.875 32H105.6c-14.38 0-27.13 10.5-30.88 25.75L1.71 445.85C-6.641 479.1 16.36 512 47.99 512h416c31.61 0 54.61-32.9 46.31-66.1zM256 128c-17.6 0-32.9-14.4-32.9-32s15.3-32 32.9-32c17.63 0 32 14.38 32 32s-14.4 32-32 32z">
					</path>
				</svg>
			</div>
			<div className="header extended-value">
				<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
					<path
							d="M232.5 5.171a56.026 56.026 0 0 1 47 0L498.1 106.2c8.5 3.9 13.9 12.4 13.9 20.9 0 10.2-5.4 18.7-13.9 22.7l-218.6 101c-14.9 6.9-32.1 6.9-47 0l-218.57-101C5.438 145.8 0 137.3 0 127.1c0-8.5 5.437-17 13.93-20.9L232.5 5.171zM498.1 234.2c8.5 3.9 13.9 12.4 13.9 20.9 0 10.2-5.4 18.7-13.9 22.7l-218.6 101c-14.9 6.9-32.1 6.9-47 0l-218.57-101C5.438 273.8 0 265.3 0 255.1c0-8.5 5.437-17 13.93-20.9l53.2-24.6 151.97 70.2c23.4 10.9 50.4 10.9 73.8 0l152-70.2 53.2 24.6zM292.9 407.8l152-70.2 53.2 24.6c8.5 3.9 13.9 12.4 13.9 20.9 0 10.2-5.4 18.7-13.9 22.7l-218.6 101c-14.9 6.9-32.1 6.9-47 0l-218.57-101C5.438 401.8 0 393.3 0 383.1c0-8.5 5.437-17 13.93-20.9l53.2-24.6 151.97 70.2c23.4 10.9 50.4 10.9 73.8 0z">
					</path>
				</svg>
				<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
					<path
							d="M512 80c0 18.01-14.3 34.6-38.4 48-29.1 16.1-72.4 27.5-122.3 30.9-3.6-1.7-7.4-3.4-11.2-5C300.6 137.4 248.2 128 192 128c-8.3 0-16.4.2-24.5.6l-1.1-.6C142.3 114.6 128 98.01 128 80c0-44.18 85.1-80 192-80 106 0 192 35.82 192 80zm-351.3 81.1c10.2-.7 20.6-1.1 31.3-1.1 62.2 0 117.4 12.3 152.5 31.4 24.8 13.5 39.5 30.3 39.5 48.6 0 3.1-.7 7.9-2.1 11.7-4.6 13.2-17.8 25.3-35 35.6-.1 0-.3.1-.4.2-.3.2-.6.3-.9.5-35 19.4-90.8 32-153.6 32-59.6 0-112.94-11.3-148.16-29.1-1.87-1-3.69-2.8-5.45-2.9C14.28 274.6 0 258 0 240c0-34.8 53.43-64.5 128-75.4 10.5-1.6 21.4-2.8 32.7-3.5zm231.2 25.5c28.3-4.4 54.2-11.4 76.2-20.5 16.3-6.8 31.4-15.2 43.9-25.5V176c0 19.3-16.5 37.1-43.8 50.9-14.7 7.4-32.4 13.6-52.4 18.4.1-1.7.2-3.5.2-5.3 0-21.9-10.6-39.9-24.1-53.4zM384 336c0 18-14.3 34.6-38.4 48-1.8.1-3.6 1.9-5.4 2.9C304.9 404.7 251.6 416 192 416c-62.8 0-118.58-12.6-153.61-32C14.28 370.6 0 354 0 336v-35.4c12.45 10.3 27.62 18.7 43.93 25.5C83.44 342.6 135.8 352 192 352c56.2 0 108.6-9.4 148.1-25.9 7.8-3.2 15.3-6.9 22.4-10.9 6.1-3.4 11.8-7.2 17.2-11.2 1.5-1.1 2.9-2.3 4.3-3.4V336zm32-57.9c18.1-5 36.5-9.5 52.1-16 16.3-6.8 31.4-15.2 43.9-25.5V272c0 10.5-5 21-14.9 30.9-16.3 16.3-45 29.7-81.3 38.4.1-1.7.2-3.5.2-5.3v-57.9zM192 448c56.2 0 108.6-9.4 148.1-25.9 16.3-6.8 31.4-15.2 43.9-25.5V432c0 44.2-86 80-192 80C85.96 512 0 476.2 0 432v-35.4c12.45 10.3 27.62 18.7 43.93 25.5C83.44 438.6 135.8 448 192 448z">
					</path>
				</svg>
			</div>
			<div className="header extended-weight">
				<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
					<path
							d="M232.5 5.171a56.026 56.026 0 0 1 47 0L498.1 106.2c8.5 3.9 13.9 12.4 13.9 20.9 0 10.2-5.4 18.7-13.9 22.7l-218.6 101c-14.9 6.9-32.1 6.9-47 0l-218.57-101C5.438 145.8 0 137.3 0 127.1c0-8.5 5.437-17 13.93-20.9L232.5 5.171zM498.1 234.2c8.5 3.9 13.9 12.4 13.9 20.9 0 10.2-5.4 18.7-13.9 22.7l-218.6 101c-14.9 6.9-32.1 6.9-47 0l-218.57-101C5.438 273.8 0 265.3 0 255.1c0-8.5 5.437-17 13.93-20.9l53.2-24.6 151.97 70.2c23.4 10.9 50.4 10.9 73.8 0l152-70.2 53.2 24.6zM292.9 407.8l152-70.2 53.2 24.6c8.5 3.9 13.9 12.4 13.9 20.9 0 10.2-5.4 18.7-13.9 22.7l-218.6 101c-14.9 6.9-32.1 6.9-47 0l-218.57-101C5.438 401.8 0 393.3 0 383.1c0-8.5 5.437-17 13.93-20.9l53.2-24.6 151.97 70.2c23.4 10.9 50.4 10.9 73.8 0z">
					</path>
				</svg>
				<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
					<path
							d="m510.3 445.9-73-292.1c-3.8-15.3-16.5-25.8-30.9-25.8h-60.3c3.625-9.1 5.875-20.75 5.875-32 0-53-42.1-96-96-96S159.1 43 159.1 96c0 11.25 2.25 22 5.875 32H105.6c-14.38 0-27.13 10.5-30.88 25.75L1.71 445.85C-6.641 479.1 16.36 512 47.99 512h416c31.61 0 54.61-32.9 46.31-66.1zM256 128c-17.6 0-32.9-14.4-32.9-32s15.3-32 32.9-32c17.63 0 32 14.38 32 32s-14.4 32-32 32z">
					</path>
				</svg>
			</div>
			<div className="header reference">
				<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
					<path d="M384 48v464L192 400 0 512V48C0 21.5 21.5 0 48 0h288c26.5 0 48 21.5 48 48z"></path>
				</svg>
			</div>

			{equipment}
			
		</div>
		
		
		<div id="other-equipment">
			<div className="header entry-parent" aria-readonly="true"></div>
			<div className="header quantity">#</div>
			<div className="header desc">Other Equipment ($400)</div>
			<div className="header uses">Uses</div>
			<div className="header tech-level">TL</div>
			<div className="header legality-class">LC</div>
			<div className="header value">
				<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
					<path
							d="M512 80c0 18.01-14.3 34.6-38.4 48-29.1 16.1-72.4 27.5-122.3 30.9-3.6-1.7-7.4-3.4-11.2-5C300.6 137.4 248.2 128 192 128c-8.3 0-16.4.2-24.5.6l-1.1-.6C142.3 114.6 128 98.01 128 80c0-44.18 85.1-80 192-80 106 0 192 35.82 192 80zm-351.3 81.1c10.2-.7 20.6-1.1 31.3-1.1 62.2 0 117.4 12.3 152.5 31.4 24.8 13.5 39.5 30.3 39.5 48.6 0 3.1-.7 7.9-2.1 11.7-4.6 13.2-17.8 25.3-35 35.6-.1 0-.3.1-.4.2-.3.2-.6.3-.9.5-35 19.4-90.8 32-153.6 32-59.6 0-112.94-11.3-148.16-29.1-1.87-1-3.69-2.8-5.45-2.9C14.28 274.6 0 258 0 240c0-34.8 53.43-64.5 128-75.4 10.5-1.6 21.4-2.8 32.7-3.5zm231.2 25.5c28.3-4.4 54.2-11.4 76.2-20.5 16.3-6.8 31.4-15.2 43.9-25.5V176c0 19.3-16.5 37.1-43.8 50.9-14.7 7.4-32.4 13.6-52.4 18.4.1-1.7.2-3.5.2-5.3 0-21.9-10.6-39.9-24.1-53.4zM384 336c0 18-14.3 34.6-38.4 48-1.8.1-3.6 1.9-5.4 2.9C304.9 404.7 251.6 416 192 416c-62.8 0-118.58-12.6-153.61-32C14.28 370.6 0 354 0 336v-35.4c12.45 10.3 27.62 18.7 43.93 25.5C83.44 342.6 135.8 352 192 352c56.2 0 108.6-9.4 148.1-25.9 7.8-3.2 15.3-6.9 22.4-10.9 6.1-3.4 11.8-7.2 17.2-11.2 1.5-1.1 2.9-2.3 4.3-3.4V336zm32-57.9c18.1-5 36.5-9.5 52.1-16 16.3-6.8 31.4-15.2 43.9-25.5V272c0 10.5-5 21-14.9 30.9-16.3 16.3-45 29.7-81.3 38.4.1-1.7.2-3.5.2-5.3v-57.9zM192 448c56.2 0 108.6-9.4 148.1-25.9 16.3-6.8 31.4-15.2 43.9-25.5V432c0 44.2-86 80-192 80C85.96 512 0 476.2 0 432v-35.4c12.45 10.3 27.62 18.7 43.93 25.5C83.44 438.6 135.8 448 192 448z">
					</path>
				</svg>
			</div>
			<div className="header weight">
				<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
					<path
							d="m510.3 445.9-73-292.1c-3.8-15.3-16.5-25.8-30.9-25.8h-60.3c3.625-9.1 5.875-20.75 5.875-32 0-53-42.1-96-96-96S159.1 43 159.1 96c0 11.25 2.25 22 5.875 32H105.6c-14.38 0-27.13 10.5-30.88 25.75L1.71 445.85C-6.641 479.1 16.36 512 47.99 512h416c31.61 0 54.61-32.9 46.31-66.1zM256 128c-17.6 0-32.9-14.4-32.9-32s15.3-32 32.9-32c17.63 0 32 14.38 32 32s-14.4 32-32 32z">
					</path>
				</svg>
			</div>
			<div className="header extended-value">
				<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
					<path
							d="M232.5 5.171a56.026 56.026 0 0 1 47 0L498.1 106.2c8.5 3.9 13.9 12.4 13.9 20.9 0 10.2-5.4 18.7-13.9 22.7l-218.6 101c-14.9 6.9-32.1 6.9-47 0l-218.57-101C5.438 145.8 0 137.3 0 127.1c0-8.5 5.437-17 13.93-20.9L232.5 5.171zM498.1 234.2c8.5 3.9 13.9 12.4 13.9 20.9 0 10.2-5.4 18.7-13.9 22.7l-218.6 101c-14.9 6.9-32.1 6.9-47 0l-218.57-101C5.438 273.8 0 265.3 0 255.1c0-8.5 5.437-17 13.93-20.9l53.2-24.6 151.97 70.2c23.4 10.9 50.4 10.9 73.8 0l152-70.2 53.2 24.6zM292.9 407.8l152-70.2 53.2 24.6c8.5 3.9 13.9 12.4 13.9 20.9 0 10.2-5.4 18.7-13.9 22.7l-218.6 101c-14.9 6.9-32.1 6.9-47 0l-218.57-101C5.438 401.8 0 393.3 0 383.1c0-8.5 5.437-17 13.93-20.9l53.2-24.6 151.97 70.2c23.4 10.9 50.4 10.9 73.8 0z">
					</path>
				</svg>
				<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
					<path
							d="M512 80c0 18.01-14.3 34.6-38.4 48-29.1 16.1-72.4 27.5-122.3 30.9-3.6-1.7-7.4-3.4-11.2-5C300.6 137.4 248.2 128 192 128c-8.3 0-16.4.2-24.5.6l-1.1-.6C142.3 114.6 128 98.01 128 80c0-44.18 85.1-80 192-80 106 0 192 35.82 192 80zm-351.3 81.1c10.2-.7 20.6-1.1 31.3-1.1 62.2 0 117.4 12.3 152.5 31.4 24.8 13.5 39.5 30.3 39.5 48.6 0 3.1-.7 7.9-2.1 11.7-4.6 13.2-17.8 25.3-35 35.6-.1 0-.3.1-.4.2-.3.2-.6.3-.9.5-35 19.4-90.8 32-153.6 32-59.6 0-112.94-11.3-148.16-29.1-1.87-1-3.69-2.8-5.45-2.9C14.28 274.6 0 258 0 240c0-34.8 53.43-64.5 128-75.4 10.5-1.6 21.4-2.8 32.7-3.5zm231.2 25.5c28.3-4.4 54.2-11.4 76.2-20.5 16.3-6.8 31.4-15.2 43.9-25.5V176c0 19.3-16.5 37.1-43.8 50.9-14.7 7.4-32.4 13.6-52.4 18.4.1-1.7.2-3.5.2-5.3 0-21.9-10.6-39.9-24.1-53.4zM384 336c0 18-14.3 34.6-38.4 48-1.8.1-3.6 1.9-5.4 2.9C304.9 404.7 251.6 416 192 416c-62.8 0-118.58-12.6-153.61-32C14.28 370.6 0 354 0 336v-35.4c12.45 10.3 27.62 18.7 43.93 25.5C83.44 342.6 135.8 352 192 352c56.2 0 108.6-9.4 148.1-25.9 7.8-3.2 15.3-6.9 22.4-10.9 6.1-3.4 11.8-7.2 17.2-11.2 1.5-1.1 2.9-2.3 4.3-3.4V336zm32-57.9c18.1-5 36.5-9.5 52.1-16 16.3-6.8 31.4-15.2 43.9-25.5V272c0 10.5-5 21-14.9 30.9-16.3 16.3-45 29.7-81.3 38.4.1-1.7.2-3.5.2-5.3v-57.9zM192 448c56.2 0 108.6-9.4 148.1-25.9 16.3-6.8 31.4-15.2 43.9-25.5V432c0 44.2-86 80-192 80C85.96 512 0 476.2 0 432v-35.4c12.45 10.3 27.62 18.7 43.93 25.5C83.44 438.6 135.8 448 192 448z">
					</path>
				</svg>
			</div>
			<div className="header extended-weight">
				<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
					<path
							d="M232.5 5.171a56.026 56.026 0 0 1 47 0L498.1 106.2c8.5 3.9 13.9 12.4 13.9 20.9 0 10.2-5.4 18.7-13.9 22.7l-218.6 101c-14.9 6.9-32.1 6.9-47 0l-218.57-101C5.438 145.8 0 137.3 0 127.1c0-8.5 5.437-17 13.93-20.9L232.5 5.171zM498.1 234.2c8.5 3.9 13.9 12.4 13.9 20.9 0 10.2-5.4 18.7-13.9 22.7l-218.6 101c-14.9 6.9-32.1 6.9-47 0l-218.57-101C5.438 273.8 0 265.3 0 255.1c0-8.5 5.437-17 13.93-20.9l53.2-24.6 151.97 70.2c23.4 10.9 50.4 10.9 73.8 0l152-70.2 53.2 24.6zM292.9 407.8l152-70.2 53.2 24.6c8.5 3.9 13.9 12.4 13.9 20.9 0 10.2-5.4 18.7-13.9 22.7l-218.6 101c-14.9 6.9-32.1 6.9-47 0l-218.57-101C5.438 401.8 0 393.3 0 383.1c0-8.5 5.437-17 13.93-20.9l53.2-24.6 151.97 70.2c23.4 10.9 50.4 10.9 73.8 0z">
					</path>
				</svg>
				<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
					<path
							d="m510.3 445.9-73-292.1c-3.8-15.3-16.5-25.8-30.9-25.8h-60.3c3.625-9.1 5.875-20.75 5.875-32 0-53-42.1-96-96-96S159.1 43 159.1 96c0 11.25 2.25 22 5.875 32H105.6c-14.38 0-27.13 10.5-30.88 25.75L1.71 445.85C-6.641 479.1 16.36 512 47.99 512h416c31.61 0 54.61-32.9 46.31-66.1zM256 128c-17.6 0-32.9-14.4-32.9-32s15.3-32 32.9-32c17.63 0 32 14.38 32 32s-14.4 32-32 32z">
					</path>
				</svg>
			</div>
			<div className="header reference">
				<svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
					<path d="M384 48v464L192 400 0 512V48C0 21.5 21.5 0 48 0h288c26.5 0 48 21.5 48 48z"></path>
				</svg>
			</div>

			{otherEquipment}
			
		</div>
		
	</div>
	<div id="footer">
		<div className="left">GCS is copyrighted &copy;1998-2023 by Richard A. Wilkes</div>
		<div className="center primary">{props.sheet.profile.name}</div>
		<div className="right">Modified {props.sheet.modified_date}</div>
		<div className="left">All rights reserved</div>
		<div className="center"><a href="https://gurpscharactersheet.com/">gurpscharactersheet.com</a></div>
		<div className="right">Created {props.sheet.created_date}</div>
	</div>
</div>
</main>
)};