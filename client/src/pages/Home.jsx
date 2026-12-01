import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

const slug = (t) => (t || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '/';
const safe = (u) => (/^https?:\/\//i.test(u || '') ? u : null);

// Types the name once, then rotates through the roles.
function useTyper(name = '', roles = []) {
  const [n, setN] = useState('');
  const [r, setR] = useState('');
  const key = roles.join('|');
  useEffect(() => {
    let dead = false;
    const sleep = (ms) => new Promise((x) => setTimeout(x, ms));
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(name); setR(roles[0] || ''); return; }
    (async () => {
      for (let i = 1; i <= name.length && !dead; i++) { setN(name.slice(0, i)); await sleep(70); }
      let k = 0;
      while (!dead && roles.length) {
        const t = roles[k % roles.length];
        for (let i = 1; i <= t.length && !dead; i++) { setR(t.slice(0, i)); await sleep(38); }
        if (roles.length < 2) return;
        await sleep(1700);
        for (let i = t.length; i >= 0 && !dead; i--) { setR(t.slice(0, i)); await sleep(18); }
        k++;
      }
    })();
    return () => { dead = true; };
  }, [name, key]);
  return [n, r];
}

const safePhoto = (u) => (/^(\/|https?:\/\/)/i.test(u || '') ? u : '');

// Round photo: hacker pose first, click to flip to the professional one.
function Avatar({ hacker, pro, name }) {
  const [flipped, setFlipped] = useState(false);
  const [bad, setBad] = useState({});
  const initials = name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  const face = (key, src, alt, cls) => (
    <span className={'face ' + cls}>
      {src && !bad[key]
        ? <img src={src} alt={alt} onError={() => setBad((b) => ({ ...b, [key]: true }))} />
        : <i>{initials}</i>}
    </span>
  );
  return (
    <div className="av-wrap">
      <button type="button" className={'avatar' + (flipped ? ' flipped' : '')} onClick={() => setFlipped(!flipped)}
        aria-label={flipped ? 'Show hacker-style photo' : 'Show professional photo'}>
        {face('h', hacker, name + ' in a hacker-style pose', 'front')}
        {face('p', pro, name + ' professional photo', 'back')}
      </button>
      <span className="hint">{flipped ? 'professional mode' : 'click to flip'}</span>
    </div>
  );
}

const Prompt = ({ children }) => <p className="pr"><b>$ </b>{children}</p>;
const Links = ({ items }) => (
  <div className="row">
    {items.map(([url, label, outline]) => safe(url) && (
      <a key={label} className={'btn' + (outline ? ' o' : '')} href={url} target="_blank" rel="noopener noreferrer">{label}</a>
    ))}
  </div>
);

function Contact() {
  const [f, setF] = useState({ name: '', email: '', text: '' });
  const [state, setState] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  async function submit(e) {
    e.preventDefault();
    setState('sending');
    try { await api.sendMessage(f); setF({ name: '', email: '', text: '' }); setState('sent'); }
    catch (err) { setState('error:' + err.message); }
  }
  return (
    <form className="form" onSubmit={submit}>
      <label>Name<input required value={f.name} onChange={set('name')} /></label>
      <label>Email<input required type="email" value={f.email} onChange={set('email')} /></label>
      <label>Message<textarea required value={f.text} onChange={set('text')} /></label>
      <div className="row">
        <button className="btn s" disabled={state === 'sending'}>{state === 'sending' ? 'Sending...' : 'Send message'}</button>
        {state === 'sent' && <span className="ok" role="status" aria-live="polite">Message sent. Thanks!</span>}
        {state.startsWith('error') && <span className="err" role="alert">Could not send: {state.slice(6)}</span>}
      </div>
    </form>
  );
}

export default function Home() {
  const [p, setP] = useState(null);
  const [projects, setProjects] = useState([]);
  const [certs, setCerts] = useState([]);
  const [open, setOpen] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    Promise.all([api.profile(), api.projects(), api.certificates()])
      .then(([a, b, c]) => { setP(a); setProjects(b); setCerts(c); })
      .catch(() => setErr('Cannot reach the API. Start the server with npm run dev and check MONGO_URI in server/.env.'));
  }, []);
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && setOpen(null);
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);
  const [name, role] = useTyper(p?.name, p?.roles || []);

  if (err) return <main className="w"><section><p className="err">{err}</p></section></main>;
  if (!p) return <main className="w"><section><Prompt>loading<span className="cur" /></Prompt></section></main>;
  if (!p.name) return <main className="w"><section><p className="err">No profile yet. Run npm run seed in the project root, then refresh.</p></section></main>;

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <nav aria-label="Main navigation">
        <div className="w">
          <a className="lg" href="#top">~/{slug(p.name).replace('/', '')}</a>
          <div className="navl">
            <a href="#skills">skills</a><a href="#projects">projects</a><a href="#certs">certs</a><a href="#contact">contact</a>
          </div>
        </div>
      </nav>
      <main className="w" id="main-content">
        <section id="top">
          <Prompt>whoami</Prompt>
          <div className="hero">
          <Avatar hacker={safePhoto(p.photoHacker || '/hacker.jpg')} pro={safePhoto(p.photoPro || '/professional.jpg')} name={p.name} />
          <div className="hero-txt">
          <h1>{name}<span className="cur" /></h1>
          <p className="role">{role}</p>
          <div className="st"><span className="dot" />status: available for internships</div>
          <p className="abt">{p.about}</p>
          <div className="row">
            <Links items={[[p.github, 'github'], [p.linkedin, 'linkedin', 1]]} />
            {p.email && <a className="btn o" href={`mailto:${p.email}`}>email</a>}
          </div>
          </div>
          </div>
        </section>

        <section id="skills">
          <Prompt>ls skills/</Prompt>
          <h2 className="section-title">Tools I work with</h2>
          <div className="chips">{(p.skills || []).map((s) => <span className="chip" key={s}>{s}</span>)}</div>
        </section>

        <section id="projects">
          <Prompt>ls projects/</Prompt>
          <h2 className="section-title">Selected projects</h2>
          <div className="grid">
            {projects.map((x) => (
              <article className="card" key={x._id}>
                <h3>{slug(x.title)}</h3>
                <p>{x.desc}</p>
                <div className="chips">{(x.tech || []).map((t) => <span className="chip s" key={t}>{t}</span>)}</div>
                <Links items={[[x.live, 'live'], [x.github, 'github', 1]]} />
              </article>
            ))}
          </div>
        </section>

        {!!(certs.length || p.certs?.length) && (
          <section id="certs">
            <Prompt>ls certificates/</Prompt>
            <h2 className="section-title">Learning &amp; certificates</h2>
            {certs.length ? (
              <div className="grid">
                {certs.map((c) => (
                  <article className="card" key={c._id}>
                    {c.image && (
                      <button type="button" className="thumb" onClick={() => setOpen(c)} aria-label={`View ${c.title} certificate`}>
                        <img src={c.image} alt={c.title} loading="lazy" />
                      </button>
                    )}
                    <h3>{c.title}</h3>
                    <p className="mut">{[c.issuer, c.date].filter(Boolean).join(' | ')}</p>
                  </article>
                ))}
              </div>
            ) : <ul>{p.certs.map((c) => <li key={c}>{c}</li>)}</ul>}
          </section>
        )}
        {open && (
          <div className="lb" role="dialog" aria-modal="true" aria-label={open.title} onClick={() => setOpen(null)}>
            <img src={open.image} alt={open.title} onClick={(e) => e.stopPropagation()} />
            <p className="mut">{open.title} (click anywhere or press Esc to close)</p>
          </div>
        )}

        <section id="contact">
          <Prompt>contact --open</Prompt>
          <h2 className="section-title">Let’s build something</h2>
          <Contact />
        </section>
        <footer>© {p.name} | exit 0 | <Link to="/admin">admin</Link></footer>
      </main>
    </>
  );
}
