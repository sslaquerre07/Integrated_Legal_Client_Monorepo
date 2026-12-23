export const mockRouter = {
  push: jest.fn(),
  replace: jest.fn(),
  back: jest.fn(),
  refresh: jest.fn(),
  prefetch: jest.fn(),
};

export const mockUseParams = jest.fn(
  () => ({}) as Record<string, string | string[]>,
);
export const mockUseSearchParams = jest.fn(() => new URLSearchParams());

export const navigationMock = {
  ...jest.requireActual("next/navigation"),
  useRouter: () => mockRouter,
  useParams: mockUseParams,
  usePathname: () => "/",
  useSearchParams: mockUseSearchParams,
};

export function resetNavigationMock() {
  Object.values(mockRouter).forEach((fn) => fn.mockReset());
  mockUseParams.mockReset();
  mockUseParams.mockReturnValue({});
  mockUseSearchParams.mockReset();
  mockUseSearchParams.mockReturnValue(new URLSearchParams());
}
