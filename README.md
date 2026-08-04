# dts-lp-preview

株式会社PAL「dTS」LP の社内レビュー用叩き台リポジトリ。

## 位置付け
- **v1 叩き台**：2026/10/16 DTS紹介資料と社内合意ストーリーを反映した初版
- **社内レビュー用**：`noindex, nofollow` 明記、本番公開ではない
- **主軸メッセージ**：「運送を任せる。現場の動きが、データになる。」

## ページ
- `index.html` — メインLP（全12セクション）

## LP 構成
1. Hero — 運送を任せる。現場の動きが、データになる。
2. Issues — その配送コスト、実態まで把握できていますか？
3. About dTS — 運送とデータ化を、別々に考えない。
4. Flow — 6ステップ+循環帯
5. Data Points — 蓄積できる15項目
6. Benefits — 4つのメリット
7. Improvements — 12の改善テーマ
8. Scope — 運送実行 × データ蓄積・可視化 × 継続改善
9. Steps — 7ステップの導入プロセス
10. Case Study — 仮置き事例（掲載可否確認中）
11. FAQ — 10問
12. Final CTA — まずは1ルートから

## デザイン方針
- カラー：白／ネイビー `#0F172A` `#1E3A5F`／ライトグレー `#F8FAFC`／淡ブルー `#EEF6FF`／PALレッド `#D71920`
- 赤の使用は CTA・重要要素に限定（画面全体の 5〜10% 以内）
- フォント：Noto Sans JP + Inter
- レスポンシブ：@1024 / @768 / @480

## 禁止事項
- 「完全自動」「必ずコスト削減」等の断定表現
- 公開許諾未確認の企業名・具体数値の掲載
- ダッシュボード画面をヒーローに使わない
- システム販売LPに見える構成にしない

## GitHub Pages 公開手順
```bash
cd /Users/2ka3kidera/Desktop/dts-lp-preview
gh repo create kidera-cyber/dts-lp-preview --public --source=. --push
# または既存リモートに push
git remote add origin https://github.com/kidera-cyber/preview.git
git push -u origin main
```

Settings → Pages → Deploy from a branch → main / (root) を選択。

想定 URL: `https://kidera-cyber.github.io/dts-lp-preview/`
