import { FileView, WorkspaceLeaf, TFile, Notice } from 'obsidian';
import { StrictMode } from 'react';
import { Root, createRoot } from 'react-dom/client';
import { SheetView } from './sheet/SheetView';
import { VIEW_GCS } from './constants';
import { CharacterSheetSchema, GCSCharacterSheet } from './model';
import { z } from 'zod';

export class GCSView extends FileView {
	root: Root | null = null;
    sheet: GCSCharacterSheet | null = null;

	constructor(leaf: WorkspaceLeaf) {
		super(leaf);
	}
	
	getViewType(): string {
		return VIEW_GCS;
	}

	async onOpen() {
		this.root = createRoot(this.contentEl);
		this.root.render(
			<StrictMode>
				<SheetView sheet={this.sheet} />,
			</StrictMode>,
		);
  	}

	async onClose() {
		this.root?.unmount();
	}

	async onLoadFile(file: TFile) {
        const content = await this.app.vault.read(file);
		const result = CharacterSheetSchema.safeParse(JSON.parse(content));
		if (result.error) {
			const pretty = z.prettifyError(result.error);
			new Notice(pretty);
		} else {
			this.sheet = result.data;
			console.log(this.sheet);
			this.root?.render(
            	<StrictMode>
                	<SheetView sheet={this.sheet} />
            	</StrictMode>
        	);
		}
	}
}