# E2E Test Coverage Gaps

Identified by comparing application code (controllers, validators, models, templates) against the implemented E2E tests.

## Resolved

| # | Gap | Test location | Note |
|---|-----|---------------|------|
| 1 | **Pet birth date in future** | `pet-crud.spec.ts` | Submits `2099-01-01`, asserts `.has-error` |
| 2 | **Visit date — today or past** | `visit-crud.spec.ts` | Submits today and `2020-01-01`, asserts `.has-error` |
| 3 | **Non-existent owner ID** | `error-handling.spec.ts` | `/owners/99999` → 500 error page |
| 4 | **Non-existent pet ID in URL** | `error-handling.spec.ts` | `/owners/1/pets/99999/edit` → 500 error page |
| 6 | **i18n / locale switching** | `locale.spec.ts` | `?lang=es` tested across 4 pages |
| 7 | **Vet pagination** | `veterinarians.spec.ts` | Clicks page 2, verifies different vets |
| 8 | **Vets without specialties display "none"** | `veterinarians.spec.ts` | Asserts "none" text visible |

## HIGH priority — still open

| # | Gap | Location | Why it matters |
|---|-----|----------|----------------|
| 5 | **Owner ID mismatch on edit POST** | `OwnerController.processUpdateOwnerForm` | `@InitBinder` disallows `id` field binding from forms, so this guard is not triggerable via browser. Only reachable via direct HTTP request manipulation. **Not testable by E2E.** |

## MEDIUM priority

| # | Gap | Location | Why it matters |
|---|-----|----------|----------------|
| 9 | **Pagination interaction (owners)** | `ownersList.html` | Clicking page 2, Previous, Next, First, Last is never tested. |
| 10 | **Active nav highlighting** | `layout.html` | `nav-link active` CSS class on the current page's nav item never verified. |
| 11 | **Visit default date pre-fill** | `Visit()` constructor | `date = LocalDate.now().plusDays(1)` — no test reads the input value. |
| 12 | **Success/error message auto-hide** | `ownerDetails.html` inline JS | `#success-message` disappears after 3 seconds. Never verified. |
| 13 | **Field max lengths** | `@Size(max=30)` on firstName/lastName, DB `VARCHAR(30)` on pet name | Boundary tests for 31+ characters missing. |
| 14 | **Telephone pattern boundaries** | `@Pattern(regexp="\\d{10}")` | 9-digit and 11-digit inputs never tested. Only `"invalid-phone"` (non-numeric) is tested. |
| 15 | **Case-insensitive duplicate pet name** | `Owner.getPet(String, boolean)` | `equalsIgnoreCase` — "Rex" vs "rex" should fail; never tried. |
| 16 | **Edit pet keeping same name** | `PetController.processUpdateForm` | Duplicate check excludes current pet by ID, but only name-changed edits are tested. |
| 17 | **Pets listed alphabetically** | `@OrderBy("name")` on `Owner.pets` | Order on owner detail page never verified. |
| 18 | **Visits in date order** | `@OrderBy("date ASC")` on `Pet.visits` | Chronological order never verified. |
| 19 | **Error flash message on validation** | `ownerDetails.html` `.alert-danger` | Error flash text (e.g. "Failed to create owner") never asserted. |
| 20 | **`min` date attribute on visit input** | `inputField.html` `th:min="${minVisitDate}"` | HTML5 constraint set by VisitController, never verified. |
| 21 | **Vet pagination navigation** | `vetList.html` | Page 2, first/prev/next/last on vets list entirely untested. |
| 22 | **Create owner with invalid telephone (wrong length)** | `@Pattern(regexp="\\d{10}")` | Only non-numeric input tested; 9-digit and 11-digit are separate cases. |

## LOW priority

| # | Gap | Location |
|---|-----|----------|
| 23 | **Generic HTTP error codes** (400, 403, 405) | `error.html` `th:case="*"` |
| 24 | **Page `<title>` tag content** | `layout.html` |
| 25 | **Favicon returns 200** | `layout.html` |
| 26 | **Owner edit with no changes** | `OwnerController` |
| 27 | **Multiple pets / multiple visits display** | `ownerDetails.html` |
| 28 | **XSS in text fields** | All form templates |
| 29 | **XML variant of `/vets`** | `VetController` + `@XmlRootElement` |
| 30 | **Pet type display on detail page** | `ownerDetails.html` |
| 31 | **Date format (yyyy-MM-dd) on screen** | `ownerDetails.html` |
| 32 | **Validation feedback icons** (`.fa-ok` / `.fa-remove`) | `inputField.html` |
| 33 | **Cache behavior** | `@Cacheable("vets")` on `VetRepository` |

## Summary

| Severity | Resolved | Remaining |
|----------|----------|-----------|
| **HIGH** | 7 | 1 (not testable via E2E) |
| **MEDIUM** | 0 | 14 |
| **LOW** | 0 | 11 |
| **Total** | **7** | **25** |
