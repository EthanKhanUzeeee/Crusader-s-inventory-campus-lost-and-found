import { useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSession } from './session.jsx';

export const CATEGORIES = ['Water bottle', 'Electronics', 'School supplies', 'Clothing', 'Bags', 'Accessories', 'Other'];

export function Nav() {
  const { user } = useSession();
  const office = user?.role === 'OFFICE';
  return (
    <nav className="nav page-width" aria-label={office ? 'Office navigation' : 'Main navigation'}>
      <Link to={office ? '/office' : '/home'} className="nav-home">Home</Link>
      <Link to={office ? '/office?tab=inventory' : '/home#browse'}>Browse</Link>
      <Link to="/about">About us</Link>
      <Link to={office ? '/office' : user ? '/profile' : '/login'} className="nav-account">
        <span className="avatar" aria-hidden="true">{(user?.username || 'S').slice(0, 1).toUpperCase()}</span>
        <span>{office ? 'Office' : user?.username || 'Sign in'}</span>
      </Link>
    </nav>
  );
}

export function PageHeading({ title, description, action }) {
  return (
    <header className="page-heading">
      <div><h1>{title}</h1>{description && <p>{description}</p>}</div>
      {action}
    </header>
  );
}

export function Field({ label, hint, children, name, ...props }) {
  const id = useId();
  const inputProps = { id, name, 'aria-describedby': hint ? id + '-hint' : undefined, ...props };
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && <p className="field-hint" id={id + '-hint'}>{hint}</p>}
      {children ? children(inputProps) : <input {...inputProps} />}
    </div>
  );
}

export function Badge({ children, tone }) {
  const name = (tone || String(children)).toLowerCase();
  return <span className={'badge badge-' + name}>{children}</span>;
}

export function Alert({ children }) {
  if (!children) return null;
  return <p className="alert" role="alert">{children}</p>;
}

export function Status({ children }) {
  return <p className="status-message" role="status">{children}</p>;
}

export function Stats({ values, className = '' }) {
  return <dl className={'stats ' + className}>{values.map(([label, value]) => (
    <div key={label}><dt>{label}</dt><dd>{value ?? '—'}</dd></div>
  ))}</dl>;
}

export function Button({ children, secondary, danger, className = '', ...props }) {
  return <button className={'button ' + (danger ? 'button-danger ' : secondary ? 'button-secondary ' : '') + className} {...props}>{children}</button>;
}

function itemPhotoSource(item) {
  return [item.image_preview_url, item.image_url].find(url => typeof url === 'string' &&
    (/^\/assets\/[\w.-]+$/.test(url) || /^https:\/\/(?:drive\.google\.com|[\w.-]+\.googleusercontent\.com)\//.test(url)));
}

export function hasItemPhoto(item) { return Boolean(itemPhotoSource(item)); }

export function ItemPhoto({ item, detail = false, renderBadges }) {
  const source = detail && item.image_url === '/assets/sample-bottle-card.png'
    ? '/assets/sample-bottle-detail.png' : itemPhotoSource(item);
  const [failed, setFailed] = useState('');
  const driveLink = /^https:\/\/drive\.google\.com\//.test(item.image_url || '') ? item.image_url : null;
  if (!source || failed === source) {
    return <>{renderBadges?.(false)}{driveLink && (
      <a className="text-link item-photo-link" href={driveLink} target="_blank" rel="noreferrer">Open item photo</a>
    )}</>;
  }
  return (
    <div className={'item-photo' + (detail ? ' item-photo-detail' : '')}>
      <img src={source} alt={item.item_name} loading={detail ? 'eager' : 'lazy'} onError={() => setFailed(source)} />
      {renderBadges?.(true)}
    </div>
  );
}

async function compressedImage(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Select a JPEG, PNG, or WebP image.');
  if (file.size > 18 * 1024 * 1024) throw new Error('Choose an original image under 18 MB.');
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (!image.naturalWidth || !image.naturalHeight) throw new Error('The file is not a readable image.');
    const scale = Math.min(1, 1400 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Image compression is unavailable in this browser.');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    for (const quality of [0.86, 0.7, 0.5, 0.32]) {
      const data = canvas.toDataURL('image/jpeg', quality);
      const base64 = data.split(',')[1];
      if (base64 && Math.ceil(base64.length * 0.75) <= 740 * 1024) {
        return { base64, mime_type: 'image/jpeg', src: data, filename: file.name };
      }
    }
    throw new Error('This photo is too large after compression. Try a smaller image.');
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function PhotoField({ title = 'Upload an item photo', button = 'Choose photo', compact = false, onChange, onBusy }) {
  const id = useId();
  const [photo, setPhoto] = useState(null);
  const [issue, setIssue] = useState('');
  const [busy, setBusy] = useState(false);
  async function choose(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setIssue('');
    setBusy(true);
    onBusy?.(true);
    try {
      const next = await compressedImage(file);
      setPhoto(next);
      onChange({ base64: next.base64, mime_type: next.mime_type });
    } catch (error) {
      setIssue(error.message || 'Could not open this image.');
    } finally {
      setBusy(false);
      onBusy?.(false);
    }
  }

  return (
    <div className={compact ? 'photo-compact' : 'photo-upload'}>
      <input className="sr-only" id={id} type="file" accept="image/jpeg,image/png,image/webp" onChange={choose} disabled={busy} />
      {!compact && (photo
        ? <img src={photo.src} alt="Photo preview" className="upload-preview" />
        : <><strong>{title}</strong><span>JPG, PNG, or WebP</span></>)}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <label className="button button-secondary button-small file-label" htmlFor={id}>
          {busy ? 'Preparing…' : photo ? 'Replace photo' : button}
        </label>
        {photo && <button type="button" className="text-link" onClick={() => { setPhoto(null); onChange(null); setIssue(''); }}>Remove</button>}
      </div>
      {photo && <span className="photo-filename">{photo.filename}</span>}
      <Alert>{issue}</Alert>
    </div>
  );
}

export function useLoad(loader, dependencies) {
  const [state, setState] = useState({ data: null, error: '', loading: true });
  useEffect(() => {
    const controller = new AbortController();
    setState({ data: null, error: '', loading: true });
    loader(controller.signal).then(data => {
      if (!controller.signal.aborted) setState({ data, error: '', loading: false });
    }).catch(error => {
      if (!controller.signal.aborted) setState({ data: null, error: error.message, loading: false });
    });
    return () => controller.abort();
    // The caller declares the values which change the resource, rather than the closure identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);
  return state;
}

export function formatDate(value, fallback = '—') {
  const time = new Date(value);
  return value && !Number.isNaN(time.getTime())
    ? new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' }).format(time) : fallback;
}

export function formatTime(value) {
  const time = new Date(value);
  return value && !Number.isNaN(time.getTime())
    ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(time) : '';
}

export function itemPath(id) { return '/items/' + encodeURIComponent(id); }
