import { useEffect, useState } from 'react';
import api from './api';
import './App.css';

const SERVER_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:5002/api').replace(/\/api\/?$/, '');

export default function App() {
  const [url, setUrl] = useState('');
  const [links, setLinks] = useState([]);
  const [error, setError] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  const loadLinks = async () => {
    const { data } = await api.get('/links');
    setLinks(data);
  };

  useEffect(() => {
    loadLinks();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/links', { url });
      setUrl('');
      loadLinks();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to shorten URL');
    }
  };

  const copyToClipboard = (id, code) => {
    navigator.clipboard.writeText(`${SERVER_ORIGIN}/${code}`);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="page">
      <h1>LinkSnap</h1>
      <p className="subtitle">Shorten any URL and track its clicks</p>

      <form className="shorten-form" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="https://example.com/your-long-url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <button type="submit">Shorten</button>
      </form>
      {error && <p className="error">{error}</p>}

      <table className="links-table">
        <thead>
          <tr>
            <th>Short Link</th>
            <th>Original URL</th>
            <th>Clicks</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {links.map((link) => (
            <tr key={link.id}>
              <td>
                <a href={`${SERVER_ORIGIN}/${link.short_code}`} target="_blank" rel="noreferrer">
                  {SERVER_ORIGIN.replace(/^https?:\/\//, '')}/{link.short_code}
                </a>
              </td>
              <td className="original-url" title={link.original_url}>
                {link.original_url}
              </td>
              <td>{link.click_count}</td>
              <td>
                <button onClick={() => copyToClipboard(link.id, link.short_code)}>
                  {copiedId === link.id ? 'Copied!' : 'Copy'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
