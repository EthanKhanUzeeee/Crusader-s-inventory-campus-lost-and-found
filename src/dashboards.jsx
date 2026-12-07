import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSession } from './session.jsx';
import { Alert, Badge, Button, PageHeading, Stats, Status, formatDate, itemPath, useLoad } from './ui.jsx';

function Tabs({ active, options, setTab }) {
  return <div className="tabs" role="group" aria-label="Dashboard view">
    {options.map(([id, name]) => <Button key={id} type="button" secondary={active !== id} aria-pressed={active === id}
      onClick={() => setTab(id)}>{name}</Button>)}
  </div>;
}

function SignOut() {
  const { signOut } = useSession();
  return <Link to="/login" className="text-link" onClick={signOut}>Sign out</Link>;
}

export function StudentDashboard() {
  const { user, request } = useSession();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'claims' ? 'claims' : 'reports';
  const { data, loading, error } = useLoad(signal => request('getStudentDashboard', {}, signal), [user.user_id]);
  const profile = data?.user || user;
  const list = tab === 'claims' ? data?.claims : data?.reports;
  return (
    <main className="page-width page-content">
      <PageHeading title="Student profile" description="Manage your reports and track the claims you’ve submitted." action={<SignOut />} />
      <section className="panel profile-header">
        <div className="avatar profile-avatar" aria-hidden="true">{profile.username[0].toUpperCase()}</div>
        <div className="profile-identity">
          <h2>{profile.username}</h2>
          <dl className="profile-details">
            <div><dt>Student ID</dt><dd>{profile.student_id}</dd></div>
            <div><dt>School Gmail</dt><dd>{profile.school_gmail}</dd></div>
            <div><dt>Contact Number</dt><dd>{profile.contact_number}</dd></div>
          </dl>
        </div>
      </section>
      <Stats className="profile-stats" values={[
        ['My Reports', data?.counts.reports],
        ['Pending Claims', data?.counts.pending_claims],
        ['Approved Claims', data?.counts.approved_claims],
      ]} />
      <section className="panel tracking-panel">
        <Tabs active={tab} options={[['reports', 'My Reports'], ['claims', 'My Claims']]} setTab={id => setParams({ tab: id })} />
        <h2>{tab === 'claims' ? 'Ownership claims' : 'Submitted reports'}</h2>
        {loading && <Status>Loading your history…</Status>}
        <Alert>{error}</Alert>
        {list?.length === 0 && <p className="status-message">{tab === 'claims' ? 'You haven’t submitted any claims yet.' : 'You haven’t submitted any reports yet.'}</p>}
        <ul>{list?.map(item => {
          const reference = item.claim_id || item.item_id;
          const summary = tab === 'claims' ? item.location : (item.type === 'LOST' ? 'Lost report' : 'Found report') + ' • ' + item.location;
          const status = { APPROVED: 'Ready for pickup', PENDING: 'In review', REJECTED: 'Decision recorded', CLAIMED: 'Ownership verified', FOUND: 'Located', CLOSED: 'Window ended' }[item.status];
          return <li className="tracking-row" key={reference}>
            <div><strong>{item.status === 'CLOSED' ? item.item_name : <Link to={itemPath(item.item_id)}>{item.item_name}</Link>}</strong><p>{summary}</p></div>
            <span className="reference">{reference}</span>
            <Badge>{item.status}</Badge>
            <span className="muted">{status || (item.overdue ? 'Overdue' : item.days_left + 'd left')}</span>
          </li>;
        })}</ul>
      </section>
    </main>
  );
}

export function OfficeDashboard() {
  const { user, request } = useSession();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'inventory' ? 'inventory' : 'verification';
  const [version, setVersion] = useState(0);
  const [selected, setSelected] = useState('');
  const [task, setTask] = useState('');
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [evidence, setEvidence] = useState(null);
  const load = useLoad(signal => request('getOfficeDashboard', {}, signal), [user.user_id, version]);
  const claims = load.data?.claims || [];
  const claim = claims.find(row => row.claim_id === selected) || claims.find(row => row.status === 'PENDING') || claims[0];
  const pendingCount = claims.filter(row => row.status === 'PENDING').length;

  async function perform(action, fields, onSuccess) {
    if (task) return;
    setTask(action);
    setError('');
    setFeedback('');
    try { onSuccess(await request(action, fields)); }
    catch (issue) { setError(issue.message); }
    finally { setTask(''); }
  }

  function decide(decision) {
    perform('decideClaim', { claim_id: claim.claim_id, decision }, ({ claim: completed }) => {
      setSelected(completed.claim_id);
      setFeedback(completed.claim_id + ' ' + completed.status.toLowerCase() + '.');
      setVersion(v => v + 1);
    });
  }

  function selectClaim(id) {
    setSelected(id);
    setError('');
    setFeedback('');
    setEvidence(null);
  }

  return (
    <main className="page-width page-content office">
      <PageHeading title="Office dashboard" description="Review ownership claims and manage the campus lost-and-found inventory." action={<SignOut />} />
      <Tabs active={tab} options={[['verification', 'Claim Verification'], ['inventory', 'Inventory & Overdue Monitor']]}
        setTab={id => { setParams({ tab: id }); setFeedback(''); setError(''); }} />
      {load.loading && <Status>Loading office records…</Status>}
      <Alert>{load.error || error}</Alert>
      {feedback && <Status>{feedback}</Status>}
      {load.data && (tab === 'verification' ? <>
        <div className="queue-control">
          <label htmlFor="claim-queue">Claim queue</label>
          <span className="muted">{pendingCount} pending</span>
          {claim && <select id="claim-queue" value={claim.claim_id} onChange={e => selectClaim(e.target.value)} disabled={Boolean(task)}>
            {claims.map(row => <option key={row.claim_id} value={row.claim_id}>{row.claim_id} · {row.item_name} · {row.status}</option>)}
          </select>}
        </div>
        {claim ? <>
          <div className="panel selected-claim">
            <div><h2>{claim.claim_id} · {claim.item_name}</h2><p>{claim.student_name} • Item {claim.item_id} • {claim.location}</p></div>
            <Badge>{claim.status}</Badge>
          </div>
          <div className="two-column evidence-columns">
            <section className="panel evidence-card">
              <h2>Student’s submitted proof</h2>
              <p>Submitted by {claim.student_name}{claim.contact_number && ' · ' + claim.contact_number}</p>
              <div className="evidence-copy">{claim.proof_of_ownership}</div>
              {claim.has_evidence && (evidence?.id === claim.claim_id
                ? <img className="evidence-photo" alt="Photo submitted as ownership evidence" src={evidence.src} />
                : <Button secondary type="button" disabled={Boolean(task)} onClick={() =>
                  perform('getClaimEvidence', { claim_id: claim.claim_id }, photo => {
                    if (['image/jpeg', 'image/png', 'image/webp'].includes(photo.mime_type)) {
                      setEvidence({ id: claim.claim_id, src: 'data:' + photo.mime_type + ';base64,' + photo.base64 });
                    }
                  })}>View supporting photo</Button>)}
            </section>
            <section className="panel panel-per evidence-card">
              <h2>Secret Identifying Detail</h2><p>Private · Visible to office staff</p>
              <div className="evidence-copy">{claim.secret_identifying_detail || 'No private detail was recorded.'}</div>
            </section>
          </div>
          <section className="panel decision-panel">
            <div><h2>{claim.status === 'PENDING' ? 'Record a decision' : 'Decision recorded'}</h2>
              <p>{claim.status === 'PENDING' ? 'Check that the submitted proof matches the item’s private detail.'
                : [claim.resolved_by, formatDate(claim.resolved_at, ''), claim.resolution === 'ANOTHER_CLAIM_APPROVED' ? 'Another claim was approved' : ''].filter(Boolean).join(' · ')}</p></div>
            {claim.status === 'PENDING' && <div className="flex flex-wrap items-center gap-2">
              <Button secondary type="button" disabled={Boolean(task)} onClick={() =>
                perform('checkClaimMatch', { claim_id: claim.claim_id }, result => setFeedback(result.matches
                  ? 'The normalized proof matches the private detail. Review it before recording a decision.'
                  : 'The normalized text differs. Review both descriptions manually.'))}>Auto-match check</Button>
              <Button danger type="button" disabled={Boolean(task)} onClick={() => decide('REJECTED')}>Reject</Button>
              <Button type="button" disabled={Boolean(task)} onClick={() => decide('APPROVED')}>Approve</Button>
            </div>}
          </section>
        </> : <div className="panel empty"><h2>No ownership claims yet</h2><p>Student claims will appear here after submission.</p></div>}
      </> : <Inventory items={load.data.items} busy={Boolean(task)} markFound={item =>
        perform('markLostFound', { item_id: item.item_id }, () => {
          setFeedback(item.item_id + ' marked as found.');
          setVersion(v => v + 1);
        })} />)}
    </main>
  );
}

function Inventory({ items, busy, markFound }) {
  const count = items.filter(item => item.overdue).length;
  return (
    <section aria-labelledby="inventory-heading">
      <div className="inventory-heading">
        <div><h2 id="inventory-heading">Inventory &amp; overdue monitor</h2>
          <p>Lost reports search for 30 days. Found items are held for 60 days.</p></div>
        {count > 0 && <Badge tone="overdue">{count} overdue</Badge>}
      </div>
      <div className="panel inventory-table-wrap" tabIndex={0} role="region" aria-label="Inventory table">
        <table className="inventory-table">
          <thead><tr>{['ID', 'Item', 'Type / window', 'Status', 'Due date', 'Overdue', 'Action'].map(label =>
            <th key={label} scope="col">{label}</th>)}</tr></thead>
          <tbody>
            {items.map(item => (
              <tr key={item.item_id}>
                <td className="reference">{item.item_id}</td>
                <th scope="row"><strong>{item.item_name}</strong>{item.resolved_by && <small>{item.resolved_by} · {formatDate(item.resolved_at)}</small>}</th>
                <td>{item.type === 'LOST' ? 'Lost' : 'Found'} · {item.holding_days} days</td>
                <td><Badge>{item.status}</Badge></td>
                <td>{formatDate(item.expires_at)}</td>
                <td>{item.overdue ? <Badge>OVERDUE</Badge> : '—'}</td>
                <td>{item.type === 'LOST' && item.status === 'SEARCHING'
                  ? <Button className="button-small" type="button" disabled={busy} onClick={() => markFound(item)}>Mark as Found</Button> : '—'}</td>
              </tr>
            ))}
            {!items.length && <tr><td colSpan={7}>No items in inventory.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
