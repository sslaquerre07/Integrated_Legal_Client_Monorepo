# Testing in the web app

- `fixtures/`: typed test data (`node-test-data.ts`, `project-test-data.ts`)
- `mocks/`: shared fake modules (`next-navigation.ts`: `mockRouter`, `mockUseParams`, `mockUseSearchParams`)
- `utils/`: test helpers (`renderWithProviders`, `renderFormDialog`)

## Global setup (`jest.config.js` & `jest.setup.ts`)

- `@testing-library/jest-dom` is loaded; `clearMocks` and `restoreMocks` are enabled.
- `fetch` rejects by default — supply any data a test needs.
- `next/navigation` is mocked and reset before each test.

## Conventions

- Test user-visible behaviour and API payloads; prioritise failures/edge cases and keep test counts low.
- Read app copy from `messages` (using the key the component actually renders); inline test-invented input.
- Reuse fixtures (`projectMockData`, `node-test-data`) before adding near-copies, and keep `tree`/`entities` in sync.
- Use `renderWithProviders` only when Redux is needed, and `renderFormDialog` for `WrappedDialog` forms.
- Don't mock `react-redux` or selectors — use a real store from `makeStore()` and seed RTK Query cache via `upsertQueryData`.
- Mock RTK Query hooks per test file; only spread `jest.requireActual(...)` when the test also needs the real slice.
- Keep runs clean (no `act(...)` or console warnings) and verify new tests fail when the behaviour is broken.

## Sharing helpers & mocks

- Extract to `src/test/` only when multiple files repeat the same setup/behaviour (mocking the same module isn't enough).
- Keep `jest.setup.ts` minimal — no rendering, store state, or auth there. Give stateful shared mocks a reset helper for `beforeEach`.
