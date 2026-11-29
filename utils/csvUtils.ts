import { readFile } from 'node:fs/promises';
import { parse } from 'csv-parse/sync';

export type CsvRow = Record<string, string>;

export interface CsvReadOptions {
    hasHeader?: boolean;
    encoding?: BufferEncoding;
}

export class CsvUtils {
    static async read<T extends CsvRow = CsvRow>(
        filePath: string,
        options: CsvReadOptions = {},
    ): Promise<T[]> {
        if (!filePath.trim()) {
            throw new Error('CSV file path must not be empty.');
        }

        const { hasHeader = true, encoding = 'utf8' } = options;
        let contents: string;

        try {
            contents = await readFile(filePath, encoding);
        } catch (error) {
            const code = (error as NodeJS.ErrnoException).code;
            if (code === 'ENOENT') {
                throw new Error(`CSV file not found: ${filePath}`);
            }

            const message = error instanceof Error ? error.message : String(error);
            throw new Error(`Unable to read CSV file "${filePath}": ${message}`);
        }

        if (!contents.trim()) {
            return [];
        }

        try {
            const records = parse(contents, {
                bom: true,
                columns: false,
                relax_quotes: false,
                relax_column_count: false,
                skip_empty_lines: true,
                trim: false,
            }) as string[][];

            if (records.length === 0) {
                return [];
            }

            if (!hasHeader) {
                const width = Math.max(...records.map((record) => record.length));
                const columns = Array.from(
                    { length: width },
                    (_, index) => `column${index + 1}`,
                );

                return this.mapRecords<T>(records, columns);
            }

            const headers = records[0];
            if (headers.length === 0 || headers.some((header) => !header.trim())) {
                throw new Error('CSV header row contains a missing or empty column name.');
            }

            const normalizedHeaders = headers.map((header) => header.trim());
            const duplicateHeaders = normalizedHeaders.filter(
                (header, index) => normalizedHeaders.indexOf(header) !== index,
            );
            if (duplicateHeaders.length > 0) {
                throw new Error(
                    `CSV header row contains duplicate column name: ${duplicateHeaders[0]}`,
                );
            }

            return this.mapRecords<T>(records.slice(1), normalizedHeaders);
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            const recordLengthMatch = message.match(
                /Invalid Record Length:\s*expect\s*(\d+),\s*got\s*(\d+)\s*on line\s*(\d+)/i,
            );
            if (recordLengthMatch) {
                const [, expected, actual, line] = recordLengthMatch;
                throw new Error(
                    `Malformed CSV row ${line}: expected ${expected} columns but found ${actual}.`,
                );
            }

            throw new Error(`Malformed CSV file "${filePath}": ${message}`);
        }
    }

    private static mapRecords<T extends CsvRow>(
        records: string[][],
        headers: string[],
    ): T[] {
        return records.map((record, index) => {
            if (record.length !== headers.length) {
                throw new Error(
                    `Malformed CSV row ${index + (headers.length === record.length ? 1 : 2)}: expected ${headers.length} columns but found ${record.length}.`,
                );
            }

            const row = Object.create(null) as T;
            headers.forEach((header, columnIndex) => {
                row[header as keyof T] = record[columnIndex] as T[keyof T];
            });
            return row;
        });
    }
}

export async function readCsv<T extends CsvRow = CsvRow>(
    filePath: string,
    options: CsvReadOptions = {},
): Promise<T[]> {
    return CsvUtils.read<T>(filePath, options);
}
