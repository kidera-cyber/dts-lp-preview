# DTS LP Preview

株式会社PAL の DTS LP 社内レビュー用ページです。

## 注意事項

- 本番ページではありません
- 社外共有禁止
- 掲載内容・対応範囲・実績数値は確認中です
- スポット配送には対応していません
- 現時点では食品の定期配送・ルート配送を対象としています
- 保冷トラックを使用した配送を想定しています
- DTSシステムによる運行実績の取得・管理を含みます

## Preview

GitHub Pages を有効化した後、以下の形式の URL でアクセスできます：

```
https://<GitHubユーザー名>.github.io/dts-lp-preview/
```

## LP 内容の要点（v4 時点）

- H1：食品配送を、運ぶだけで終わらせない。
- 主役サービス：株式会社PAL が保冷トラックによる食品の定期配送・ルート配送を運営 + DTS で運行実績を管理 + 配送体制を継続改善
- 15 セクション構成（Hero → 課題 → 2024年問題背景 → DTSとは → 対応する食品配送 → PAL に任せられる業務 → PAL の強み → DTS システム → 荷主負担なし → 運送とシステム統合 → 導入事例 → 導入までの流れ → 比較表 → FAQ → 最終 CTA）
- SEO 対策：物流の 2024 年問題（時間外労働上限規制 年 960 時間、改善基準告示）を背景として補足、meta description に「物流 2024 年問題／ドライバー不足／待機時間／拘束時間／車両台数／食品配送体制」を分散配置
- レビュー段階のため、問い合わせボタンは無効化（alert 表示のみ）

## GitHub Pages 有効化手順（リポジトリオーナー側で実施）

1. GitHub で `dts-lp-preview` リポジトリを作成（公開範囲は任意、Enterprise でない場合は Public でも `noindex, nofollow` 設定済）
2. ローカルから push：
   ```bash
   cd /Users/<USER>/Desktop/dts-lp-preview
   git remote add origin https://github.com/<GitHubユーザー名>/dts-lp-preview.git
   git push -u origin main
   ```
3. リポジトリの Settings → Pages
4. Build and deployment：Deploy from a branch
5. Branch：`main` / Folder：`/ (root)` → Save
6. 数分後、Pages 設定画面に公開 URL が表示されます

## 社内共有時の注意

- `noindex, nofollow` は検索エンジンからの掲載を防ぐだけで、URL を知る人からのアクセスを制限するものではありません
- 認証付きでの限定公開が必要な場合は GitHub Enterprise Cloud を利用してください
- レビュー完了後は Pages を非公開化することを推奨します

## 変更履歴

- v1：初版
- v2：dTS → DTS 表記統一、食品配送・保冷トラック中心に再構成
- v3：DTS システムを支援機能として組み込み、比較表・循環フロー追加
- v3.1：notcover-box（黄／赤）を可逆マーカーで無効化
- v3.2：物流 2024 年問題セクションを追加、FAQ 4 問追加、meta description 拡張
- v4：GitHub Pages 公開向けの最終整備（スポット配送記載削除・mailto 無効化・googlebot meta 追加・プレビューバナー文言変更・.nojekyll 作成）
