import { test, expect } from '@playwright/test';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { CsvUtils, readCsv } from '../../utils/csvUtils';

test.describe('CsvUtils', () => {
    let fixtureDirectory: string;

    test.beforeEach(async () => {
        fixtureDirectory = await mkdtemp(path.join(tmpdir(), 'csv-utils-'));
    });

    test.afterEach(async () => {
        await rm(fixtureDirectory, { recursive: true, force: true });
    });

    test('reads normal rows with typed header names', async () => {
        const filePath = path.join(fixtureDirectory, 'normal.csv');
        await writeFile(filePath, 'name,age,active\nAlice,30,true\nBob,25,false\n');

        const rows = await CsvUtils.read<{ name: string; age: string; active: string }>(filePath);

        expect(rows).toEqual([
            { name: 'Alice', age: '30', active: 'true' },
            { name: 'Bob', age: '25', active: 'false' },
        ]);
    });

    test('reads commas and quoted values in CSV fields', async () => {
        const filePath = path.join(fixtureDirectory, 'quoted.csv');
        await writeFile(filePath, 'name,description\n"Smith, Alice","Uses ""quotes"" and commas"\n');

        const rows = await readCsv(filePath);

        expect(rows).toEqual([
            { name: 'Smith, Alice', description: 'Uses "quotes" and commas' },
        ]);
    });

    test('returns an empty array for an empty file', async () => {
        const filePath = path.join(fixtureDirectory, 'empty.csv');
        await writeFile(filePath, '');

        await expect(CsvUtils.read(filePath)).resolves.toEqual([]);
    });

    test('reports a missing header name and malformed rows', async () => {
        const missingHeaderPath = path.join(fixtureDirectory, 'missing-header.csv');
        await writeFile(missingHeaderPath, 'name,\nAlice,30\n');

        await expect(CsvUtils.read(missingHeaderPath)).rejects.toThrow(
            'missing or empty column name',
        );

        const malformedRowPath = path.join(fixtureDirectory, 'malformed-row.csv');
        await writeFile(malformedRowPath, 'name,age\nAlice\n');

        await expect(CsvUtils.read(malformedRowPath)).rejects.toThrow(
            'expected 2 columns but found 1',
        );
    });

    test('reports an invalid file path clearly', async () => {
        const missingPath = path.join(fixtureDirectory, 'does-not-exist.csv');

        await expect(CsvUtils.read(missingPath)).rejects.toThrow(
            `CSV file not found: ${missingPath}`,
        );
    });
});
