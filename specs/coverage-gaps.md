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
| 9 | **Pagination interaction (owners)** | `owner-find.spec.ts` | Page 2, prev/next, first/last all tested |
| 10 | **Active nav highlighting** | `navigation.spec.ts` | Home, find owners, vets active class verified |
| 11 | **Visit default date pre-fill** | `visit-crud.spec.ts` | Input value and `min` attribute read and asserted |
| 12 | **Success/error message auto-hide** | `owner-crud.spec.ts` | Waits 3.5s, asserts hidden |
| 13 | **Field max lengths** | `owner-crud.spec.ts` | 31-char firstName submitted, asserts `.has-error` |
| 14 | **Telephone pattern boundaries** | `owner-crud.spec.ts` | 9-digit and 11-digit inputs, asserts `.has-error` |
| 15 | **Case-insensitive duplicate pet name** | `pet-crud.spec.ts` | Adds `Max{suffix}`, then tries `max{suffix}`, asserts `.has-error` |
| 16 | **Edit pet keeping same name** | `pet-crud.spec.ts` | Keeps name unchanged, changes birth date, asserts success |
| 17 | **Pets listed alphabetically** | `pet-crud.spec.ts` | Adds Apple/Mango/Zebra, verifies order on detail |
| 18 | **Visits in date order** | `workflows.spec.ts` | Adds two visits, verifies chronological display |
| 20 | **`min` date attribute on visit input** | `visit-crud.spec.ts` | `getAttribute('min')` read and compared to tomorrow |
| 21 | **Vet pagination navigation** | `veterinarians.spec.ts` | next/prev navigation tested |
| 22 | **Create owner with invalid telephone (wrong length)** | `owner-crud.spec.ts` | 9-digit and 11-digit (same test as #14) |

## HIGH priority — still open

| # | Gap | Location | Why it matters |
|---|-----|----------|----------------|
| 5 | **Owner ID mismatch on edit POST** | `OwnerController.processUpdateOwnerForm` | `@InitBinder` disallows `id` field binding from forms, so this guard is not triggerable via browser. Only reachable via direct HTTP request manipulation. **Not testable by E2E.** |

## MEDIUM priority — still open

| # | Gap | Location | Why it matters |
|---|-----|----------|----------------|
| 19 | **Error flash message on validation** | `ownerDetails.html` `.alert-danger` | Error flash text (e.g. "Failed to create owner") never asserted. |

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
| **MEDIUM** | 13 | 1 |
| **LOW** | 0 | 11 |
| **Total** | **20** | **12** |
