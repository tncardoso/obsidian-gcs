import type { Weapon as WeaponModel } from '../model';

export const MeleeWeapon = (props: {description: string, weapon: WeaponModel}) => {
    // FIXME: block
    return(<>
        <div className="entry-parent" aria-readonly="true"></div>
	    <div className="desc">
		    {props.description}
			<div className="item-notes"></div>
		</div>
		<div className="usage">{props.weapon.usage}</div>
		<div className="level">{props.weapon.calc?.level}</div>
		<div className="parry">{props.weapon.calc?.parry}</div>
		<div className="block">NA</div>
		<div className="damage">{props.weapon.calc?.damage}</div>
		<div className="reach">{props.weapon.reach}</div>
		<div className="st">{props.weapon.strength}</div>
    </>);
}