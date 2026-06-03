# E2E Test Plan — Spring PetClinic

**Base URL:** `http://localhost:8080`

## Setup

- Configure `baseURL: 'http://localhost:8080'` in `playwright.config.ts`
- Delete placeholder `example.spec.ts`; replace `seed.spec.ts` with real tests
- Create helper file `tests/helpers.ts` for shared utilities (e.g., creating test data)

## Test Scenarios

### 1. Navigation & Layout — `navigation.spec.ts`

- Nav bar links (Home, Find owners, Veterinarians, Error) are visible on every page
- Clicking each nav link navigates to the correct page
- Home page shows "Welcome" heading and pet image
- Footer displays Spring logo and copyright

### 2. Owner Management — Find — `owner-find.spec.ts`

- Find Owners page shows search form with "Last name" field and "Find Owner" / "Add Owner" buttons
- Empty search (no lastName) returns all owners, paginated 5 per page
- Partial last name match returns results (e.g., "a" matches "Davis", "Franklin")
- Exact last name match redirects to owner detail page (single result)
- Non-matching last name shows "has not been found" message with no results
- Pagination: first, previous, page numbers, next, last links all work
- Clicking an owner name in results navigates to owner detail

### 3. Owner Management — CRUD — `owner-crud.spec.ts`

- **Create**: Fill all fields (firstName, lastName, address, city, telephone), submit → redirected to owner detail page with success message
- **Create — validation**: Submit empty form → validation errors shown on firstName, lastName, address, city, telephone
- **Create — validation**: Submit with invalid telephone (non-numeric) → validation error
- **Edit**: From owner detail, click "Edit Owner" → form pre-populated with existing values → change fields → submit → detail page shows updated values with success flash message
- **Edit — validation**: Clear required field and submit → validation error

### 4. Pet Management — `pet-crud.spec.ts`

- **Create**: From owner detail, click "Add New Pet" → form shows owner name (read-only), pet name, birth date, type dropdown. Fill valid data → submit → redirected to owner detail with new pet visible and success message
- **Create — validation**: Empty name → error; empty date → error; no type selected → error
- **Create — duplicate name**: Add pet with same name as existing pet for same owner → validation error
- **Create — future birth date**: Birth date in the future → validation error
- **Edit**: Click "Edit Pet" → form pre-populated → change values → submit → updates reflected
- Pet type dropdown contains expected options (cat, dog, bird, etc.)

### 5. Visit Management — `visit-crud.spec.ts`

- **Create**: From owner detail, click "Add Visit" on a pet → redirected to visit form showing pet info. Fill date (tomorrow or later) and description → submit → redirected to owner detail with visit shown and success message
- **Create — validation**: Empty date → error; empty description → error
- **Create — date in past**: Date before today → validation error (min is tomorrow)
- Previous visits are listed below the add-visit form

### 6. Veterinarians — `veterinarians.spec.ts`

- Veterinarians page lists all vets with their specialties
- Pagination works (5 per page, if more than 5 vets exist)
- JSON API at `/vets` returns valid JSON with vet data (test with `APIRequestContext`)

### 7. Error Handling — `error-handling.spec.ts`

- Navigating to `/oups` shows the error page
- Error page displays user-friendly message and the exception details
- Navigating to non-existent URL (e.g., `/nonexistent`) shows 404 error page

### 8. Workflows — `workflows.spec.ts`

- Full happy path: Create owner → Add pet → Add visit → Edit owner → Edit pet → Verify all details on owner detail page
- Verify data persists across page reloads

## Test Data Approach

- Use the app's own UI to create seed data within tests (no direct DB manipulation)
- Use unique suffixes (e.g., `test-owner-{timestamp}`) to avoid collisions
- Consider a `beforeEach` hook that cleans up or uses unique data per test

## Files to Create

```
tests/
  navigation.spec.ts
  owner-find.spec.ts
  owner-crud.spec.ts
  pet-crud.spec.ts
  visit-crud.spec.ts
  veterinarians.spec.ts
  error-handling.spec.ts
  workflows.spec.ts
  helpers.ts
```
