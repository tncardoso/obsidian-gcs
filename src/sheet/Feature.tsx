import type {Feature as FeatureModel } from '../model';
import { sigstr } from '../utils';

export const Feature = (props: {feat: FeatureModel}) => {
    return(<>
        <div className="entry-parent" aria-readonly="true"></div>
		<div className="modifier">{sigstr(props.feat.amount || 0)}</div>
		<div className="situation">{props.feat.situation}</div>
    </>);
}