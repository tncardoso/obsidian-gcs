import type {Skill as SkillModel} from '../model';

export const Skill = (props: {skill: SkillModel}) => {
    // FIXME: uses
    return(<>
        <div className="entry-parent" aria-readonly="true"></div>
		<div className="desc" style={{ paddingLeft: "calc(0 * 20px + 4px)" }}>
		    {props.skill.name}{props.skill.tech_level ? '/TL' + props.skill.tech_level : ''}
		    <div className="item-notes"></div>
		    <div className="item-notes"></div>
		</div>
		<div className="level">{props.skill.calc?.level}</div>
		<div className="rsl">{props.skill.calc?.rsl}</div>
		<div className="points">{props.skill.points}</div>
		<div className="reference">{props.skill.reference}</div>
    </>);
}