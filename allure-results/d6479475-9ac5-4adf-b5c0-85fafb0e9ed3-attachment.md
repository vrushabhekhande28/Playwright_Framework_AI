# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: utils\csvUtils.spec.ts >> CsvUtils >> reports a missing header name and malformed rows
- Location: tests\utils\csvUtils.spec.ts:48:5

# Error details

```
Error: expect(received).rejects.toThrow(expected)

Expected substring: "expected 2 columns but found 1"
Received message:   "Malformed CSV file \"C:\\Users\\Shree\\AppData\\Local\\Temp\\csv-utils-2yB5up\\malformed-row.csv\": Invalid Record Length: expect 2, got 1 on line 2"

      79 |         } catch (error) {
      80 |             const message = error instanceof Error ? error.message : String(error);
    > 81 |             throw new Error(`Malformed CSV file "${filePath}": ${message}`);
         |                   ^
      82 |         }
      83 |     }
      84 |

      at CsvUtils.read (utils/csvUtils.ts:81:19)
      at tests/utils/csvUtils.spec.ts:59:9
      at node_modules/playwright/lib/worker/workerProcessEntry.js:1646:9
      at node_modules/playwright/lib/worker/workerProcessEntry.js:1135:11
      at TimeoutManager.withRunnable (node_modules/playwright/lib/worker/workerProcessEntry.js:403:14)
      at TestInfoImpl._runWithTimeout (node_modules/playwright/lib/worker/workerProcessEntry.js:1133:7)
      at node_modules/playwright/lib/worker/workerProcessEntry.js:1644:7
      at WorkerMain._runTest (node_modules/playwright/lib/worker/workerProcessEntry.js:1617:5)
      at WorkerMain.runTestGroup (node_modules/playwright/lib/worker/workerProcessEntry.js:1519:9)
      at process.<anonymous> (node_modules/playwright/lib/common/index.js:2033:25)
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | import { mkdtemp, rm, writeFile } from 'node:fs/promises';
  3  | import { tmpdir } from 'node:os';
  4  | import path from 'node:path';
  5  | import { CsvUtils, readCsv } from '../../utils/csvUtils';
  6  | 
  7  | test.describe('CsvUtils', () => {
  8  |     let fixtureDirectory: string;
  9  | 
  10 |     test.beforeEach(async () => {
  11 |         fixtureDirectory = await mkdtemp(path.join(tmpdir(), 'csv-utils-'));
  12 |     });
  13 | 
  14 |     test.afterEach(async () => {
  15 |         await rm(fixtureDirectory, { recursive: true, force: true });
  16 |     });
  17 | 
  18 |     test('reads normal rows with typed header names', async () => {
  19 |         const filePath = path.join(fixtureDirectory, 'normal.csv');
  20 |         await writeFile(filePath, 'name,age,active\nAlice,30,true\nBob,25,false\n');
  21 | 
  22 |         const rows = await CsvUtils.read<{ name: string; age: string; active: string }>(filePath);
  23 | 
  24 |         expect(rows).toEqual([
  25 |             { name: 'Alice', age: '30', active: 'true' },
  26 |             { name: 'Bob', age: '25', active: 'false' },
  27 |         ]);
  28 |     });
  29 | 
  30 |     test('reads commas and quoted values in CSV fields', async () => {
  31 |         const filePath = path.join(fixtureDirectory, 'quoted.csv');
  32 |         await writeFile(filePath, 'name,description\n"Smith, Alice","Uses ""quotes"" and commas"\n');
  33 | 
  34 |         const rows = await readCsv(filePath);
  35 | 
  36 |         expect(rows).toEqual([
  37 |             { name: 'Smith, Alice', description: 'Uses "quotes" and commas' },
  38 |         ]);
  39 |     });
  40 | 
  41 |     test('returns an empty array for an empty file', async () => {
  42 |         const filePath = path.join(fixtureDirectory, 'empty.csv');
  43 |         await writeFile(filePath, '');
  44 | 
  45 |         await expect(CsvUtils.read(filePath)).resolves.toEqual([]);
  46 |     });
  47 | 
  48 |     test('reports a missing header name and malformed rows', async () => {
  49 |         const missingHeaderPath = path.join(fixtureDirectory, 'missing-header.csv');
  50 |         await writeFile(missingHeaderPath, 'name,\nAlice,30\n');
  51 | 
  52 |         await expect(CsvUtils.read(missingHeaderPath)).rejects.toThrow(
  53 |             'missing or empty column name',
  54 |         );
  55 | 
  56 |         const malformedRowPath = path.join(fixtureDirectory, 'malformed-row.csv');
  57 |         await writeFile(malformedRowPath, 'name,age\nAlice\n');
  58 | 
> 59 |         await expect(CsvUtils.read(malformedRowPath)).rejects.toThrow(
     |                                                               ^ Error: expect(received).rejects.toThrow(expected)
  60 |             'expected 2 columns but found 1',
  61 |         );
  62 |     });
  63 | 
  64 |     test('reports an invalid file path clearly', async () => {
  65 |         const missingPath = path.join(fixtureDirectory, 'does-not-exist.csv');
  66 | 
  67 |         await expect(CsvUtils.read(missingPath)).rejects.toThrow(
  68 |             `CSV file not found: ${missingPath}`,
  69 |         );
  70 |     });
  71 | });
  72 | 
```