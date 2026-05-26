import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import ignore, { Ignore } from 'ignore';

export class IgnoreManager {
    private ig: Ignore;
    private workspaceRoot: string;

    constructor(workspaceRoot: string) {
        this.workspaceRoot = workspaceRoot;
        this.ig = ignore();
        this.loadIgnoreRules();
    }

    private loadIgnoreRules() {
        const config = vscode.workspace.getConfiguration('shafyeh2export');
        const excludePatterns: string[] = config.get('excludePatterns', []);
        this.ig.add(excludePatterns);

        const useGitignore = config.get<boolean>('useGitignore', true);
        if (useGitignore) {
            const gitignorePath = path.join(this.workspaceRoot, '.gitignore');
            if (fs.existsSync(gitignorePath)) {
                const content = fs.readFileSync(gitignorePath, 'utf8');
                this.ig.add(content);
            }
        }

        const customFile = config.get<string>('customIgnoreFile', '.shafyehignore');
        const customPath = path.join(this.workspaceRoot, customFile);
        if (fs.existsSync(customPath)) {
            const content = fs.readFileSync(customPath, 'utf8');
            this.ig.add(content);
        }
    }

    public isIgnored(relativePath: string): boolean {
        return this.ig.ignores(relativePath);
    }
}