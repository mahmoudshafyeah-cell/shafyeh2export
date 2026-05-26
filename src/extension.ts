import * as vscode from 'vscode';
import { FileExplorerProvider, FileItem } from './fileExplorer';
import { collectFiles, formatAsTxt, formatAsMd } from './utils/fileUtils';
import { computeMd5 } from './utils/hash';
import AdmZip from 'adm-zip';

let explorerProvider: FileExplorerProvider;
let treeView: vscode.TreeView<FileItem>;

export function activate(context: vscode.ExtensionContext) {
    const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
    if (!workspaceFolder) {
        vscode.window.showErrorMessage('Shafyeh2Export: Please open a workspace folder first.');
        return;
    }

    // إنشاء مزود بيانات الشجرة
    explorerProvider = new FileExplorerProvider();

    // إنشاء الـ TreeView وربطه بمزود البيانات (بدلاً من registerTreeDataProvider فقط)
    treeView = vscode.window.createTreeView('shafyeh2export.explorer', {
        treeDataProvider: explorerProvider,
        showCollapseAll: true,  // إضافة زر "طي الكل" اختياري
    });
    context.subscriptions.push(treeView);

    // الاستماع لتغييرات الـ checkbox مباشرة من الـ TreeView
    treeView.onDidChangeCheckboxState(async (e) => {
        for (const [item, state] of e.items) {
            await explorerProvider.updateCheckState(item, state === vscode.TreeItemCheckboxState.Checked);
        }
    });

    // تسجيل أوامر التصدير والنسخ (بدون أمر منفصل للـ checkbox)

    // أمر تصدير TXT
    const exportTxtCmd = vscode.commands.registerCommand('shafyeh2export.exportTxt', async () => {
        const selected = await explorerProvider.getSelectedFiles();
        if (!selected.length) {
            vscode.window.showWarningMessage('No files selected. Please check some files in the tree view.');
            return;
        }
        const filesData = await collectFiles(selected);
        const content = formatAsTxt(filesData);
        const uri = await vscode.window.showSaveDialog({
            defaultUri: vscode.Uri.file('export.txt'),
            filters: { 'Text': ['txt'] }
        });
        if (uri) {
            await vscode.workspace.fs.writeFile(uri, Buffer.from(content, 'utf8'));
            vscode.window.showInformationMessage('Exported to TXT');
        }
    });

    // أمر تصدير Markdown
    const exportMdCmd = vscode.commands.registerCommand('shafyeh2export.exportMd', async () => {
        const selected = await explorerProvider.getSelectedFiles();
        if (!selected.length) {
            vscode.window.showWarningMessage('No files selected');
            return;
        }
        const filesData = await collectFiles(selected);
        const content = formatAsMd(filesData);
        const uri = await vscode.window.showSaveDialog({
            defaultUri: vscode.Uri.file('export.md'),
            filters: { 'Markdown': ['md'] }
        });
        if (uri) {
            await vscode.workspace.fs.writeFile(uri, Buffer.from(content, 'utf8'));
            vscode.window.showInformationMessage('Exported to Markdown');
        }
    });

    // أمر تصدير ZIP
    const exportZipCmd = vscode.commands.registerCommand('shafyeh2export.exportZip', async () => {
        const selected = await explorerProvider.getSelectedFiles();
        if (!selected.length) {
            vscode.window.showWarningMessage('No files selected');
            return;
        }
        const zip = new AdmZip();
        for (const item of selected) {
            if (!item.isDirectory) {
                const content = await vscode.workspace.fs.readFile(item.resourceUri);
                zip.addFile(item.relativePath, Buffer.from(content));
            }
        }
        const uri = await vscode.window.showSaveDialog({
            defaultUri: vscode.Uri.file('export.zip'),
            filters: { 'ZIP': ['zip'] }
        });
        if (uri) {
            const zipBuffer = zip.toBuffer();
            await vscode.workspace.fs.writeFile(uri, zipBuffer);
            vscode.window.showInformationMessage('Exported to ZIP');
        }
    });

    // أمر نسخ المحتوى كنص
    const copyAllCmd = vscode.commands.registerCommand('shafyeh2export.copyAll', async () => {
        const selected = await explorerProvider.getSelectedFiles();
        if (!selected.length) {
            vscode.window.showWarningMessage('No files selected');
            return;
        }
        const filesData = await collectFiles(selected);
        const content = formatAsTxt(filesData);
        await vscode.env.clipboard.writeText(content);
        vscode.window.showInformationMessage('Copied to clipboard as TXT');
    });

    // أمر نسخ المحتوى كـ HTML
    const copyHtmlCmd = vscode.commands.registerCommand('shafyeh2export.copyHtml', async () => {
        const selected = await explorerProvider.getSelectedFiles();
        if (!selected.length) {
            vscode.window.showWarningMessage('No files selected');
            return;
        }
        const filesData = await collectFiles(selected);
        let html = '<html><body>';
        for (const file of filesData) {
            html += `<h3>${escapeHtml(file.path)}</h3><pre><code>${escapeHtml(file.content)}</code></pre>`;
        }
        html += '</body></html>';
        await vscode.env.clipboard.writeText(html);
        vscode.window.showInformationMessage('Copied HTML to clipboard');
    });

    // أمر حساب MD5 (للملف الواحد - من قائمة السياق)
    const md5Cmd = vscode.commands.registerCommand('shafyeh2export.computeMd5', async (item: FileItem) => {
        if (!item || item.isDirectory) {
            vscode.window.showWarningMessage('Please select a file');
            return;
        }
        const filesData = await collectFiles([item]);
        if (filesData.length) {
            const hash = computeMd5(filesData[0].content);
            vscode.window.showInformationMessage(`MD5 of ${item.relativePath}: ${hash}`);
        }
    });

    context.subscriptions.push(exportTxtCmd, exportMdCmd, exportZipCmd, copyAllCmd, copyHtmlCmd, md5Cmd);
}

function escapeHtml(text: string): string {
    return text.replace(/[&<>]/g, (m) => {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

export function deactivate() {}