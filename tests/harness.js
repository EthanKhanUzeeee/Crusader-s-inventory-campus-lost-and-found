import fs from 'node:fs';
import vm from 'node:vm';
import { createHmac, randomUUID } from 'node:crypto';

const script = fs.readFileSync(new URL('../backend/Code.gs', import.meta.url), 'utf8');

function createSheet(initialName) {
  let name = initialName;
  const values = [];
  let height = 100;
  return {
    getName: () => name,
    setName: value => { name = value; },
    getMaxRows: () => height,
    insertRowsAfter: (_, n) => { height += n; },
    getLastRow: () => values.findLastIndex(row => row.some(value => value !== '' && value !== undefined)) + 1,
    setFrozenRows() {},
    getRange(r, c, h, w) {
      const put = matrix => matrix.forEach((row, y) => {
        const index = r + y - 1;
        values[index] ??= [];
        row.forEach((value, x) => { values[index][c + x - 1] = value; });
      });
      return {
        getValues: () => Array.from({ length: h }, (_, y) =>
          Array.from({ length: w }, (_, x) => values[r + y - 1]?.[c + x - 1] ?? '')),
        setValues: put,
        clearContent: () => put(Array.from({ length: h }, () => Array(w).fill(''))),
        setNumberFormat() {},
        setFontWeight() {},
      };
    },
  };
}

const bytes = value => typeof value === 'string' ? Buffer.from(value) : Buffer.from(value || []);
const asArray = value => Array.from(value);

export function createHarness() {
  const sheets = [createSheet('Sheet1')];
  const props = new Map();
  const cache = new Map();
  const files = new Map();
  const folderId = 'test-folder';
  const db = {
    getId: () => 'test-book',
    getSheets: () => sheets.slice(),
    getSheetByName: key => sheets.find(sheet => sheet.getName() === key),
    insertSheet: key => {
      const sheet = createSheet(key);
      sheets.push(sheet);
      return sheet;
    },
  };
  const folder = {
    getId: () => folderId,
    createFile: blob => {
      const id = 'image-' + (files.size + 1);
      const file = {
        id, blob, shared: false, trashed: false,
        getId: () => id,
        getUrl: () => 'https://drive.google.com/file/d/' + id + '/view',
        getBlob: () => blob,
        setTrashed(flag) { this.trashed = flag; },
        setSharing() { this.shared = true; },
      };
      files.set(id, file);
      return file;
    },
  };
  let locked = false;
  const properties = {
    getProperty: key => props.get(key) ?? null,
    setProperty: (key, value) => props.set(key, value),
    deleteProperty: key => props.delete(key),
  };
  const cacheService = {
    get: key => cache.get(key) ?? null,
    put: (key, value) => cache.set(key, value),
    remove: key => cache.delete(key),
  };
  const context = vm.createContext({
    console,
    SpreadsheetApp: { getActiveSpreadsheet: () => db, openById: () => db, flush() {} },
    PropertiesService: { getScriptProperties: () => properties },
    CacheService: { getScriptCache: () => cacheService },
    LockService: { getScriptLock: () => ({
      tryLock: () => {
        if (locked) return false;
        locked = true;
        return true;
      },
      releaseLock: () => { locked = false; },
    }) },
    ContentService: {
      MimeType: { JSON: 'json' },
      createTextOutput: output => ({ setMimeType: () => output }),
    },
    DriveApp: {
      Access: { ANYONE_WITH_LINK: 'anyone-with-link' }, Permission: { VIEW: 'view' },
      createFolder: () => folder, getFolderById: () => folder, getFileById: id => files.get(id),
    },
    Utilities: {
      getUuid: randomUUID,
      base64Decode: input => asArray(Buffer.from(input, 'base64')),
      base64DecodeWebSafe: input => asArray(Buffer.from(input, 'base64url')),
      base64Encode: input => bytes(input).toString('base64'),
      base64EncodeWebSafe: input => bytes(input).toString('base64url'),
      computeHmacSha256Signature: (input, secret) => asArray(createHmac('sha256', secret).update(input).digest()),
      newBlob: (input, mime = 'text/plain') => ({
        getBytes: () => asArray(bytes(input)),
        getDataAsString: () => bytes(input).toString('utf8'),
        getContentType: () => mime,
      }),
    },
  });

  vm.runInContext(script, context, { filename: 'Code.gs' });

  return {
    context, db, files, props,
    setup: () => context.setupSheets(),
    rotate: password => { props.set('OFFICE_PASSWORD', password); context.configureOfficePassword(); },
    get: (action, fields = {}) => JSON.parse(context.doGet({ parameter: { action, ...fields } })),
    post: (action, fields = {}, token) => JSON.parse(context.doPost({
      postData: { contents: JSON.stringify({ ...fields, action, ...(token ? { token } : {}) }) },
    })),
  };
}
