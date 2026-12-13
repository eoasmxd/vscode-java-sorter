import * as vscode from "vscode";
import { sortSourceCode } from "./writer/text-reconstructor";
import { DEFAULT_SORT_CONFIG } from "./types";

const STATE_KEYS = {
    SORT_SUCCESS_COUNT: "javaSorter.sortSuccessCount",
} as const;

const EXTENSION_LINKS = {
    GITHUB_REPO: "https://github.com/eoasmxd/vscode-java-sorter",
} as const;

const USAGE_MILESTONES = {
    STAR_PROMPT_COUNT: 50,
} as const;

export function activate(context: vscode.ExtensionContext): void {
    const disposable = vscode.commands.registerCommand(
        "vscode-java-sorter.sort-members",
        async () => {
            const editor = vscode.window.activeTextEditor;
            if (!editor) {
                vscode.window.showWarningMessage(vscode.l10n.t("Java Sorter: No active editor found."));
                return;
            }

            const document = editor.document;
            if (document.languageId !== "java") {
                vscode.window.showWarningMessage(
                    vscode.l10n.t("Java Sorter: The active file is not a Java file.")
                );
                return;
            }

            try {
                const originalSource = document.getText();
                const workspaceConfig = vscode.workspace.getConfiguration("javaSorter");
                const sortConfig = {
                    memberOrder: workspaceConfig.get<string[]>("memberOrder", DEFAULT_SORT_CONFIG.memberOrder),
                    visibilityOrder: workspaceConfig.get<string[]>("visibilityOrder", DEFAULT_SORT_CONFIG.visibilityOrder),
                    sortAllMembers: workspaceConfig.get<boolean>("sortAllMembers", DEFAULT_SORT_CONFIG.sortAllMembers),
                };
                const sortedCode = sortSourceCode(originalSource, sortConfig);

                if (sortedCode === originalSource) {
                    vscode.window.showInformationMessage(
                        vscode.l10n.t("Java Sorter: Member order is already sorted.")
                    );
                    return;
                }

                const fullRange = new vscode.Range(
                    document.positionAt(0),
                    document.positionAt(originalSource.length)
                );

                const edit = new vscode.WorkspaceEdit();
                edit.replace(document.uri, fullRange, sortedCode);

                const applied = await vscode.workspace.applyEdit(edit);
                if (applied) {
                    const reachedMilestone = await recordSortSuccess(context.globalState);
                    if (!reachedMilestone) {
                        vscode.window.showInformationMessage(
                            vscode.l10n.t("Java Sorter: Class members sorted successfully.")
                        );
                    }
                } else {
                    vscode.window.showErrorMessage(
                        vscode.l10n.t("Java Sorter: Failed to apply edits.")
                    );
                }
            } catch (err) {
                const message =
                    err instanceof Error ? err.message : String(err);
                vscode.window.showErrorMessage(
                    vscode.l10n.t("Java Sorter: Sorting failed - {0}", message)
                );
            }
        }
    );

    context.subscriptions.push(disposable);
}

export function deactivate(): void {
}

/**
 * 累计成功排序次数，并在达到里程碑时提示前往 GitHub 点星
 * Increment the successful sort count and prompt for a GitHub star upon reaching the milestone.
 */
async function recordSortSuccess(globalState: vscode.Memento): Promise<boolean> {
    try {
        const nextCount = globalState.get<number>(STATE_KEYS.SORT_SUCCESS_COUNT, 0) + 1;
        await globalState.update(STATE_KEYS.SORT_SUCCESS_COUNT, nextCount);
        if (nextCount !== USAGE_MILESTONES.STAR_PROMPT_COUNT) {
            return false;
        }

        void promptForStar(nextCount);
        return true;
    } catch {
        return false;
    }
}

async function promptForStar(count: number): Promise<void> {
    try {
        const starAction = vscode.l10n.t("Star on GitHub");
        const selection = await vscode.window.showInformationMessage(
            vscode.l10n.t(
                "Java Sorter has sorted class members {0} times for you! If you find it useful, consider starring it on GitHub.",
                count
            ),
            starAction
        );
        if (selection === starAction) {
            await vscode.env.openExternal(vscode.Uri.parse(EXTENSION_LINKS.GITHUB_REPO));
        }
    } catch {
        return;
    }
}
