import * as fs from 'fs';
import * as path from 'path';
import { FileItem } from '../fileExplorer';

export async function collectFiles(items: FileItem[]): Promise<{ path: string; content: string }[]> {
    const results: { path: string; content: string }[] = [];
    for (const item of items) {
        if (item.isDirectory) continue;
        try {
            const content = await fs.promises.readFile(item.resourceUri.fsPath, 'utf8');
            results.push({ path: item.relativePath, content });
        } catch (err) {
            console.warn(`Cannot read file: ${item.relativePath}`);
        }
    }
    return results;
}

export function formatAsTxt(files: { path: string; content: string }[]): string {
    let output = '';
    for (const file of files) {
        output += `========== ${file.path} ==========\n`;
        output += file.content;
        output += '\n\n';
    }
    return output;
}

export function formatAsMd(files: { path: string; content: string }[]): string {
    let output = '';
    for (const file of files) {
        const ext = path.extname(file.path).slice(1);
        output += `### 📄 ${file.path}\n\n`;
        output += `\`\`\`${ext}\n${file.content}\n\`\`\`\n\n`;
    }
    return output;
}