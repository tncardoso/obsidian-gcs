import type {Trait as TraitModel } from '../model';

export const Trait = (props: {trait: TraitModel}) => {
    return(<>
    	<div className="entry-parent" aria-readonly="true"></div>
		<div className="desc" style={{ paddingLeft: "calc(0 * 20px + 4px)" }}>
			{props.trait.name}
			<div className="item-notes">
				{props.trait.modifiers?.filter((dat) => !dat.disabled).map((dat) => dat.name)}
			</div>
			<div className="item-notes"></div>
		</div>
		<div className="points">{props.trait.calc?.points}</div>
		<div className="reference">{props.trait.reference}</div>
    </>);
}