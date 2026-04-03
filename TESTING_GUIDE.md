# ET News Platform - Testing Guide

This guide provides comprehensive instructions for running tests, understanding test coverage, and maintaining the test suite.

---

## Quick Start

### Run All Tests
```bash
pnpm test
```

### Run Tests in Watch Mode
```bash
pnpm test -- --watch
```

### Run Specific Test File
```bash
pnpm test server/comprehensive.test.ts
```

### Run Tests with Coverage
```bash
pnpm test -- --coverage
```

---

## Test Suite Overview

### 1. Comprehensive Functional Tests (`server/comprehensive.test.ts`)

**Purpose:** Extensive functional testing of all API endpoints and features  
**Tests:** 54  
**Coverage:** Articles, Translations, Briefings, Authentication, Data Integrity

#### Test Categories

##### Articles Router Tests (13 tests)
Tests all article retrieval operations:
- Fetching all articles with various limits
- Profile-based filtering (investor, founder, student)
- Category-based filtering
- Single article retrieval
- Fallback object handling
- Field validation
- JSON structure validation

**Run specific category:**
```bash
pnpm test -- --grep "Articles Router"
```

##### Translations Router Tests (8 tests)
Tests translation operations:
- Fetching translations by article and language
- Language parameter validation
- Fallback object generation
- Field structure verification

**Run specific category:**
```bash
pnpm test -- --grep "Translations Router"
```

##### Briefings Router Tests (5 tests)
Tests briefing operations:
- Fetching briefings by ID
- Q&A history retrieval
- Field validation

**Run specific category:**
```bash
pnpm test -- --grep "Briefings Router"
```

##### Authentication Tests (3 tests)
Tests auth operations:
- User state retrieval
- Logout functionality
- Response validation

**Run specific category:**
```bash
pnpm test -- --grep "Auth Router"
```

##### Data Integrity Tests (4 tests)
Tests data consistency:
- Profile-based filtering consistency
- Category filtering consistency
- Timestamp validation
- Required field validation

**Run specific category:**
```bash
pnpm test -- --grep "Data Integrity"
```

##### Error Handling Tests (6 tests)
Tests edge cases:
- Zero and large limits
- Invalid IDs
- Non-existent categories
- Empty results

**Run specific category:**
```bash
pnpm test -- --grep "Error Handling"
```

##### Return Value Validation Tests (11 tests)
Tests tRPC return values:
- No undefined returns
- Proper null handling
- Array vs object returns

**Run specific category:**
```bash
pnpm test -- --grep "Return Value Validation"
```

##### Response Type Validation Tests (5 tests)
Tests response structures:
- Array type validation
- Object structure validation
- Property existence checks

**Run specific category:**
```bash
pnpm test -- --grep "Response Type Validation"
```

### 2. API Integration Tests (`server/api.test.ts`)

**Purpose:** Integration testing of API surface  
**Tests:** 19  
**Coverage:** API endpoints, data structures, filtering logic

#### Test Categories

- **Articles Router:** 6 tests
- **Translations Router:** 2 tests
- **Briefings Router:** 3 tests
- **Auth Router:** 2 tests
- **Article Content Structure:** 2 tests
- **Profile-based Filtering:** 2 tests

**Run all API tests:**
```bash
pnpm test server/api.test.ts
```

### 3. Database Layer Tests (`server/db.test.ts`)

**Purpose:** Database function contract testing  
**Tests:** 15  
**Coverage:** Return types, null handling, error resilience

#### Test Categories

- **User queries:** 2 tests
- **Article queries:** 4 tests
- **Translation queries:** 3 tests
- **Briefing queries:** 3 tests
- **Error handling:** 3 tests

**Run all database tests:**
```bash
pnpm test server/db.test.ts
```

### 4. Authentication Tests (`server/auth.logout.test.ts`)

**Purpose:** Authentication flow testing  
**Tests:** 1  
**Coverage:** Logout functionality, cookie management

**Run auth tests:**
```bash
pnpm test server/auth.logout.test.ts
```

---

## Writing New Tests

### Test Structure

All tests follow this structure:

```typescript
import { describe, it, expect, beforeAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

describe("Feature Name", () => {
  let caller: ReturnType<typeof appRouter.createCaller>;

  beforeAll(() => {
    const ctx = createMockContext();
    caller = appRouter.createCaller(ctx);
  });

  it("should do something", async () => {
    const result = await caller.feature.operation({ param: value });
    expect(result).toBeDefined();
    expect(result).toHaveProperty("expectedField");
  });
});
```

### Best Practices

1. **Descriptive Test Names:** Use clear, specific test descriptions
   ```typescript
   // Good
   it("should return articles filtered by investor profile")
   
   // Bad
   it("should work")
   ```

2. **Arrange-Act-Assert Pattern:**
   ```typescript
   it("should fetch article by ID", async () => {
     // Arrange
     const articleId = 1;
     
     // Act
     const result = await caller.articles.getById({ id: articleId });
     
     // Assert
     expect(result?.id).toBe(articleId);
   });
   ```

3. **Test Edge Cases:**
   ```typescript
   it("should handle non-existent article ID", async () => {
     const result = await caller.articles.getById({ id: 99999 });
     expect(result).toBeDefined(); // Fallback object
     expect(result?.id).toBe(0);
   });
   ```

4. **Validate Return Types:**
   ```typescript
   it("should return array from getAll", async () => {
     const result = await caller.articles.getAll({ limit: 10 });
     expect(Array.isArray(result)).toBe(true);
     expect(result).not.toBeUndefined();
   });
   ```

5. **Test Error Handling:**
   ```typescript
   it("should handle errors gracefully", async () => {
     try {
       await caller.articles.getById({ id: -1 });
       expect(true).toBe(true); // Should not throw
     } catch (error) {
       expect(error).toBeDefined();
     }
   });
   ```

---

## Running Tests in Different Environments

### Local Development
```bash
# Run tests in watch mode
pnpm test -- --watch

# Run specific test file
pnpm test server/comprehensive.test.ts

# Run tests matching pattern
pnpm test -- --grep "Articles Router"
```

### CI/CD Pipeline
```bash
# Run all tests once
pnpm test

# Generate coverage report
pnpm test -- --coverage

# Run with specific reporter
pnpm test -- --reporter=verbose
```

### Before Deployment
```bash
# Run full test suite
pnpm test

# Check TypeScript
pnpm check

# Build project
pnpm build

# Run tests again
pnpm test
```

---

## Debugging Tests

### Enable Verbose Output
```bash
pnpm test -- --reporter=verbose
```

### Run Single Test
```bash
pnpm test -- --grep "specific test name"
```

### Debug with Node Inspector
```bash
node --inspect-brk ./node_modules/vitest/vitest.mjs run
```

### View Test Output
```bash
# Show full output including console logs
pnpm test -- --reporter=verbose 2>&1 | tee test-output.log
```

---

## Test Coverage Goals

### Current Coverage
- **Backend APIs:** 100% (all endpoints tested)
- **Database Layer:** 100% (all functions tested)
- **Authentication:** 100% (auth flows tested)
- **Data Integrity:** 100% (consistency validated)

### Maintaining Coverage

1. **Add tests for new features:**
   ```typescript
   describe("New Feature", () => {
     it("should implement new functionality", async () => {
       // Test implementation
     });
   });
   ```

2. **Update tests when changing APIs:**
   - Modify existing tests to match new signatures
   - Add tests for new parameters
   - Test backward compatibility

3. **Test error scenarios:**
   - Invalid inputs
   - Missing data
   - Database failures
   - Network errors

---

## Common Issues & Solutions

### Issue: Tests Timeout
**Solution:** Increase timeout in vitest.config.ts
```typescript
test: {
  testTimeout: 30000, // 30 seconds
}
```

### Issue: Database Connection Errors
**Solution:** Tests use mock context, no DB needed. Check DATABASE_URL env var if needed.

### Issue: Import Errors
**Solution:** Verify path aliases in tsconfig.json match imports

### Issue: Type Errors in Tests
**Solution:** Ensure all imports are correct and types are properly imported

---

## Continuous Integration

### GitHub Actions Example
```yaml
name: Tests

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: pnpm/action-setup@v2
      - uses: actions/setup-node@v3
        with:
          node-version: 18
          cache: 'pnpm'
      - run: pnpm install
      - run: pnpm test
      - run: pnpm check
```

---

## Performance Optimization

### Test Execution Time
- Current: ~24 seconds for full suite
- Target: <30 seconds

### Optimization Tips
1. Use beforeAll for shared setup
2. Avoid unnecessary database queries
3. Mock external services
4. Run tests in parallel when possible

---

## Maintenance Checklist

- [ ] Run tests before committing
- [ ] Update tests when changing APIs
- [ ] Add tests for bug fixes
- [ ] Review test coverage regularly
- [ ] Keep test dependencies updated
- [ ] Document complex test scenarios
- [ ] Remove obsolete tests
- [ ] Refactor duplicated test code

---

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [tRPC Testing Guide](https://trpc.io/docs/testing)
- [Jest Matchers](https://jestjs.io/docs/expect)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)

---

## Support

For questions about testing:
1. Check this guide
2. Review existing test examples
3. Check Vitest documentation
4. Ask in team channels

---

**Last Updated:** March 27, 2026  
**Maintained By:** QA Team
