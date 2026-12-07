import assert from 'node:assert/strict';
import test from 'node:test';
import { createHarness } from './harness.js';

const demoImage = { mime_type: 'image/png', base64: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jUKkAAAAASUVORK5CYII=' };

test('registration, listing, claims and office inventory enforce their access and business rules', () => {
  const app = createHarness();
  const officePassword = 'inventory-test-office-password';
  app.setup();
  app.setup();
  assert.deepEqual(app.db.getSheets().map(sheet => sheet.getName()), ['Users', 'Items', 'Claims']);
  assert.equal(app.get('health').data.ready, true);
  assert.equal(app.post('login', { school_gmail: 'office@school.edu', password: 'admin123' }).error.code, 'OFFICE_SETUP_REQUIRED');
  app.rotate(officePassword);
  assert.equal(app.props.has('OFFICE_PASSWORD'), false);
  const office = app.post('login', { school_gmail: 'office@school.edu', password: officePassword }).data;
  assert.equal(office.user.role, 'OFFICE');

  const studentPayload = { school_gmail: 'ethan@school.edu', student_id: '00014', username: 'Ethan', contact_number: '+65 8123 4567', password: 'test-student-pass' };
  const first = app.post('register', { ...studentPayload, role: 'OFFICE' }).data;
  assert.equal(first.user.role, 'STUDENT');
  assert.equal(first.user.student_id, '00014');
  assert.equal(first.user.contact_number, '+65 8123 4567');
  assert.equal(app.post('register', studentPayload).error.code, 'DUPLICATE_EMAIL');
  assert.equal(app.post('register', { ...studentPayload, school_gmail: 'blank@school.edu', username: '' }).error.code, 'INVALID_INPUT');
  const second = app.post('register', { ...studentPayload, school_gmail: 'cara@school.edu', student_id: '00015', username: 'Cara' }).data;
  assert.equal(app.post('login', studentPayload).data.user.username, 'Ethan');
  assert.equal(app.post('getOfficeDashboard', {}, first.token).error.code, 'FORBIDDEN');
  assert.equal(app.post('getOfficeDashboard', {}, office.token + 'bad').error.code, 'UNAUTHENTICATED');
  assert.equal(app.get('getOfficeDashboard').error.code, 'UNKNOWN_ACTION');

  const found = app.post('turnInFoundItem', {
    item_name: '=Blue pencil', category: 'School supplies', location: 'Arts Hall',
    public_details: 'Pencil with a blue exterior.', secret_identifying_detail: 'A silver star', image: demoImage,
  }, first.token).data.item;
  assert.equal(found.item_name, '=Blue pencil');
  assert.equal(found.status, 'UNCLAIMED');
  assert.equal(found.holding_days, 60);
  assert.equal(Date.parse(found.expires_at) - Date.parse(found.created_at), 60 * 86400000);
  assert.ok([...app.files.values()][0].shared);
  assert.equal(Object.hasOwn(found, 'secret_identifying_detail'), false);
  const search = app.get('getPublicItems', { type: 'FOUND', category: 'School supplies', keyword: 'blue pencil', sort: 'oldest' }).data;
  assert.deepEqual(search.items.map(item => item.item_id), [found.item_id]);
  assert.equal(JSON.stringify(app.get('getPublicItem', { item_id: found.item_id })).includes('A silver star'), false);
  assert.equal(app.get('getPublicItems', { keyword: 'A silver star' }).data.items.length, 0);

  const lost = app.post('reportLostItem', {
    item_name: 'Green mouse', category: 'Electronics', location: 'Computer Lab', public_details: 'Left by a workstation.',
  }, first.token).data.item;
  assert.equal(lost.status, 'SEARCHING');
  assert.equal(lost.holding_days, 30);
  const proof = { item_id: found.item_id, proof_of_ownership: 'A silver star!', contact_number: '+65 8123 4567', image: demoImage };
  assert.equal(app.post('submitClaim', { ...proof, item_id: lost.item_id }, first.token).error.code, 'ITEM_UNAVAILABLE');
  assert.equal(app.post('submitClaim', proof, first.token).data.claim.claim_id, 'C001');
  assert.equal([...app.files.values()][1].shared, false);
  assert.equal(app.post('submitClaim', proof, first.token).error.code, 'DUPLICATE_CLAIM');
  assert.equal(app.post('submitClaim', { ...proof, image: null }, second.token).data.claim.claim_id, 'C002');
  const profile = app.post('getStudentDashboard', {}, first.token).data;
  assert.deepEqual(profile.counts, { reports: 2, pending_claims: 1, approved_claims: 0 });
  assert.equal(JSON.stringify(profile).includes('silver star'), false);

  assert.equal(app.post('getClaimEvidence', { claim_id: 'C001' }, first.token).error.code, 'FORBIDDEN');
  assert.equal(app.post('getClaimEvidence', { claim_id: 'C001' }, office.token).data.mime_type, 'image/png');
  assert.equal(app.post('checkClaimMatch', { claim_id: 'C001' }, office.token).data.matches, true);
  assert.equal(app.post('decideClaim', { claim_id: 'C001', decision: 'APPROVED' }, office.token).data.claim.status, 'APPROVED');
  assert.equal(app.post('decideClaim', { claim_id: 'C001', decision: 'REJECTED' }, office.token).error.code, 'ALREADY_RESOLVED');
  assert.equal(app.post('submitClaim', proof, second.token).error.code, 'ITEM_UNAVAILABLE');
  const audit = app.post('getOfficeDashboard', {}, office.token).data;
  assert.equal(audit.items.find(item => item.item_id === found.item_id).status, 'CLAIMED');
  assert.equal(audit.claims.find(claim => claim.claim_id === 'C002').status, 'REJECTED');
  assert.equal(audit.claims.find(claim => claim.claim_id === 'C001').secret_identifying_detail, 'A silver star');
  assert.equal(app.post('getStudentDashboard', {}, first.token).data.counts.approved_claims, 1);
  assert.equal(app.post('markLostFound', { item_id: lost.item_id }, office.token).data.item.status, 'FOUND');
  assert.equal(app.post('markLostFound', { item_id: lost.item_id }, office.token).error.code, 'ITEM_UNAVAILABLE');

  const inventory = app.db.getSheetByName('Items');
  const firstCol = inventory.getRange(1, 1, inventory.getLastRow(), 1).getValues().flat();
  const expiryCol = inventory.getRange(1, 1, 1, 17).getValues()[0].indexOf('expires_at') + 1;
  inventory.getRange(firstCol.indexOf('#611') + 1, expiryCol, 1, 1).setValues([['2001-01-01T00:00:00.000Z']]);
  const feed = app.get('getPublicItems', { type: 'LOST' });
  assert.equal(feed.data.items.some(item => item.item_id === '#611'), false);
  const afterExpiry = app.post('getOfficeDashboard', {}, office.token).data;
  assert.equal(afterExpiry.items.find(item => item.item_id === '#611').status, 'CLOSED');
  assert.equal(afterExpiry.items.find(item => item.item_id === '#473').overdue, true);
});
