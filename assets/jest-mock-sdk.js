/**
 * Mock SDK per test Jest di componenti Tableau Next LWC.
 * Usage: import { createMockSdk } from '../jest-mock-sdk';
 *        const sdk = createMockSdk({ fetchDataUsingQueryAndSource: jest.fn().mockResolvedValue([...]) });
 */

export const createMockSdk = (overrides = {}) => ({
  fetchDataUsingQueryAndSource: jest.fn().mockResolvedValue([
    ['Customer', 500000],
    ['Partner', 350000]
  ]),
  registerFieldsForQuery: jest.fn(),
  registerQuery: jest.fn(),
  fetchData: jest.fn(),
  getDataSource: jest.fn().mockResolvedValue({}),
  on: jest.fn().mockReturnValue(() => {}),  // returns unsubscribe fn
  actions: {
    notifyLifecycleChange: jest.fn(),
    applyFilter: jest.fn(),
    applyParameter: jest.fn()
  },
  getContext: jest.fn().mockResolvedValue({
    currentPage: 'cb5347a1-2a13-4952-901c-bc78fbdada76',
    dashboardState: { filters: [], parameters: [] }
  }),
  ...overrides
});
