import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const draftPath = resolve(process.argv[2] || `${repoRoot}/scratch/cnc_import_review_20261119/draft_tt_tool_instances.sql`);
const sql = readFileSync(draftPath, 'utf8');

function splitStatements(source) {
  const statements = [];
  let current = '';
  let quote = null;
  let i = 0;

  while (i < source.length) {
    const ch = source[i];
    const next = source[i + 1];

    if (quote !== null) {
      current += ch;
      if (ch === '\\' && i + 1 < source.length) {
        current += source[++i];
      } else if (ch === quote) {
        if (source[i + 1] === quote) current += source[++i];
        else quote = null;
      }
      i++;
      continue;
    }

    if (ch === "'" || ch === '"') {
      quote = ch;
      current += ch;
      i++;
      continue;
    }

    if (ch === '#' || (ch === '-' && next === '-' && (i + 2 >= source.length || /\s/.test(source[i + 2])))) {
      while (i < source.length && source[i] !== '\n') i++;
      current += '\n';
      continue;
    }

    if (ch === '/' && next === '*') {
      i += 2;
      while (i < source.length && !(source[i] === '*' && source[i + 1] === '/')) i++;
      i += 2;
      current += ' ';
      continue;
    }

    if (ch === ';') {
      if (current.trim()) statements.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
    i++;
  }

  if (current.trim()) statements.push(current.trim());
  assert.equal(quote, null, 'SQL strings close cleanly');
  return statements;
}

function parseTuple(statement, start) {
  const values = [];
  let i = start;
  const skipSpace = () => { while (/\s/.test(statement[i] || '')) i++; };

  while (i < statement.length) {
    skipSpace();
    const quote = statement[i];

    if (quote === "'" || quote === '"') {
      i++;
      let value = '';
      let closed = false;
      while (i < statement.length) {
        const ch = statement[i++];
        if (ch === '\\' && i < statement.length) {
          const escaped = statement[i++];
          const escapes = { '0': '\0', b: '\b', n: '\n', r: '\r', t: '\t', Z: '\x1a' };
          value += Object.prototype.hasOwnProperty.call(escapes, escaped) ? escapes[escaped] : escaped;
        } else if (ch === quote) {
          if (statement[i] === quote) {
            value += quote;
            i++;
          } else {
            closed = true;
            break;
          }
        } else {
          value += ch;
        }
      }
      assert.ok(closed, 'SQL string literal closes');
      values.push(value);
    } else {
      const remaining = statement.slice(i);
      const literal = remaining.match(/^(NULL|[+-]?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/i);
      assert.ok(literal, 'value is a supported SQL literal');
      const token = literal[1];
      values.push(/^NULL$/i.test(token) ? null : Number(token));
      i += token.length;
    }

    skipSpace();
    if (statement[i] === ',') {
      i++;
      continue;
    }
    assert.equal(statement[i], ')', 'one complete VALUES tuple ends cleanly');
    i++;
    assert.equal(statement.slice(i).trim(), '', 'statement contains no trailing SQL after the tuple');
    return values;
  }

  assert.fail('VALUES tuple is incomplete');
}

const expectedColumns = [
  'tool_code', 'tool_name', 'oem_specs', 'category_prefix', 'current_status',
  'current_location', 'assigned_operator', 'total_uses', 'self_checkout_enabled'
];
const allowedStatuses = new Set(['NEW', 'USED_1X', 'OLD', 'SCRAPPED']);
const allowedLocations = new Set(['WAREHOUSE', 'CNC_SHOP', 'INSPECTION', 'SCRAP_BIN']);
const codes = new Set();
let rowCount = 0;

for (const statement of splitStatements(sql)) {
  const match = statement.match(/^INSERT\s+IGNORE\s+INTO\s+`?([A-Za-z0-9_]+)`?\s*\(([^)]*)\)\s*VALUES\s*\(/i);
  assert.ok(match, 'draft contains INSERT IGNORE statements only');
  assert.equal(match[1].toLowerCase(), 'tt_tool_instances', 'draft targets only tt_tool_instances');
  const columns = match[2].split(',').map(column => column.trim().replaceAll('`', '').toLowerCase());
  assert.deepEqual(columns, expectedColumns, 'draft columns match the reviewed additive import contract');
  const values = parseTuple(statement, match[0].length);
  assert.equal(values.length, columns.length, 'each row has one value per target column');
  const row = Object.fromEntries(columns.map((column, index) => [column, values[index]]));

  assert.equal(typeof row.tool_code, 'string');
  assert.ok(row.tool_code.trim().length > 0, 'tool code is present');
  const normalizedCode = row.tool_code.trim().toLocaleLowerCase('en-US');
  assert.ok(!codes.has(normalizedCode), 'tool codes are unique under case-insensitive database collation');
  codes.add(normalizedCode);
  assert.ok(allowedStatuses.has(row.current_status), 'current status is valid for the database enum');
  assert.ok(allowedLocations.has(row.current_location), 'current location is valid for the database enum');
  assert.equal(row.self_checkout_enabled, 0, 'self-checkout remains disabled until physical verification');
  assert.ok(Number.isInteger(row.total_uses) && row.total_uses >= 0, 'usage count is a non-negative integer');
  rowCount++;
}

assert.equal(rowCount, 3120, 'draft contains the 3,120 reviewed identifiable CNC tool instances');
console.log(`PASS ${rowCount} CNC draft rows: unique codes, valid states, self-checkout disabled; row values were not printed.`);
