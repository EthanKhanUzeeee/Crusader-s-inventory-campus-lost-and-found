import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { apiConfigured, getPublic } from './api.js';
import { useSession } from './session.jsx';
import { Alert, Badge, CATEGORIES, ItemPhoto, Stats, Status, formatTime, hasItemPhoto, itemPath, useLoad } from './ui.jsx';

function ItemCard({ item }) {
  const found = item.type === 'FOUND';
  const action = item.status === 'UNCLAIMED' ? 'Claim' : item.status === 'SEARCHING' ? 'I found it' : 'View item';
  const url = item.status === 'SEARCHING' ? '/report/found?related=' + encodeURIComponent(item.item_id) : itemPath(item.item_id);
  return (
    <article className="item-card">
      <ItemPhoto item={item} renderBadges={overPhoto => (
        <div className={overPhoto ? 'card-badges card-badges-over-photo' : 'card-badges'}>
          <Badge tone="id">{item.item_id}</Badge><Badge>{item.status}</Badge>
        </div>
      )} />
      <div className="card-details">
        <h2><Link to={itemPath(item.item_id)}>{item.item_name}</Link></h2>
        <p>{found ? 'Found at ' : 'Last seen at '}{item.location}{['UNCLAIMED', 'SEARCHING'].includes(item.status) && ' • ' + (item.overdue ? 'Overdue' : item.days_left + 'd left')}</p>
        <span className="item-category">{item.category}</span>
        <div className="card-footer">
          <span>{item.created_at && 'Added ' + formatTime(item.created_at)}</span>
          <Link to={url} className="button button-small" aria-label={action + ' ' + item.item_name}>{action}</Link>
        </div>
      </div>
    </article>
  );
}

export function Home() {
  const { user } = useSession();
  const location = useLocation();
  const [type, setType] = useState('FOUND');
  const [sort, setSort] = useState('newest');
  const [category, setCategory] = useState('');
  const [keyword, setKeyword] = useState('');
  const [query, setQuery] = useState('');
  const load = useLoad(signal => getPublic('getPublicItems', { type, sort, category, keyword: query }, signal), [type, sort, category, query]);
  useEffect(() => {
    const debounce = setTimeout(() => setQuery(keyword.trim()), 250);
    return () => clearTimeout(debounce);
  }, [keyword]);
  useEffect(() => {
    if (location.hash === '#browse') document.getElementById('browse')?.scrollIntoView({ block: 'start' });
  }, [location.key, location.hash]);

  const stats = load.data?.stats;
  const itemsWithPhotos = load.data?.items.filter(hasItemPhoto) ?? [];
  const filtered = Boolean(category || query);
  return (
    <main className="page-width home">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <p className="hero-greeting">{user ? 'Hi, ' + user.username.toUpperCase() + '!' : 'Crusader’s Inventory'}</p>
          <h1 id="hero-title">Finders Keepers?<br />Not Today.</h1>
          <p className="hero-caption">From missing EarPods to forgotten hoodies, check our campus feed before retracing your steps.</p>
          <div className="flex flex-wrap gap-3">
            <Link className="button button-small" to="/report/lost">Lost an item</Link>
            <Link className="button button-secondary button-small" to="/report/found">Found an item</Link>
          </div>
        </div>
        <img className="hero-art" src="/assets/knight-hero.png" alt="Crusader knight with a pile of campus belongings" />
      </section>
      <Stats values={[['Turned in', stats?.turned_in], ['Reunited', stats?.reunited], ['Unclaimed', stats?.unclaimed]]} />
      <section id="browse" aria-label="Browse campus items" className="feed-section">
        <div className="filters">
          <label className="filter-select"><span>Time added</span>
            <select value={sort} onChange={e => setSort(e.target.value)}>
              <option value="newest">Newest first</option><option value="oldest">Oldest first</option>
            </select>
          </label>
          <label className="filter-select"><span>Item type</span>
            <select value={category} onChange={e => setCategory(e.target.value)}>
              <option value="">All types</option>{CATEGORIES.map(name => <option key={name}>{name}</option>)}
            </select>
          </label>
          <div className="segmented" role="group" aria-label="Item reporting type">
            {['LOST', 'FOUND'].map(value => <button type="button" key={value} aria-pressed={type === value} onClick={() => setType(value)}>
              {value === 'FOUND' ? 'Found' : 'Lost'}
            </button>)}
          </div>
          <label className="search-field"><span className="sr-only">Search campus items</span>
            <input type="search" value={keyword} onChange={e => setKeyword(e.target.value)} placeholder="Search campus items" maxLength={160} />
          </label>
        </div>
        {load.loading && <Status>Loading campus items…</Status>}
        <Alert>{load.error && (apiConfigured ? load.error : 'Connect the Apps Script web app to load campus items.')}</Alert>
        {load.data && (itemsWithPhotos.length
          ? <div className="item-grid">{itemsWithPhotos.map(item => <ItemCard key={item.item_id} item={item} />)}</div>
          : <div className="empty panel"><h2>No {type.toLowerCase()} items with photos{filtered ? ' match' : ''}</h2>
            {filtered && <p>Try a different item type or search term.</p>}
            {(category || keyword) && <button className="button button-secondary button-small" onClick={() => { setCategory(''); setKeyword(''); setQuery(''); }}>Clear filters</button>}
          </div>)}
      </section>
    </main>
  );
}
