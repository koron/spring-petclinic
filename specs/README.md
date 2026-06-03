# テスト計画 — Spring PetClinic E2E

## 概要

Playwright を使った E2E テスト。対象ブラウザは Chromium / Firefox / WebKit の 3 種類。

- テストファイル: `tests/petclinic.spec.ts`
- 設定ファイル: `playwright.config.ts`
- ベース URL: `http://localhost:8080`（環境変数 `BASE_URL` で上書き可能）

### 実行方法

```sh
# 全ブラウザで実行
npx playwright test tests/petclinic.spec.ts

# ブラウザを絞って実行
npx playwright test tests/petclinic.spec.ts --project=chromium

# HTML レポートを確認
npx playwright show-report
```

---

## テストケース一覧

### ホームページ（2件）

| # | テスト名 | 確認内容 |
|---|----------|----------|
| 1 | タイトルと Welcome メッセージが表示される | ページタイトルに "PetClinic" を含む、`<h2>Welcome</h2>` が表示される |
| 2 | ナビゲーションバーに主要メニューが存在する | "Find Owners" と "Veterinarians" リンクが表示される |

### Owner 検索（3件）

| # | テスト名 | 確認内容 |
|---|----------|----------|
| 3 | 全 Owner を一覧表示できる | 姓を空にして検索 → `/owners?...`（一覧）または `/owners/{id}`（1件）へ遷移する |
| 4 | 存在しない姓で検索するとエラーメッセージが出る | "has not been found" が表示される |
| 5 | 姓の前方一致で絞り込める | 事前登録した Owner を姓で検索し、一覧または詳細ページへ遷移する |

### Owner 作成（3件）

| # | テスト名 | 確認内容 |
|---|----------|----------|
| 6 | 正常なデータで新規 Owner を作成できる | 詳細ページへリダイレクトされ、入力した全フィールドが表示される |
| 7 | 必須フィールドが空だとバリデーションエラーになる | フォームページに留まり、エラー要素（`.has-error`）が表示される |
| 8 | 電話番号に数字以外を入力するとバリデーションエラーになる | フォームページに留まる（10桁数字のみ許可） |

### Owner 編集（1件）

| # | テスト名 | 確認内容 |
|---|----------|----------|
| 9 | Owner の情報を更新できる | 編集フォームから City を変更し、詳細ページで更新が反映されている |

### Veterinarians 一覧（2件）

| # | テスト名 | 確認内容 |
|---|----------|----------|
| 10 | 獣医師一覧ページが表示される | "Veterinarians" 見出しとテーブルが表示される |
| 11 | JSON 形式でも獣医師データを取得できる | `GET /vets` が 200 を返し、`vetList` 配列を含む JSON を返す |

---

## 実装上の注意点

**`findOwners.html` のラベルは `for` 属性なし**  
`<label>` と `<input>` が HTML 的に紐付いていないため、`getByLabel()` は使えない。  
代わりに `page.locator('input[name="lastName"]')` を使用している。

**WebKit でのフォーム送信タイミング**  
WebKit では `click()` 後のナビゲーション開始が他のブラウザより遅いため、`waitForLoadState('domcontentloaded')` では解決できないケースがある。`Promise.all([page.waitForURL(...), click()])` で click と同時に遷移を待つ方式を採用している。

**エラーメッセージの文言**  
`messages.properties` の定義に従う。姓が見つからない場合は "has not been found"（`notFound` キー）。

---

## カバレッジの範囲外（今後の拡張候補）

- Pet の追加・編集・削除
- Visit（診察記録）の登録
- ページネーション（Owner 一覧の複数ページ）
- エラーページ（`/oups`）
- モバイルビューポートでの表示確認
