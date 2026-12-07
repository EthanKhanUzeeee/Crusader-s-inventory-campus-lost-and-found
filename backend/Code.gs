// Bundled @noble/hashes 2.0.1 (MIT). See NOBLE-HASHES-LICENSE.
var InventoryPassword_=(()=>{var B=Object.defineProperty;var P=Object.getOwnPropertyDescriptor;var $=Object.getOwnPropertyNames;var v=Object.prototype.hasOwnProperty;var N=(e,t,n)=>t in e?B(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n;var J=(e,t)=>{for(var n in t)B(e,n,{get:t[n],enumerable:!0})},z=(e,t,n,o)=>{if(t&&typeof t=="object"||typeof t=="function")for(let s of $(t))!v.call(e,s)&&s!==n&&B(e,s,{get:()=>t[s],enumerable:!(o=P(t,s))||o.enumerable});return e};var q=e=>z(B({},"__esModule",{value:!0}),e);var f=(e,t,n)=>N(e,typeof t!="symbol"?t+"":t,n);var nt={};J(nt,{derive:()=>et});function Q(e){return e instanceof Uint8Array||ArrayBuffer.isView(e)&&e.constructor.name==="Uint8Array"}function L(e,t=""){if(!Number.isSafeInteger(e)||e<0){let n=t&&`"${t}" `;throw new Error(`${n}expected integer >= 0, got ${e}`)}}function A(e,t,n=""){let o=Q(e),s=e?.length,r=t!==void 0;if(!o||r&&s!==t){let c=n&&`"${n}" `,i=r?` of length ${t}`:"",x=o?`length=${s}`:`type=${typeof e}`;throw new Error(c+"expected Uint8Array"+i+", got "+x)}return e}function U(e){if(typeof e!="function"||typeof e.create!="function")throw new Error("Hash must wrapped by utils.createHasher");L(e.outputLen),L(e.blockLen)}function m(e,t=!0){if(e.destroyed)throw new Error("Hash instance has been destroyed");if(t&&e.finished)throw new Error("Hash#digest() has already been called")}function G(e,t){A(e,void 0,"digestInto() output");let n=t.outputLen;if(e.length<n)throw new Error('"digestInto() output" expected to be of length >='+n)}function p(...e){for(let t=0;t<e.length;t++)e[t].fill(0)}function E(e){return new DataView(e.buffer,e.byteOffset,e.byteLength)}function b(e,t){return e<<32-t|e>>>t}function X(e){if(typeof e!="string")throw new Error("string expected");return new Uint8Array(new TextEncoder().encode(e))}function F(e,t=""){return typeof e=="string"?X(e):A(e,void 0,t)}function V(e,t){if(t!==void 0&&{}.toString.call(t)!=="[object Object]")throw new Error("options must be object or undefined");return Object.assign(e,t)}function O(e,t={}){let n=(s,r)=>e(r).update(s).digest(),o=e(void 0);return n.outputLen=o.outputLen,n.blockLen=o.blockLen,n.create=s=>e(s),Object.assign(n,t),Object.freeze(n)}var j=e=>({oid:Uint8Array.from([6,9,96,134,72,1,101,3,4,2,e])});var S=class{constructor(t,n){f(this,"oHash");f(this,"iHash");f(this,"blockLen");f(this,"outputLen");f(this,"finished",!1);f(this,"destroyed",!1);if(U(t),A(n,void 0,"key"),this.iHash=t.create(),typeof this.iHash.update!="function")throw new Error("Expected instance of class which extends utils.Hash");this.blockLen=this.iHash.blockLen,this.outputLen=this.iHash.outputLen;let o=this.blockLen,s=new Uint8Array(o);s.set(n.length>o?t.create().update(n).digest():n);for(let r=0;r<s.length;r++)s[r]^=54;this.iHash.update(s),this.oHash=t.create();for(let r=0;r<s.length;r++)s[r]^=106;this.oHash.update(s),p(s)}update(t){return m(this),this.iHash.update(t),this}digestInto(t){m(this),A(t,this.outputLen,"output"),this.finished=!0,this.iHash.digestInto(t),this.oHash.update(t),this.oHash.digestInto(t),this.destroy()}digest(){let t=new Uint8Array(this.oHash.outputLen);return this.digestInto(t),t}_cloneInto(t){t||(t=Object.create(Object.getPrototypeOf(this),{}));let{oHash:n,iHash:o,finished:s,destroyed:r,blockLen:c,outputLen:i}=this;return t=t,t.finished=s,t.destroyed=r,t.blockLen=c,t.outputLen=i,t.oHash=n._cloneInto(t.oHash),t.iHash=o._cloneInto(t.iHash),t}clone(){return this._cloneInto()}destroy(){this.destroyed=!0,this.oHash.destroy(),this.iHash.destroy()}},C=(e,t,n)=>new S(e,t).update(n).digest();C.create=(e,t)=>new S(e,t);function Y(e,t,n,o){U(e);let s=V({dkLen:32,asyncTick:10},o),{c:r,dkLen:c,asyncTick:i}=s;if(L(r,"c"),L(c,"dkLen"),L(i,"asyncTick"),r<1)throw new Error("iterations (c) must be >= 1");let x=F(t,"password"),h=F(n,"salt"),u=new Uint8Array(c),a=C.create(e,x),d=a._cloneInto().update(h);return{c:r,dkLen:c,asyncTick:i,DK:u,PRF:a,PRFSalt:d}}function Z(e,t,n,o,s){return e.destroy(),t.destroy(),o&&o.destroy(),p(s),n}function W(e,t,n,o){let{c:s,dkLen:r,DK:c,PRF:i,PRFSalt:x}=Y(e,t,n,o),h,u=new Uint8Array(4),a=E(u),d=new Uint8Array(i.outputLen);for(let l=1,H=0;H<r;l++,H+=i.outputLen){let g=c.subarray(H,H+i.outputLen);a.setInt32(0,l,!1),(h=x._cloneInto(h)).update(u).digestInto(d),g.set(d.subarray(0,g.length));for(let T=1;T<s;T++){i._cloneInto(h).update(d).digestInto(d);for(let I=0;I<g.length;I++)g[I]^=d[I]}}return Z(i,x,c,h,d)}function R(e,t,n){return e&t^~e&n}function K(e,t,n){return e&t^e&n^t&n}var k=class{constructor(t,n,o,s){f(this,"blockLen");f(this,"outputLen");f(this,"padOffset");f(this,"isLE");f(this,"buffer");f(this,"view");f(this,"finished",!1);f(this,"length",0);f(this,"pos",0);f(this,"destroyed",!1);this.blockLen=t,this.outputLen=n,this.padOffset=o,this.isLE=s,this.buffer=new Uint8Array(t),this.view=E(this.buffer)}update(t){m(this),A(t);let{view:n,buffer:o,blockLen:s}=this,r=t.length;for(let c=0;c<r;){let i=Math.min(s-this.pos,r-c);if(i===s){let x=E(t);for(;s<=r-c;c+=s)this.process(x,c);continue}o.set(t.subarray(c,c+i),this.pos),this.pos+=i,c+=i,this.pos===s&&(this.process(n,0),this.pos=0)}return this.length+=t.length,this.roundClean(),this}digestInto(t){m(this),G(t,this),this.finished=!0;let{buffer:n,view:o,blockLen:s,isLE:r}=this,{pos:c}=this;n[c++]=128,p(this.buffer.subarray(c)),this.padOffset>s-c&&(this.process(o,0),c=0);for(let a=c;a<s;a++)n[a]=0;o.setBigUint64(s-8,BigInt(this.length*8),r),this.process(o,0);let i=E(t),x=this.outputLen;if(x%4)throw new Error("_sha2: outputLen must be aligned to 32bit");let h=x/4,u=this.get();if(h>u.length)throw new Error("_sha2: outputLen bigger than state");for(let a=0;a<h;a++)i.setUint32(4*a,u[a],r)}digest(){let{buffer:t,outputLen:n}=this;this.digestInto(t);let o=t.slice(0,n);return this.destroy(),o}_cloneInto(t){t||(t=new this.constructor),t.set(...this.get());let{blockLen:n,buffer:o,length:s,finished:r,destroyed:c,pos:i}=this;return t.destroyed=c,t.finished=r,t.length=s,t.pos=i,s%n&&t.buffer.set(o),t}clone(){return this._cloneInto()}},y=Uint32Array.from([1779033703,3144134277,1013904242,2773480762,1359893119,2600822924,528734635,1541459225]);var tt=Uint32Array.from([1116352408,1899447441,3049323471,3921009573,961987163,1508970993,2453635748,2870763221,3624381080,310598401,607225278,1426881987,1925078388,2162078206,2614888103,3248222580,3835390401,4022224774,264347078,604807628,770255983,1249150122,1555081692,1996064986,2554220882,2821834349,2952996808,3210313671,3336571891,3584528711,113926993,338241895,666307205,773529912,1294757372,1396182291,1695183700,1986661051,2177026350,2456956037,2730485921,2820302411,3259730800,3345764771,3516065817,3600352804,4094571909,275423344,430227734,506948616,659060556,883997877,958139571,1322822218,1537002063,1747873779,1955562222,2024104815,2227730452,2361852424,2428436474,2756734187,3204031479,3329325298]),w=new Uint32Array(64),_=class extends k{constructor(t){super(64,t,8,!1)}get(){let{A:t,B:n,C:o,D:s,E:r,F:c,G:i,H:x}=this;return[t,n,o,s,r,c,i,x]}set(t,n,o,s,r,c,i,x){this.A=t|0,this.B=n|0,this.C=o|0,this.D=s|0,this.E=r|0,this.F=c|0,this.G=i|0,this.H=x|0}process(t,n){for(let a=0;a<16;a++,n+=4)w[a]=t.getUint32(n,!1);for(let a=16;a<64;a++){let d=w[a-15],l=w[a-2],H=b(d,7)^b(d,18)^d>>>3,g=b(l,17)^b(l,19)^l>>>10;w[a]=g+w[a-7]+H+w[a-16]|0}let{A:o,B:s,C:r,D:c,E:i,F:x,G:h,H:u}=this;for(let a=0;a<64;a++){let d=b(i,6)^b(i,11)^b(i,25),l=u+d+R(i,x,h)+tt[a]+w[a]|0,g=(b(o,2)^b(o,13)^b(o,22))+K(o,s,r)|0;u=h,h=x,x=i,i=c+l|0,c=r,r=s,s=o,o=l+g|0}o=o+this.A|0,s=s+this.B|0,r=r+this.C|0,c=c+this.D|0,i=i+this.E|0,x=x+this.F|0,h=h+this.G|0,u=u+this.H|0,this.set(o,s,r,c,i,x,h,u)}roundClean(){p(w)}destroy(){this.set(0,0,0,0,0,0,0,0),p(this.buffer)}},D=class extends _{constructor(){super(32);f(this,"A",y[0]|0);f(this,"B",y[1]|0);f(this,"C",y[2]|0);f(this,"D",y[3]|0);f(this,"E",y[4]|0);f(this,"F",y[5]|0);f(this,"G",y[6]|0);f(this,"H",y[7]|0)}};var M=O(()=>new D,j(1));function et(e,t){return Array.from(W(M,e,t,{c:6e5,dkLen:32}),n=>n.toString(16).padStart(2,"0")).join("")}return q(nt);})();
/*! noble-hashes - MIT License (c) 2022 Paul Miller (paulmillr.com) */

/**
 * Crusader's Inventory. Add this file to the Apps Script project bound to
 * the inventory spreadsheet. See SETUP.md for the two owner-run functions.
 */
const HEADERS_ = {
  Users: ['user_id', 'student_id', 'username', 'school_gmail', 'password_salt', 'password_hash', 'contact_number', 'role', 'session_version', 'bootstrap', 'created_at'],
  Items: ['item_id', 'type', 'item_name', 'category', 'location', 'public_details', 'secret_identifying_detail', 'image_url', 'image_file_id', 'reported_by', 'status', 'holding_days', 'created_at', 'expires_at', 'updated_at', 'resolved_by', 'resolved_at'],
  Claims: ['claim_id', 'item_id', 'student_user_id', 'proof_of_ownership', 'contact_number', 'evidence_file_id', 'status', 'created_at', 'resolved_at', 'resolved_by', 'resolution'],
};
const CATEGORIES_ = ['Water bottle', 'Electronics', 'School supplies', 'Clothing', 'Bags', 'Accessories', 'Other'];
const BOOTSTRAP_EMAIL_ = 'office@school.edu';
const DAY_ = 86400000;
const MAX_IMAGE_BYTES_ = 750 * 1024;
const MAX_REQUEST_CHARS_ = 1100000;
const UPLOAD_FOLDER_ = 'Campus Lost and Found Uploads';

class ApiError_ extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

function setupSheets() {
  return locked_(() => {
    const p = PropertiesService.getScriptProperties();
    const db = p.getProperty('SPREADSHEET_ID')
      ? SpreadsheetApp.openById(p.getProperty('SPREADSHEET_ID'))
      : SpreadsheetApp.getActiveSpreadsheet();
    if (!db) throw new Error('Bind the script to a Google Sheet or set SPREADSHEET_ID.');
    p.setProperty('SPREADSHEET_ID', db.getId());
    ['SESSION_SECRET', 'PASSWORD_PEPPER'].forEach(key => {
      if (!p.getProperty(key)) p.setProperty(key, Utilities.getUuid() + Utilities.getUuid());
    });

    const existing = db.getSheets();
    if (!db.getSheetByName('Users') && existing.length === 1 &&
      existing[0].getName() === 'Sheet1' && existing[0].getLastRow() === 0) {
      existing[0].setName('Users');
    }
    Object.keys(HEADERS_).forEach(name => initializeTab_(db, name));
    const users = rows_(db, 'Users');
    let office = users.find(user => user.school_gmail === BOOTSTRAP_EMAIL_);
    if (!office) {
      const salt = Utilities.getUuid();
      office = {
        user_id: Utilities.getUuid(), student_id: 'OFFICE', username: 'Office',
        school_gmail: BOOTSTRAP_EMAIL_, password_salt: salt, password_hash: passwordHash_('admin123', salt),
        contact_number: '', role: 'OFFICE', session_version: 1, bootstrap: 'YES', created_at: iso_(),
      };
      append_(db, 'Users', office);
    } else if (office.role !== 'OFFICE') {
      throw new Error('The reserved office email already belongs to a student. Review Users before continuing.');
    }
    if (!p.getProperty('SAMPLES_SEEDED')) {
      seedItems_(db, office.user_id);
      SpreadsheetApp.flush();
      p.setProperty('SAMPLES_SEEDED', 'YES');
    }
    return { tabs: Object.keys(HEADERS_), office: BOOTSTRAP_EMAIL_ };
  });
}

/** Owner only. Add OFFICE_PASSWORD to Script Properties, then run this function. */
function configureOfficePassword() {
  return locked_(() => {
    const p = PropertiesService.getScriptProperties();
    const password = p.getProperty('OFFICE_PASSWORD');
    if (!password || password.length < 12 || password.length > 128 || password === 'admin123') {
      throw new Error('Set OFFICE_PASSWORD to a unique password of 12 to 128 characters.');
    }
    const db = database_();
    const office = rows_(db, 'Users').find(user => user.school_gmail === BOOTSTRAP_EMAIL_ && user.role === 'OFFICE');
    if (!office) throw new Error('Run setupSheets first.');
    const salt = Utilities.getUuid();
    writeChanges_(db, [{
      tab: 'Users', row: office.row,
      after: {
        ...office, password_salt: salt, password_hash: passwordHash_(password, salt),
        session_version: Number(office.session_version) + 1, bootstrap: 'NO',
      },
    }]);
    p.deleteProperty('OFFICE_PASSWORD');
    CacheService.getScriptCache().remove(authRateKey_(BOOTSTRAP_EMAIL_));
    return 'Office password set.';
  });
}

function doGet(e) {
  return response_(() => {
    const p = (e && e.parameter) || {};
    if (p.action === 'health') {
      Object.keys(HEADERS_).forEach(name => tab_(database_(), name));
      return { ready: true };
    }
    if (p.action === 'getPublicItems' || p.action === 'getPublicItem') {
      return locked_(() => {
        const db = database_();
        const now = new Date();
        const items = currentItems_(db, now);
        if (p.action === 'getPublicItem') {
          const item = items.find(row => row.item_id === String(p.item_id) && row.status !== 'CLOSED');
          if (!item) fail_('NOT_FOUND', 'This item is no longer listed.');
          return { item: publicItem_(item, now) };
        }
        return publicFeed_(items, p, now);
      });
    }
    fail_('UNKNOWN_ACTION', 'This action is unavailable via GET.');
  });
}

function doPost(e) {
  return response_(() => {
    const contents = e && e.postData && e.postData.contents;
    if (!contents || contents.length > MAX_REQUEST_CHARS_) fail_('INVALID_INPUT', 'The request is empty or too large.');
    let p;
    try { p = JSON.parse(contents); } catch (_) { fail_('INVALID_INPUT', 'The request is not valid JSON.'); }
    if (!p || Array.isArray(p) || typeof p !== 'object') fail_('INVALID_INPUT', 'Expected a JSON object.');
    return locked_(() => {
      const db = database_();
      if (p.action === 'register') return register_(db, p);
      if (p.action === 'login') return login_(db, p);
      const user = authenticate_(db, p.token);
      switch (p.action) {
        case 'getSession': return { user: profile_(user) };
        case 'turnInFoundItem': return report_(db, requireRole_(user, 'STUDENT'), p, 'FOUND');
        case 'reportLostItem': return report_(db, requireRole_(user, 'STUDENT'), p, 'LOST');
        case 'submitClaim': return submitClaim_(db, requireRole_(user, 'STUDENT'), p);
        case 'getStudentDashboard': return studentDashboard_(db, requireRole_(user, 'STUDENT'));
        case 'getOfficeDashboard':
          requireRole_(user, 'OFFICE');
          return officeDashboard_(db);
        case 'checkClaimMatch':
          requireRole_(user, 'OFFICE');
          return matchClaim_(db, p.claim_id);
        case 'decideClaim': return decideClaim_(db, requireRole_(user, 'OFFICE'), p);
        case 'markLostFound': return markLostFound_(db, requireRole_(user, 'OFFICE'), p.item_id);
        case 'getClaimEvidence':
          requireRole_(user, 'OFFICE');
          return claimEvidence_(db, p.claim_id);
        default: fail_('UNKNOWN_ACTION', 'Unknown action.');
      }
    });
  });
}

function response_(run) {
  let result;
  try {
    result = { ok: true, data: run() };
  } catch (error) {
    const known = error instanceof ApiError_;
    if (!known) console.error(error.stack || String(error));
    result = {
      ok: false,
      error: {
        code: known ? error.code : 'SERVER_ERROR',
        message: known ? error.message : 'The campus service could not complete this request. Please try again.',
      },
    };
  }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

function fail_(code, message) { throw new ApiError_(code, message); }
function iso_(date = new Date()) { return date.toISOString(); }

function locked_(run) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) fail_('BUSY', 'The campus service is busy. Please retry.');
  try { return run(); } finally { lock.releaseLock(); }
}

function database_() {
  const id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (!id) fail_('SETUP_REQUIRED', 'The owner needs to run setupSheets first.');
  return SpreadsheetApp.openById(id);
}

function tab_(db, name) {
  const sheet = db.getSheetByName(name);
  if (!sheet) fail_('SETUP_REQUIRED', 'The owner needs to run setupSheets first.');
  return sheet;
}

function initializeTab_(db, name) {
  const sheet = db.getSheetByName(name) || db.insertSheet(name);
  const headers = HEADERS_[name];
  const header = sheet.getRange(1, 1, 1, headers.length);
  if (sheet.getLastRow() === 0) {
    header.setValues([headers]);
    header.setFontWeight('bold');
    sheet.setFrozenRows(1);
  } else if (header.getValues()[0].some((value, i) => value !== headers[i])) {
    throw new Error(name + ' has different headers. Preserve its data and use the column order in Code.gs.');
  }
}

// A zero-width prefix keeps formula-like user strings literal in Sheets and in exported cells.
function encodeCell_(value) {
  return typeof value === 'string' && /^[\s]*[=+\-@]/.test(value) ? '\u200b' + value : value;
}

function decodeCell_(value) {
  if (value instanceof Date) return iso_(value);
  return typeof value === 'string' ? value.replace(/^\u200b(?=[\s]*[=+\-@])/, '') : value;
}

function rows_(db, name) {
  const sheet = tab_(db, name);
  const count = sheet.getLastRow() - 1;
  if (count <= 0) return [];
  const columns = HEADERS_[name];
  return sheet.getRange(2, 1, count, columns.length).getValues()
    .map((values, index) => ({
      ...Object.fromEntries(columns.map((key, i) => [key, decodeCell_(values[i])])),
      row: index + 2,
    })).filter(value => value[columns[0]]);
}

function rowValues_(name, values) {
  return HEADERS_[name].map(key => encodeCell_(values[key] ?? ''));
}

function append_(db, name, value) {
  const sheet = tab_(db, name);
  const row = sheet.getLastRow() + 1;
  if (row > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), 100);
  const range = sheet.getRange(row, 1, 1, HEADERS_[name].length);
  range.setNumberFormat('@');
  try {
    range.setValues([rowValues_(name, value)]);
    SpreadsheetApp.flush();
  } catch (error) {
    try { range.clearContent(); SpreadsheetApp.flush(); } catch (rollbackError) { console.error(rollbackError); }
    throw error;
  }
}

function writeChanges_(db, changes) {
  const attempted = [];
  try {
    changes.forEach(change => {
      const range = tab_(db, change.tab).getRange(change.row, 1, 1, HEADERS_[change.tab].length);
      attempted.push({ range, before: range.getValues() });
      range.setValues([rowValues_(change.tab, change.after)]);
    });
    SpreadsheetApp.flush();
  } catch (error) {
    attempted.reverse().forEach(({ range, before }) => {
      try { range.setValues(before); } catch (rollbackError) { console.error(rollbackError); }
    });
    try { SpreadsheetApp.flush(); } catch (rollbackError) { console.error(rollbackError); }
    throw error;
  }
}

function seedItems_(db, officeId) {
  const examples = [
    ['#002', 'FOUND', 'Blue water bottle', 'Water bottle', 'Main Library', 'Blue reusable bottle found near the library study area.', 'A small silver star sticker is attached under the base.'],
    ['#098', 'FOUND', 'Black earbuds case', 'Electronics', 'Student Center', 'Wireless earbuds case found near the seating area.', 'Small scratch inside the lid.'],
    ['#010', 'FOUND', 'Green pencil pouch', 'School supplies', 'Science Building', 'Zippered pencil pouch found near a classroom.', 'A red ruler is tucked inside.'],
    ['#561', 'FOUND', 'Gray hoodie', 'Clothing', 'Gym Lobby', 'Pullover found by the lobby benches.', 'Initials printed inside the cuff.'],
    ['#147', 'FOUND', 'Canvas tote bag', 'Bags', 'Arts Hall', 'Natural canvas tote found in the hall.', 'A blue fabric patch inside.'],
    ['#218', 'FOUND', 'Silver keyring', 'Accessories', 'West Gate', 'Set of keys found beside the campus entrance.', 'A green key cap is on one key.'],
    ['#302', 'FOUND', 'Red notebook', 'School supplies', 'Room 204', 'Notebook left at a desk.', 'A small moon is drawn on the inside cover.'],
    ['#473', 'FOUND', 'Black umbrella', 'Accessories', 'Cafeteria', 'Compact umbrella found near the entrance.', 'A blue elastic strap is tied to the handle.'],
    ['#611', 'LOST', 'Navy hoodie', 'Clothing', 'Science Building', 'Last seen near the first-floor hallway.', ''],
    ['#612', 'LOST', 'Student ID holder', 'Accessories', 'Main Library', 'Clear ID holder last seen in the library.', ''],
    ['#613', 'LOST', 'Purple water bottle', 'Water bottle', 'Gym Lobby', 'Last seen near the bleachers.', ''],
    ['#614', 'LOST', 'Wireless mouse', 'Electronics', 'Computer Lab', 'Last seen at a computer lab workstation.', ''],
  ];
  const existing = new Set(rows_(db, 'Items').map(item => item.item_id));
  const now = Date.now();
  examples.forEach(([id, type, name, category, location, details, secret], i) => {
    if (existing.has(id)) return;
    const created = new Date(now - i * 2400000 - (id === '#473' ? 61 * DAY_ : 0));
    const item = newItem_(id, type, name, category, location, details, secret, officeId, created);
    if (id === '#002') item.image_url = '/assets/sample-bottle-card.png';
    append_(db, 'Items', item);
  });
}

function required_(value, label, max) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) {
    fail_('INVALID_INPUT', label + ' is required and must be at most ' + max + ' characters.');
  }
  return value.trim();
}

function email_(input) {
  const email = required_(input, 'School Gmail', 254).toLowerCase();
  if (!/^[^\s@]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(email)) fail_('INVALID_INPUT', 'Enter a valid school email address.');
  return email;
}

function validateContact_(input) {
  const contact = required_(input, 'Contact number', 32);
  const digits = contact.replace(/\D/g, '');
  if (!/^\+?[\d\s()-]+$/.test(contact) || digits.length < 7 || digits.length > 18) {
    fail_('INVALID_INPUT', 'Enter a valid contact number.');
  }
  return contact;
}

function passwordHash_(password, salt) {
  const pepper = PropertiesService.getScriptProperties().getProperty('PASSWORD_PEPPER');
  if (!pepper) fail_('SETUP_REQUIRED', 'The owner needs to run setupSheets first.');
  const input = Uint8Array.from(Utilities.newBlob(password + '\u0000' + pepper).getBytes(), byte => byte & 255);
  const saltBytes = Uint8Array.from(Utilities.newBlob(salt).getBytes(), byte => byte & 255);
  return InventoryPassword_.derive(input, saltBytes);
}

function profile_(user) {
  const { user_id, student_id, username, school_gmail, contact_number, role, created_at } = user;
  return { user_id, student_id, username, school_gmail, contact_number, role, created_at };
}

function register_(db, input) {
  const email = email_(input.school_gmail);
  const schoolDomain = PropertiesService.getScriptProperties().getProperty('SCHOOL_EMAIL_DOMAIN');
  if (schoolDomain && email.split('@')[1] !== schoolDomain.trim().toLowerCase()) {
    fail_('INVALID_INPUT', 'Registration requires an email in the school’s domain.');
  }
  const student_id = required_(input.student_id, 'Student ID', 40);
  const username = required_(input.username, 'Username', 48);
  const contact_number = validateContact_(input.contact_number);
  const password = input.password;
  if (typeof password !== 'string' || !password.trim() || password.length < 8 || password.length > 128) {
    fail_('INVALID_INPUT', 'Choose a password from 8 to 128 characters.');
  }
  const users = rows_(db, 'Users');
  if (email === BOOTSTRAP_EMAIL_ || users.some(user => user.school_gmail === email)) {
    fail_('DUPLICATE_EMAIL', 'An account already uses this email.');
  }
  if (users.some(user => String(user.student_id).toLowerCase() === student_id.toLowerCase())) {
    fail_('DUPLICATE_STUDENT', 'An account already uses this student ID.');
  }
  const salt = Utilities.getUuid();
  const user = {
    user_id: Utilities.getUuid(), student_id, username, school_gmail: email, contact_number,
    password_salt: salt, password_hash: passwordHash_(password, salt), role: 'STUDENT',
    session_version: 1, bootstrap: 'NO', created_at: iso_(),
  };
  append_(db, 'Users', user);
  return { user: profile_(user), token: issueToken_(user) };
}

function equal_(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i++) mismatch |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return mismatch === 0;
}

function sessionSecret_() {
  const secret = PropertiesService.getScriptProperties().getProperty('SESSION_SECRET');
  if (!secret) fail_('SETUP_REQUIRED', 'The owner needs to run setupSheets first.');
  return secret;
}

function authRateKey_(email) {
  return 'auth:' + sign_(email);
}

function login_(db, input) {
  const email = email_(input.school_gmail);
  const password = input.password;
  if (typeof password !== 'string' || !password.trim() || password.length > 128) {
    fail_('INVALID_CREDENTIALS', 'The email or password is incorrect.');
  }
  const cache = CacheService.getScriptCache();
  const key = authRateKey_(email);
  const failed = Number(cache.get(key) || 0);
  if (failed >= 8) fail_('RATE_LIMIT', 'Too many attempts. Try again in 15 minutes.');
  const user = rows_(db, 'Users').find(row => row.school_gmail === email);
  const hash = passwordHash_(password, user ? user.password_salt : 'inventory-login-placeholder');
  if (!user || !equal_(user.password_hash, hash)) {
    cache.put(key, String(failed + 1), 900);
    fail_('INVALID_CREDENTIALS', 'The email or password is incorrect.');
  }
  if (user.bootstrap === 'YES') fail_('OFFICE_SETUP_REQUIRED', 'The sheet owner must set the office password before signing in.');
  cache.remove(key);
  return { user: profile_(user), token: issueToken_(user) };
}

function sign_(data) {
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(data, sessionSecret_())).replace(/=+$/, '');
}

function issueToken_(user) {
  const payload = Utilities.base64EncodeWebSafe(JSON.stringify({
    user: user.user_id, version: Number(user.session_version), expires: Date.now() + 8 * 60 * 60 * 1000,
  })).replace(/=+$/, '');
  return payload + '.' + sign_(payload);
}

function authenticate_(db, token) {
  if (typeof token !== 'string' || token.length > 1024 || !/^[\w-]+\.[\w-]+$/.test(token)) {
    fail_('UNAUTHENTICATED', 'Please sign in.');
  }
  const [payload, signature] = token.split('.');
  if (!equal_(sign_(payload), signature)) fail_('UNAUTHENTICATED', 'Please sign in again.');
  let session;
  const padded = payload.padEnd(Math.ceil(payload.length / 4) * 4, '=');
  try { session = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(padded)).getDataAsString()); }
  catch (_) { fail_('UNAUTHENTICATED', 'Please sign in again.'); }
  if (!session || !Number.isFinite(session.expires) || session.expires <= Date.now()) {
    fail_('UNAUTHENTICATED', 'Your session expired. Please sign in again.');
  }
  const user = rows_(db, 'Users').find(row => row.user_id === session.user);
  if (!user || user.bootstrap === 'YES' || Number(user.session_version) !== session.version) {
    fail_('UNAUTHENTICATED', 'Please sign in again.');
  }
  return user;
}

function requireRole_(user, role) {
  if (user.role !== role) fail_('FORBIDDEN', 'This action is restricted to ' + role.toLowerCase() + ' accounts.');
  return user;
}

function nextId_(list, key, prefix) {
  const max = list.reduce((prev, row) => {
    const value = String(row[key]);
    const n = value.startsWith(prefix) ? Number(value.slice(prefix.length)) : 0;
    return Number.isSafeInteger(n) ? Math.max(prev, n) : prev;
  }, 0);
  return prefix + String(max + 1).padStart(3, '0');
}

function newItem_(id, type, name, category, location, details, secret, owner, now) {
  const holding = type === 'FOUND' ? 60 : 30;
  return {
    item_id: id, type, item_name: name, category, location, public_details: details,
    secret_identifying_detail: secret, reported_by: owner, status: type === 'FOUND' ? 'UNCLAIMED' : 'SEARCHING',
    holding_days: holding, created_at: iso_(now), expires_at: iso_(new Date(now.getTime() + holding * DAY_)),
    updated_at: iso_(now),
  };
}

function report_(db, user, input, type) {
  const name = required_(input.item_name, 'Item name', 100);
  const category = required_(input.category, 'Category', 32);
  if (!CATEGORIES_.includes(category)) fail_('INVALID_INPUT', 'Select a listed category.');
  const location = required_(input.location, 'Location', 150);
  const details = required_(input.public_details, 'Item details', 1200);
  const secret = type === 'FOUND' ? required_(input.secret_identifying_detail, 'Secret identifying details', 1500) : '';
  const id = nextId_(rows_(db, 'Items'), 'item_id', '#');
  const now = new Date();
  const item = newItem_(id, type, name, category, location, details, secret, user.user_id, now);
  withUpload_(input.image, id, true, file => {
    if (file) { item.image_url = file.getUrl(); item.image_file_id = file.getId(); }
    append_(db, 'Items', item);
  });
  return { item: publicItem_(item, now) };
}

function uploadBlob_(image, name) {
  if (!image) return null;
  const extensions = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
  const mime = image.mime_type;
  const encoded = image.base64;
  if (!Object.prototype.hasOwnProperty.call(extensions, mime) || typeof encoded !== 'string' ||
    encoded.length > Math.ceil(MAX_IMAGE_BYTES_ / 3) * 4 || !/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) {
    fail_('INVALID_IMAGE', 'Upload a JPEG, PNG, or WebP image under 750 KB.');
  }
  let bytes;
  try { bytes = Utilities.base64Decode(encoded); } catch (_) { fail_('INVALID_IMAGE', 'The image data is invalid.'); }
  const head = bytes.slice(0, 12).map(b => b & 255);
  const signatureOk = (mime === 'image/jpeg' && head[0] === 255 && head[1] === 216 && head[2] === 255) ||
    (mime === 'image/png' && [137, 80, 78, 71, 13, 10, 26, 10].every((v, i) => head[i] === v)) ||
    (mime === 'image/webp' && String.fromCharCode(...head.slice(0, 4)) === 'RIFF' &&
      String.fromCharCode(...head.slice(8, 12)) === 'WEBP');
  if (!signatureOk || bytes.length > MAX_IMAGE_BYTES_) fail_('INVALID_IMAGE', 'The image data does not match its type or exceeds 750 KB.');
  return Utilities.newBlob(bytes, mime, name + '.' + extensions[mime]);
}

function folder_() {
  const p = PropertiesService.getScriptProperties();
  const id = p.getProperty('UPLOAD_FOLDER_ID');
  if (id) return DriveApp.getFolderById(id);
  const folder = DriveApp.createFolder(UPLOAD_FOLDER_);
  p.setProperty('UPLOAD_FOLDER_ID', folder.getId());
  return folder;
}

function withUpload_(image, id, isPublic, write) {
  const blob = uploadBlob_(image, id.replace('#', 'item-') + '-' + Utilities.getUuid());
  let file;
  try {
    if (blob) {
      file = folder_().createFile(blob);
      if (isPublic) {
        try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); }
        catch (_) { fail_('DRIVE_SHARING', 'Your Google Workspace does not allow link sharing for this upload.'); }
      }
    }
    return write(file);
  } catch (error) {
    if (file) {
      try { file.setTrashed(true); } catch (cleanupError) { console.error(cleanupError); }
    }
    throw error;
  }
}

function overdue_(item, now) {
  return Date.parse(item.expires_at) < now.getTime();
}

function currentItems_(db, now) {
  const items = rows_(db, 'Items');
  const stamp = iso_(now);
  const changes = items.filter(item => item.type === 'LOST' && item.status === 'SEARCHING' && overdue_(item, now))
    .map(item => ({
      tab: 'Items', row: item.row,
      after: { ...item, status: 'CLOSED', updated_at: stamp, resolved_at: stamp, resolved_by: 'SYSTEM' },
    }));
  if (!changes.length) return items;
  writeChanges_(db, changes);
  const updated = new Map(changes.map(change => [change.row, change.after]));
  return items.map(item => updated.get(item.row) || item);
}

function publicItem_(item, now) {
  const { item_id, type, item_name, category, location, public_details, image_url, image_file_id, status, holding_days, created_at, expires_at } = item;
  return {
    item_id, type, item_name, category, location, public_details, image_url: image_url || '', status,
    image_preview_url: image_file_id ? 'https://drive.google.com/thumbnail?id=' + encodeURIComponent(image_file_id) + '&sz=w1200' : image_url || '',
    holding_days: Number(holding_days), created_at, expires_at,
    days_left: Math.max(0, Math.ceil((Date.parse(expires_at) - now.getTime()) / DAY_)),
    overdue: type === 'FOUND' && status === 'UNCLAIMED' && overdue_(item, now),
  };
}

function publicFeed_(items, input, now) {
  const type = String(input.type || '').toUpperCase();
  const query = String(input.keyword || input.q || '').trim().toLowerCase().slice(0, 160);
  const category = String(input.category || '').trim();
  const order = input.sort === 'oldest' ? 1 : -1;
  const visible = items.filter(item => item.status !== 'CLOSED' &&
    (!['LOST', 'FOUND'].includes(type) || item.type === type) &&
    (!category || item.category === category) &&
    (!query || [item.item_id, item.item_name, item.category, item.location, item.public_details].some(value => String(value).toLowerCase().includes(query))));
  visible.sort((a, b) => order * (Date.parse(a.created_at) - Date.parse(b.created_at) || a.item_id.localeCompare(b.item_id, 'en', { numeric: true })));
  return {
    items: visible.map(item => publicItem_(item, now)),
    stats: {
      turned_in: items.filter(item => item.type === 'FOUND').length,
      reunited: items.filter(item => item.status === 'CLAIMED' || item.status === 'FOUND').length,
      unclaimed: items.filter(item => item.status === 'UNCLAIMED').length,
    },
  };
}

function submitClaim_(db, user, p) {
  const itemId = required_(p.item_id, 'Item ID', 40);
  const proof = required_(p.proof_of_ownership, 'Proof of ownership', 1500);
  const contact = validateContact_(p.contact_number);
  const item = rows_(db, 'Items').find(row => row.item_id === itemId);
  if (!item || item.type !== 'FOUND' || item.status !== 'UNCLAIMED') {
    fail_('ITEM_UNAVAILABLE', 'Only unclaimed found items can be claimed.');
  }
  const claims = rows_(db, 'Claims');
  if (claims.some(claim => claim.item_id === itemId && claim.student_user_id === user.user_id && claim.status === 'PENDING')) {
    fail_('DUPLICATE_CLAIM', 'You already have a pending claim on this item.');
  }
  const id = nextId_(claims, 'claim_id', 'C');
  const claim = {
    claim_id: id, item_id: itemId, student_user_id: user.user_id, proof_of_ownership: proof,
    contact_number: contact, status: 'PENDING', created_at: iso_(),
  };
  withUpload_(p.image, id + '-evidence', false, file => {
    if (file) claim.evidence_file_id = file.getId();
    append_(db, 'Claims', claim);
  });
  return { claim: claimSummary_(claim, item) };
}

function claimSummary_(claim, item) {
  const { claim_id, item_id, status, created_at, resolved_at } = claim;
  return { claim_id, item_id, status, created_at, resolved_at, item_name: item ? item.item_name : 'Item no longer listed',
    location: item ? item.location : '' };
}

function studentDashboard_(db, user) {
  const now = new Date();
  const items = currentItems_(db, now);
  const byId = new Map(items.map(item => [item.item_id, item]));
  const reports = items.filter(item => item.reported_by === user.user_id)
    .reverse().map(item => publicItem_(item, now));
  const claims = rows_(db, 'Claims').filter(claim => claim.student_user_id === user.user_id)
    .reverse().map(claim => claimSummary_(claim, byId.get(claim.item_id)));
  return {
    user: profile_(user), reports, claims,
    counts: {
      reports: reports.length,
      pending_claims: claims.filter(claim => claim.status === 'PENDING').length,
      approved_claims: claims.filter(claim => claim.status === 'APPROVED').length,
    },
  };
}

function officeDashboard_(db) {
  const now = new Date();
  const items = currentItems_(db, now);
  const byId = new Map(items.map(item => [item.item_id, item]));
  const people = new Map(rows_(db, 'Users').map(user => [user.user_id, user.username]));
  return {
    items: items.map(item => ({
      ...publicItem_(item, now), updated_at: item.updated_at, resolved_at: item.resolved_at,
      resolved_by: people.get(item.resolved_by) || (item.resolved_by === 'SYSTEM' ? 'System' : ''),
    })),
    claims: rows_(db, 'Claims').reverse().map(claim => {
      const item = byId.get(claim.item_id);
      return {
        ...claimSummary_(claim, item), student_name: people.get(claim.student_user_id) || '',
        proof_of_ownership: claim.proof_of_ownership, contact_number: claim.contact_number,
        secret_identifying_detail: item ? item.secret_identifying_detail : '',
        has_evidence: Boolean(claim.evidence_file_id),
        resolved_by: people.get(claim.resolved_by) || '', resolution: claim.resolution,
      };
    }),
  };
}

function existingClaim_(db, id) {
  const claim = rows_(db, 'Claims').find(row => row.claim_id === String(id));
  if (!claim) fail_('NOT_FOUND', 'Claim not found.');
  return claim;
}

function comparisonText_(value) {
  return String(value || '').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').trim().replace(/\s+/g, ' ');
}

function matchClaim_(db, id) {
  const claim = existingClaim_(db, id);
  const item = rows_(db, 'Items').find(row => row.item_id === claim.item_id);
  const secret = comparisonText_(item && item.secret_identifying_detail);
  return { matches: Boolean(secret) && secret === comparisonText_(claim.proof_of_ownership) };
}

function decideClaim_(db, user, p) {
  if (!['APPROVED', 'REJECTED'].includes(p.decision)) fail_('INVALID_INPUT', 'Choose Approve or Reject.');
  const claims = rows_(db, 'Claims');
  const claim = claims.find(row => row.claim_id === String(p.claim_id));
  if (!claim) fail_('NOT_FOUND', 'Claim not found.');
  if (claim.status !== 'PENDING') fail_('ALREADY_RESOLVED', 'This claim is already finalized.');
  const item = rows_(db, 'Items').find(row => row.item_id === claim.item_id);
  if (!item) fail_('NOT_FOUND', 'The item for this claim could not be found.');
  if (p.decision === 'APPROVED' && (item.type !== 'FOUND' || item.status !== 'UNCLAIMED')) {
    fail_('ITEM_UNAVAILABLE', 'The item is no longer eligible for approval.');
  }
  const stamp = iso_();
  const changes = [{
    tab: 'Claims', row: claim.row,
    after: { ...claim, status: p.decision, resolved_at: stamp, resolved_by: user.user_id, resolution: 'OFFICE_DECISION' },
  }];
  if (p.decision === 'APPROVED') {
    changes.push({
      tab: 'Items', row: item.row,
      after: { ...item, status: 'CLAIMED', updated_at: stamp, resolved_at: stamp, resolved_by: user.user_id },
    });
    claims.filter(other => other.claim_id !== claim.claim_id && other.item_id === item.item_id && other.status === 'PENDING')
      .forEach(other => changes.push({
        tab: 'Claims', row: other.row,
        after: { ...other, status: 'REJECTED', resolved_at: stamp, resolved_by: user.user_id, resolution: 'ANOTHER_CLAIM_APPROVED' },
      }));
  }
  writeChanges_(db, changes);
  return { claim: claimSummary_(changes[0].after, item) };
}

function markLostFound_(db, user, id) {
  const now = new Date();
  const item = currentItems_(db, now).find(row => row.item_id === String(id));
  if (!item || item.type !== 'LOST' || item.status !== 'SEARCHING') {
    fail_('ITEM_UNAVAILABLE', 'Only active searching reports can be marked found.');
  }
  const stamp = iso_(now);
  const after = { ...item, status: 'FOUND', updated_at: stamp, resolved_at: stamp, resolved_by: user.user_id };
  writeChanges_(db, [{ tab: 'Items', row: item.row, after }]);
  return { item: publicItem_(after, now) };
}

function claimEvidence_(db, id) {
  const claim = existingClaim_(db, id);
  if (!claim.evidence_file_id) fail_('NOT_FOUND', 'There is no photo attached to this claim.');
  const blob = DriveApp.getFileById(claim.evidence_file_id).getBlob();
  return { base64: Utilities.base64Encode(blob.getBytes()), mime_type: blob.getContentType() };
}
