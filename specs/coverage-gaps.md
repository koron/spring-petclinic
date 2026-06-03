# E2E Test Coverage Gaps

Identified by comparing application code (controllers, validators, models, templates) against the implemented E2E tests.

## HIGH priority

| # | Gap | Location | Why it matters |
|---|-----|----------|----------------|
| 1 | **Pet birth date in future** | `PetController` + `PetValidator` | Submitting e.g. `2099-01-01` should produce a validation error on `birthDate`. Only valid dates are tested. |
| 2 | **Visit date — today or past** | `VisitController` | `!visit.getDate().isAfter(LocalDate.now())` rejects today and past dates, but only empty-description validation is tested. |
| 3 | **Non-existent owner ID** | `OwnerController` | `/owners/99999` triggers `IllegalArgumentException` → error page. Never tested. |
| 4 | **Non-existent pet ID in URL** | `PetController` | `/owners/{id}/pets/99999/edit` — `owner.getPet(petId)` returns null, leading to NPE. |
| 5 | **Owner ID mismatch on edit POST** | `OwnerController.processUpdateOwnerForm` | `if (!Objects.equals(owner.getId(), ownerId))` guard rejects tampered form data. |
| 6 | **i18n / locale switching** | `LocaleChangeInterceptor` + 9 locale files | `?lang=es` changes headings, labels, and validation messages to Spanish. Zero coverage. |
| 7 | **Vet pagination** | `VetController` + `vetList.html` | 6 vets at 5/page = 2 pages exist. No test visits page 2 or uses pagination controls. |
| 8 | **Vets without specialties display "none"** | `vetList.html` | James Carter and Sharon Jenkins have `nrOfSpecialties == 0` and should show "none". |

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

| Severity | Count | Key examples |
|----------|-------|-------------|
| **HIGH** | 8 | Future birth date, past visit date, non-existent IDs, i18n, vet pagination |
| **MEDIUM** | 14 | Pagination interaction, active nav, date pre-fill, max lengths, ordering |
| **LOW** | 11 | Error codes, XSS, XML endpoint, favicon, cache |
| **Total** | **33** | |
