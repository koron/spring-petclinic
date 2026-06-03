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

> **テストを追加する前に `tests/petclinic.spec.ts` の先頭コメント（PITFALLS セクション）を必ず読むこと。**  
> コードスニペット付きで以下の注意点が記載されている。

**WebKit でのフォーム送信タイミング**  
フォーム送信後に URL を検証する場合、`waitForLoadState('domcontentloaded')` はすでにロード済みのページに対して即座に解決するため使えない。必ず `Promise.all` で click と URL 変化を同時に待つこと。この問題は `tests/petclinic.spec.ts` 内で複数回再発したため、テストファイル先頭に Bad/Good 例を記載した。

**`findOwners.html` のラベルは `for` 属性なし**  
`getByLabel()` は使えない。`page.locator('input[name="lastName"]')` を使うこと。

**`min` 属性付き日付 input への過去日付入力**  
`<input type="date" min="...">` に過去日付を `fill()` するとブラウザが空値として扱う。`evaluate()` で `min` 属性を削除してから値をセットすること。

**エラーメッセージの文言**  
`messages.properties` の定義に従う。Thymeleaf の `th:text="#{error}"` が実際のエラーテキストを上書きするため、エラー検証は `.has-error` クラスで行うこと。

---

## 未カバーのテスト観点（拡張候補）

優先度高・中はすべて実装済み。残るのは優先度低のみ。

### 優先度：低（補完的な確認・対応予定なし）

| テスト観点 | 確認内容 |
|-----------|----------|
| エラーページ（`/oups`）| 意図的エラーページが適切なメッセージを表示する |
| Vets 専門分野表示 | 獣医師一覧テーブルに specialty 列が表示される |
