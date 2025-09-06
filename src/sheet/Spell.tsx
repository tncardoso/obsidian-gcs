import type { Spell as SpellModel } from '../model';

export const Spell = (props: {spell: SpellModel}) => {
    // FIXME: add ritual and casting notes
    return(<>
        <div className="entry-parent" aria-readonly="true"></div>
		<div className="desc" style={{ paddingLeft: "calc(0 * 20px + 4px)" }}>
		    {props.spell.name}
			<div className="item-notes"></div>
			<div className="item-notes"></div>
			<div className="item-notes">Class: {props.spell.spell_class}; Cast: {props.spell.casting_cost}; Maintain: {props.spell.maintenance_cost}; Time: {props.spell.casting_time}; Duration: {props.spell.duration}</div>
		</div>
		<div className="college">{props.spell.college?.join(' ')}</div>
		<div className="level">{props.spell.calc?.level}</div>
		<div className="rsl">{props.spell.calc?.rsl}</div>
		<div className="points">{props.spell.points}</div>
		<div className="reference">{props.spell.reference}</div>
    </>);
}