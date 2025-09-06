import type {BodyLocation as BodyLocationModel } from '../model';

export const BodyLocation = (props: {bodyloc: BodyLocationModel}) => {
	// FIXME: uses
    return(<>
        <div className="entry-parent"></div>
		<div className="roll" style={{ paddingLeft: "calc(0 * 10px + 4px)" }}>{props.bodyloc.calc?.roll_range}</div>
		<div className="location" style={{ paddingLeft: "calc(0 * 10px + 4px)" }}>{props.bodyloc.table_name}</div>
		<div className="penalty">{props.bodyloc.hit_penalty || 0}</div>
		<div className="dr">{props.bodyloc.calc.dr.all}</div>
    </>);
}