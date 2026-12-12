# Workspace Rules — Kuina Tech

## Git & Pull Request Workflow
- **変更時は必ずブランチを切って PR を作る**:
  - `main` ブランチへ直接コミット・push しないこと（`main` への push は Cloudflare へ自動デプロイされるため）。
  - 変更を加える際は、必ず最新の `main` から作業ブランチ（例：`feat/...`, `fix/...`, `chore/...`）を作成し、そのブランチへコミット＆push してから `main` 向けの Pull Request（PR）を作成する。
  - GitHub CLI (`gh`) が利用可能な場合は `gh pr create` で PR を作成する。未インストールの場合はブランチを push し、PR 作成 URL（`https://github.com/shien/KuinaTechLab/compare/main...<branch>?expand=1`）と PR タイトル・概要を提示する（または必要に応じてブラウザで作成する）。
  - PR のマージはユーザーの確認・操作に委ねる。

## Build & Local Verification
- 静的ビルド（Windows / Node不要）: `powershell -ExecutionPolicy Bypass -File .\scripts\build.ps1`
- ローカル確認サーバー: `powershell -ExecutionPolicy Bypass -File .\scripts\dev.ps1`
