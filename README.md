# 真宗聖典聖語データブック（体験版デモ：仏説阿弥陀経）

Windows版アプリ「真宗聖典聖語データブック」の機能制限版 Web デモです。  
GitHub Pages でそのまま公開できる静的サイト構成（ビルド不要・相対パス対応）になっています。

## 体験版デモの仕様・制限内容

- **収録経典の制限**: 製品版収録の20経典（全3,252語）のうち、**『仏説阿弥陀経』（99語）**のみを収録・公開しています（他の経典データはファイル内に含まれていません）。
- **搭載機能**:
  - 語句・読み（ひらがな／カタカナ、濁点・半濁点・拗音ゆらぎ対応）検索
  - 五十音索引（あ行〜わ行の2段階フィルタリング）
  - 聖語詳細表示（読み・見出し語・経典名・語義・収録文・解説・参考・『真宗聖典（東）』『浄土真宗聖典（西）』ページ番号）
  - ヘルプモーダル／リセット機能
  - PC・スマートフォン対応のレスポンシブデザイン

## ファイル構成

```text
shinshu-seiten-demo/
├── index.html          # メインHTML
├── style.css           # スタイルシート（墨色・金色・朱色の和風デザイン）
├── app.js              # 検索・索引・詳細表示ロジック
├── favicon.svg         # アプリアイコン
├── .nojekyll           # GitHub Pages 静的配信設定
├── README.md           # 本ドキュメント
└── data/
    └── amida-data.js   # 『仏説阿弥陀経』限定データ（99語）＋ かな正規化マップ
```

## GitHub Pages での公開手順

1. GitHub 上で新しいリポジトリ（例: `shinshu-seiten-demo`）を作成します。
2. このフォルダ内の全ファイルをリポジトリのルートにプッシュします。
   ```bash
   git init
   git add .
   git commit -m "Add Shinshu Seiten Seigo Databook Demo (Amida-kyo)"
   git branch -M main
   git remote add origin https://github.com/<あなたのユーザー名>/<リポジトリ名>.git
   git push -u origin main
   ```
3. GitHub リポジトリの **Settings** → **Pages** を開きます。
4. **Build and deployment** の Source を **Deploy from a branch** に設定し、Branch を `main` / `/ (root)` にして **Save** をクリックします。
5. 数十秒〜数分後に `https://<あなたのユーザー名>.github.io/<リポジトリ名>/` で公開されます。

## ローカルでの動作確認

ビルド不要のため、`index.html` をブラウザで直接開くか、ローカルの簡易 HTTP サーバーで確認できます。

```bash
npx serve .
```
