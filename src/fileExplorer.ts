import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { IgnoreManager } from './ignoreManager';

export class FileItem extends vscode.TreeItem {
    constructor(
        public readonly resourceUri: vscode.Uri,
        public readonly collapsibleState: vscode.TreeItemCollapsibleState,
        public readonly isDirectory: boolean,
        public readonly relativePath: string,
        public checked: boolean = false
    ) {
        super(resourceUri, collapsibleState);
        this.tooltip = resourceUri.fsPath;
        this.description = isDirectory ? '📁' : '📄';
        this.contextValue = isDirectory ? 'directory' : 'file';
        // تفعيل checkbox للمجلدات والملفات على حد سواء
        this.checkboxState = checked ? vscode.TreeItemCheckboxState.Checked : vscode.TreeItemCheckboxState.Unchecked;
    }
}

export class FileExplorerProvider implements vscode.TreeDataProvider<FileItem> {
    private _onDidChangeTreeData = new vscode.EventEmitter<FileItem | undefined>();
    readonly onDidChangeTreeData = this._onDidChangeTreeData.event;
    private ignoreManager: IgnoreManager;
    private workspaceRoot: string;
    private checkedItems = new Map<string, FileItem>();

    constructor() {
        const folder = vscode.workspace.workspaceFolders?.[0];
        if (!folder) throw new Error('No workspace folder open');
        this.workspaceRoot = folder.uri.fsPath;
        this.ignoreManager = new IgnoreManager(this.workspaceRoot);
    }

    refresh(): void {
        this._onDidChangeTreeData.fire(undefined);
    }

    getTreeItem(element: FileItem): vscode.TreeItem {
        return element;
    }

    async getChildren(element?: FileItem): Promise<FileItem[]> {
        if (!element) {
            return this.getDirectoryContents(this.workspaceRoot, '');
        } else if (element.isDirectory) {
            return this.getDirectoryContents(element.resourceUri.fsPath, element.relativePath);
        }
        return [];
    }

    private async getDirectoryContents(dirPath: string, parentRelative: string): Promise<FileItem[]> {
        const entries = await fs.promises.readdir(dirPath, { withFileTypes: true });
        const items: FileItem[] = [];

        for (const entry of entries) {
            const fullPath = path.join(dirPath, entry.name);
            const relative = path.join(parentRelative, entry.name);
            if (this.ignoreManager.isIgnored(relative)) continue;

            const isDir = entry.isDirectory();
            const uri = vscode.Uri.file(fullPath);
            const collapsible = isDir ? vscode.TreeItemCollapsibleState.Collapsed : vscode.TreeItemCollapsibleState.None;
            const checked = this.checkedItems.has(relative);
            const item = new FileItem(uri, collapsible, isDir, relative, checked);
            items.push(item);
        }

        items.sort((a, b) => {
            if (a.isDirectory === b.isDirectory) return a.relativePath.localeCompare(b.relativePath);
            return a.isDirectory ? -1 : 1;
        });
        return items;
    }

    public async updateCheckState(item: FileItem, checked: boolean): Promise<void> {
        if (checked) {
            this.checkedItems.set(item.relativePath, item);
            if (item.isDirectory) {
                const files = await this.getAllFilesInDirectory(item.resourceUri.fsPath, item.relativePath);
                for (const fileItem of files) {
                    if (!this.checkedItems.has(fileItem.relativePath)) {
                        this.checkedItems.set(fileItem.relativePath, fileItem);
                    }
                }
            }
        } else {
            this.checkedItems.delete(item.relativePath);
            if (item.isDirectory) {
                const toDelete: string[] = [];
                for (const key of this.checkedItems.keys()) {
                    if (key.startsWith(item.relativePath + path.sep) || key === item.relativePath) {
                        toDelete.push(key);
                    }
                }
                for (const key of toDelete) {
                    this.checkedItems.delete(key);
                }
            }
        }
        item.checked = checked;
        this._onDidChangeTreeData.fire(item);
    }

    private async getAllFilesInDirectory(dirPath: string, parentRelative: string): Promise<FileItem[]> {
        const result: FileItem[] = [];
        const entries = await fs.promises.readdir(dirPath, { withFileTypes: true });
        for (const entry of entries) {
            const fullPath = path.join(dirPath, entry.name);
            const relative = path.join(parentRelative, entry.name);
            if (this.ignoreManager.isIgnored(relative)) continue;
            if (entry.isDirectory()) {
                const subFiles = await this.getAllFilesInDirectory(fullPath, relative);
                result.push(...subFiles);
            } else {
                const uri = vscode.Uri.file(fullPath);
                const item = new FileItem(uri, vscode.TreeItemCollapsibleState.None, false, relative, true);
                result.push(item);
            }
        }
        return result;
    }

    public async getSelectedFiles(): Promise<FileItem[]> {
        const allFiles: FileItem[] = [];
        for (const item of this.checkedItems.values()) {
            if (item.isDirectory) {
                const files = await this.getAllFilesInDirectory(item.resourceUri.fsPath, item.relativePath);
                allFiles.push(...files);
            } else {
                allFiles.push(item);
            }
        }
        // إزالة التكرارات
        const unique = new Map<string, FileItem>();
        for (const file of allFiles) {
            if (!unique.has(file.relativePath)) {
                unique.set(file.relativePath, file);
            }
        }
        return Array.from(unique.values());
    }
}