import { useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { getPublic } from './api.js';
import { useSession } from './session.jsx';
import { Alert, Badge, Button, CATEGORIES, Field, ItemPhoto, PageHeading, PhotoField, Status, useLoad } from './ui.jsx';

export function ReportPage({ found }) {
  const { request } = useSession();
  const location = useLocation();
  const related = new URLSearchParams(location.search).get('related');
  const [image, setImage] = useState(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [item, setItem] = useState(null);
  const label = found ? 'Found an item' : 'Report lost item';

  async function submit(event) {
    event.preventDefault();
    if (pending || photoBusy) return;
    setPending(true);
    setError('');
    try {
      const data = Object.fromEntries(new FormData(event.currentTarget));
      const result = await request(found ? 'turnInFoundItem' : 'reportLostItem', { ...data, image });
      setItem(result.item);
    } catch (issue) {
      setError(issue.message);
    } finally {
      setPending(false);
    }
  }

  if (item) return <Success title={found ? 'Found report submitted' : 'Lost report submitted'} reference={item.item_id}
    status={item.status} message={found ? 'The item is listed for the 60-day holding window.' : 'Your lost report is active for up to 30 days.'}
    to="/profile" action="My Reports" />;

  return (
    <main className="page-width page-content">
      <PageHeading title={label} description={found ? 'Share enough detail for the owner to recognize their item.' : 'Describe the item and where you last saw it.'} />
      {found && related && /^#\d{3,}$/.test(related) && <p className="related-note">Found a possible match for lost report {related}? Use this form to turn it in.</p>}
      <form className="two-column report-columns" onSubmit={submit}>
        <section className="panel panel-per form-panel" aria-label="Report details">
          <Field label="Item Name" name="item_name" placeholder={found ? 'e.g. Blue water bottle' : 'e.g. Navy hoodie'} maxLength={100} required />
          <Field label="Category" name="category" required>{props => <select defaultValue="" {...props}>
            <option value="" disabled>Select a category</option>{CATEGORIES.map(category => <option key={category}>{category}</option>)}
          </select>}</Field>
          <Field label={found ? 'Found Location' : 'Last Seen Location'} name="location" placeholder={found ? 'e.g. Main Library' : 'e.g. Science Building'} maxLength={150} required />
          <Field label={found ? 'Public Details' : 'Specific Details'} name="public_details" required maxLength={1200}>
            {props => <textarea {...props} rows={3} placeholder={found ? 'Describe the item using details that can be shared.' : 'Describe the color, brand, and where you last saw it.'} />}
          </Field>
          {found && <Field label="Secret Identifying Details" name="secret_identifying_detail" hint="Hidden from public search—used to verify claims" required maxLength={1500}>
            {props => <textarea {...props} rows={4} placeholder="e.g. A sticker, engraving, or unique mark" />}
          </Field>}
        </section>
        <section className="report-side" aria-label="Photo and submission">
          <div className="panel panel-per upload-panel">
            <h2>Photo Upload</h2>
            <PhotoField title={found ? 'Upload an item photo' : 'Upload a reference photo'} onChange={setImage} onBusy={setPhotoBusy} />
            <div className="panel holding-panel">
              <Badge>{found ? 'UNCLAIMED' : 'SEARCHING'}</Badge>
              <h3>{found ? '60-day holding window' : '30-day searching window'}</h3>
              <p>{found ? 'The office holds found items for up to 60 days.' : 'Your lost report stays active for up to 30 days.'}</p>
            </div>
          </div>
          <Alert>{error}</Alert>
          <Button type="submit" disabled={pending || photoBusy}>{pending ? 'SUBMITTING…' : 'SUBMIT'}</Button>
        </section>
      </form>
    </main>
  );
}

export function ItemPage() {
  const { itemId } = useParams();
  const { user, request } = useSession();
  const load = useLoad(signal => getPublic('getPublicItem', { item_id: itemId }, signal), [itemId]);
  const [image, setImage] = useState(null);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [claim, setClaim] = useState(null);

  async function submit(event) {
    event.preventDefault();
    if (pending || photoBusy) return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setPending(true);
    setError('');
    try { setClaim((await request('submitClaim', { ...data, item_id: itemId, image })).claim); }
    catch (issue) { setError(issue.message); }
    finally { setPending(false); }
  }

  if (claim) return <Success title="Claim submitted" reference={claim.claim_id} status={claim.status}
    message="The office will compare your proof with the item’s private details. Follow the decision in your profile."
    to="/profile?tab=claims" action="View my claims" />;

  const item = load.data?.item;
  const claimable = item?.type === 'FOUND' && item.status === 'UNCLAIMED';
  return (
    <main className="page-width page-content">
      <Link to="/home#browse" className="text-link">‹ Back to items</Link>
      <PageHeading title="Item details" description="Review the public listing before sending any proof to the office." />
      {load.loading && <Status>Loading item…</Status>}
      <Alert>{load.error}</Alert>
      {item && <div className="two-column claim-columns">
        <section className="panel item-detail">
          <ItemPhoto item={item} detail />
          <div className="flex flex-wrap items-center gap-3"><Badge tone="id">{item.item_id}</Badge><Badge>{item.status}</Badge></div>
          <h2>{item.item_name}</h2>
          <strong>{item.type === 'FOUND' ? 'Found at ' : 'Last seen at '}{item.location}
            {['UNCLAIMED', 'SEARCHING'].includes(item.status) && ' • ' + (item.overdue ? 'Overdue' : item.days_left + 'd left')}</strong>
          <p>Category: {item.category}</p>
          <hr />
          <h3>Public details</h3>
          <p>{item.public_details}</p>
        </section>
        {claimable && <section className="panel panel-per proof-panel">
          <h2>Submit Proof of Ownership</h2>
          <p>Tell the office how you can identify the item. Your proof goes directly to staff.</p>
          {user?.role === 'STUDENT' ? <form onSubmit={submit}>
            <Field label="Proof of ownership" name="proof_of_ownership" maxLength={1500} required>
              {props => <textarea {...props} rows={4} placeholder="Describe a unique mark or another detail only the owner would know." />}
            </Field>
            <Field label="Contact Number" name="contact_number" type="tel" maxLength={32} defaultValue={user.contact_number} required />
            <div className="field">
              <strong>Supporting photo (optional)</strong>
              <PhotoField compact button="Attach photo" onChange={setImage} onBusy={setPhotoBusy} />
            </div>
            <Alert>{error}</Alert>
            <Button type="submit" disabled={pending || photoBusy}>{pending ? 'Submitting…' : 'Submit claim'}</Button>
            <p className="field-hint">You can track the status of your claim in your profile.</p>
          </form> : !user && <Link to="/login" state={{ from: locationPath(itemId) }} className="button">Sign in to claim</Link>}
        </section>}
      </div>}
    </main>
  );
}

function locationPath(id) { return '/items/' + encodeURIComponent(id); }

function Success({ title, reference, status, message, to, action }) {
  return (
    <main className="page-width confirmation">
      <section className="panel" role="status">
        <h1>{title}</h1>
        <p className="confirmation-reference">{reference} - {status}</p>
        <p>{message}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link className="button" to={to}>{action}</Link>
          <Link className="button button-secondary" to="/home#browse">Back to items</Link>
        </div>
      </section>
    </main>
  );
}
