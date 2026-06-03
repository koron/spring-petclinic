# spring-petclinic — AGENTS.md

## Quick start

```bash
./mvnw spring-boot:run          # dev server on :8080 with H2
./mvnw verify                    # build + all Java tests + format/checkstyle
npx playwright test              # E2E tests (start app first)
```

## Build

- **Maven is primary** (`./mvnw`), Gradle (`./gradlew`) is alternative.
- Java 17 required (Maven) / Java 21 toolchain (Gradle).
- CSS compiled from SCSS requires the `css` Maven profile: `./mvnw package -P css`.
- `*.css` is gitignored. Only `petclinic.css` is tracked. CSS generation must be explicit.
- Checkstyle only validates no plain-HTTP URLs in source (not a general linter).

## Formatting

- Spring Java Format enforced in the `validate` phase (`./mvnw validate` catches issues before compile).
- Gradle: `./gradlew formatMain formatTest` to auto-fix.
- Formatting failure = build failure. Run `./mvnw validate` early to avoid surprises.

## Tests

### Java tests

```bash
./mvnw test                      # unit + integration tests (H2)
```

- `PetClinicIntegrationTests` — default H2 (in-memory, auto-rollback).
- `MySqlIntegrationTests` — requires Testcontainers (Docker).
- `PostgresIntegrationTests` — requires Docker Compose (`docker compose up`).
- `ClinicServiceTests` — `@DataJpaTest` with `@AutoConfigureTestDatabase(replace = Replace.NONE)` (respects active Spring profile).

### Playwright E2E (this project)

```bash
npx playwright test              # runs tests/ in parallel (Chromium, Firefox, WebKit)
npx playwright test --ui         # UI mode
npx playwright test --project=chromium --workers=1  # single-browser, serial
```

- Tests are in `tests/`. Currently only placeholder specs exist.
- **No `webServer` is configured** — start the app manually (`./mvnw spring-boot:run`) before running E2E tests.
- CI retries 2×, uses 1 worker, forbids `test.only`.
- Trace on first retry.
- Use OpenCode subagents for Playwright work: `playwright-test-planner`, `playwright-test-generator`, `playwright-test-healer` (configured in `opencode.json`).

## Architecture

- **Single-module** Spring Boot 4.0.3 app (Spring MVC + Data JPA + Thymeleaf).
- Entrypoint: `src/main/java/org/springframework/samples/petclinic/PetClinicApplication.java`.
- Domain packages: `owner/`, `vet/`, `system/`, `model/`. Each domain has controller + repository + model.
- Database: schema + seed data in `src/main/resources/db/{h2,mysql,postgres}/`. DDL auto is `none` — SQL scripts run on startup.
- Caching: JCache (Caffeine) configured in `system/CacheConfiguration.java`.
- i18n: 9 locale files in `src/main/resources/messages/`.

## DB profiles

```bash
./mvnw spring-boot:run -Dspring-boot.run.profiles=mysql     # requires MySQL on :3306
./mvnw spring-boot:run -Dspring-boot.run.profiles=postgres   # requires Postgres on :5432
```

- `docker-compose.yml` provides MySQL + PostgreSQL services for local dev.

## Important conventions

- **DCO**: every commit needs `Signed-off-by:` trailer.
- **EditorConfig**: LF line endings (`.cmd`/`.bat` are CRLF). Java/XML: tabs. HTML/SQL/LESS: 2 spaces.
- Java format style is standard Spring (spring-javaformat-plugin). Use `spring-javaformat:apply` or IDE plugin.
