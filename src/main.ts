import { Plugin } from 'obsidian';
import { VIEW_GCS } from './constants';
import { GCSView } from './GCSView';

export default class MyPlugin extends Plugin {
	async onload() {
		this.registerView(VIEW_GCS, (leaf) => new GCSView(leaf));
		this.registerExtensions(['gcs'], VIEW_GCS);
	}

	onunload() {

	}
}