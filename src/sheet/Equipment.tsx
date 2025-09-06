import type {Equipment as EquipmentModel } from '../model';

export const Equipment = (props: {equipment: EquipmentModel, other: boolean}) => {
	// FIXME: uses
    return(<>
        <div className="entry-parent" aria-readonly="true"></div>
		{ !props.other ?
		<div className="equipped">
				
		    <svg viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg" fill="currentColor">
		        <path d="M 492.1883,51.561176 447.69973,21.315702 C 435.38472,12.98066 418.51958,16.176634 410.28207,28.39411 L 192.1793,350.02095 91.94873,249.79038 c -10.469445,-10.46569 -27.533399,-10.46569 -37.999091,0 L 15.849269,287.887 c -10.4656924,10.46569 -10.4656924,27.52965 0,38.09662 L 169.97628,480.10687 c 8.62763,8.62763 22.19551,15.22215 34.40924,15.22215 12.21748,0 24.52498,-7.65984 32.47365,-19.19461 L 499.36048,88.881308 c 8.33505,-12.213725 5.13907,-28.98509 -7.17594,-37.323883 z">
			    </path>
		    </svg>
				
		</div> : <></>
		}
		<div className="quantity">{props.equipment.quantity}</div>
		<div className="desc" style={{ paddingLeft: "calc(0 * 20px + 4px)" }}>
			{props.equipment.description}
			<div className="item-notes">{props.equipment.local_notes}</div>
			<div className="item-notes"></div>
		</div>
		<div className="uses"></div>
		<div className="tech-level">{props.equipment.tech_level}</div>
		<div className="legality-class ">{props.equipment.legality_class}</div>
		<div className="value">{props.equipment.calc?.value}</div>
		<div className="weight">{props.equipment.calc?.weight}</div>
		<div className="extended-value">{props.equipment.calc?.extended_value}</div>
		<div className="extended-weight">{props.equipment.calc?.extended_weight}</div>
		<div className="reference">{props.equipment.reference}</div>
    </>);
}