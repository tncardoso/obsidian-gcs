import type { Weapon as WeaponModel } from '../model';

export const MissileWeapon = (props: {description: string, weapon: WeaponModel}) => {
    return(<>
        <div className="entry-parent" aria-readonly="true"></div>
		<div className="desc">
			{props.description}
			<div className="item-notes"></div>
		</div>
		<div className="usage">{props.weapon.usage}</div>
		<div className="level">{props.weapon.calc?.level}</div>
		<div className="acc">{props.weapon.accuracy}</div>
		<div className="range">{props.weapon.range}</div>
		<div className="damage">{props.weapon.calc?.damage}</div>
		<div className="rof">{props.weapon.rate_of_fire}</div>
		<div className="shots">{props.weapon.shots}</div>
		<div className="bulk">{props.weapon.bulk}</div>
		<div className="recoil">{props.weapon.recoil}</div>
		<div className="st">{props.weapon.strength}</div>
    </>);
}