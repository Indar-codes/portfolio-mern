import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';

const split = (s, sep = ',') => s.split(sep).map((x) => x.trim()).filter(Boolean);
const Field = ({ label, value, onChange, area }) => (
  <label>{label}{area
    ? <textarea value={value || ''} onChange={(e) => onChange(e.target.value)} />
    : <input value={value || ''} onChange={(e) => onChange(e.target.value)} />}
  </label>
);

export default function Admin() {
  const [authed, setAuthed] = useState(!!localStorage.getItem('token'));
  const [pw, setPw] = useState('');
  const [err, setErr] = useState('');
  async function login(e) {
    e.preventDefault();
    try { const { token } = await api.login(pw); localStorage.setItem('token', token); setAuthed(true); setErr(''); }
    catch (x) { setErr(x.message); }
  }
  if (!authed) return (
    <main className="w"><section>
      <p className="pr"><b>$ </b>sudo login</p>
      <form className="form" onSubmit={login}>
        <label>Admin password<input type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus /></label>
        <div className="row"><button className="btn s">Log in</button><Link className="btn o" to="/">Back to site</Link></div>
        {err && <p className="err" role="alert">{err}</p>}
      </form>
    </section></main>
  );
  return <Editor onLogout={() => { localStorage.removeItem('token'); setAuthed(false); }} />;
}

function Editor({ onLogout }) {
  const [p, setP] = useState(null);
  const [projects, setProjects] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [msgs, setMsgs] = useState([]);
  const [note, setNote] = useState('');
  const flash = (t) => { setNote(t); setTimeout(() => setNote(''), 2500); };

  async function load() {
    try {
      const [pr, pj, cs, ms] = await Promise.all([api.profile(), api.projects(), api.certificates(), api.messages()]);
      setP({ ...pr, roles: (pr.roles || []).join(' | '), skills: (pr.skills || []).join(', '), certs: (pr.certs || []).join('\n') });
      setProjects(pj.map((x) => ({ ...x, tech: (x.tech || []).join(', ') })));
      setCertificates(cs);
      setMsgs(ms);
    } catch (e) { e.message === 'Login required' ? onLogout() : flash(e.message); }
  }
  useEffect(() => { load(); }, []);

  const setProj = (id, k, v) => setProjects((ps) => ps.map((x) => (x._id === id ? { ...x, [k]: v } : x)));
  const run = (fn, ok) => async () => { try { await fn(); flash(ok); } catch (e) { flash(e.message); } };

  const saveProfile = run(() => api.saveProfile({
    name: p.name, about: p.about, photoHacker: p.photoHacker, photoPro: p.photoPro, email: p.email, github: p.github, linkedin: p.linkedin,
    roles: split(p.roles, '|'), skills: split(p.skills), certs: split(p.certs, '\n'),
  }), 'Profile saved');
  const saveProject = (x) => run(() => api.saveProject(x._id, {
    title: x.title, desc: x.desc, live: x.live, github: x.github, tech: split(x.tech),
  }), 'Project saved');
  const addProject = run(async () => { await api.addProject({ title: 'New project' }); await load(); }, 'Project added');
  const delProject = (x) => run(async () => { if (confirm(`Delete "${x.title}"?`)) { await api.delProject(x._id); await load(); } }, 'Done');
  const setCert = (id, key, value) => setCertificates((items) => items.map((item) => item._id === id ? { ...item, [key]: value } : item));
  const saveCertificate = (item) => run(() => api.saveCert(item._id, {
    title: item.title, issuer: item.issuer, date: item.date, image: item.image,
  }), 'Certificate saved');
  const uploadCertificateImage = (id, event) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      flash('Choose a JPG, PNG, or WebP image.');
      input.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      flash('Image must be 5 MB or smaller.');
      input.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCert(id, 'image', reader.result);
        flash('Photo added. Save the certificate to publish it.');
      }
      input.value = '';
    };
    reader.onerror = () => { flash('Could not read that image. Try another file.'); input.value = ''; };
    reader.readAsDataURL(file);
  };
  const addCertificate = run(async () => { await api.addCert({ title: 'New certificate' }); await load(); }, 'Certificate added');
  const delCertificate = (item) => run(async () => { if (confirm(`Delete “${item.title}”?`)) { await api.delCert(item._id); await load(); } }, 'Certificate deleted');

  if (!p) return <main className="w"><section><p className="pr"><b>$ </b>loading<span className="cur" /></p></section></main>;
  return (
    <main className="w">
      <section>
        <p className="pr"><b>$ </b>edit portfolio</p>
        <h1 className="admin-title">Portfolio studio</h1>
        <div className="row"><Link className="btn o" to="/">View site</Link><button className="btn o" onClick={onLogout}>Log out</button></div>
        {note && <p className="ok" role="status" aria-live="polite">{note}</p>}
      </section>

      <section className="form">
        <p className="pr"><b>$ </b>profile</p>
        <h2 className="section-title">Profile details</h2>
        <Field label="Name" value={p.name} onChange={(v) => setP({ ...p, name: v })} />
        <Field label="Roles (separate with |, they rotate in the hero)" value={p.roles} onChange={(v) => setP({ ...p, roles: v })} />
        <Field area label="About" value={p.about} onChange={(v) => setP({ ...p, about: v })} />
        <Field label="Email" value={p.email} onChange={(v) => setP({ ...p, email: v })} />
        <Field label="Hacker photo (path like /hacker.jpg or a full https link)" value={p.photoHacker} onChange={(v) => setP({ ...p, photoHacker: v })} />
        <Field label="Professional photo (path like /professional.jpg or a full https link)" value={p.photoPro} onChange={(v) => setP({ ...p, photoPro: v })} />
        <Field label="GitHub URL" value={p.github} onChange={(v) => setP({ ...p, github: v })} />
        <Field label="LinkedIn URL" value={p.linkedin} onChange={(v) => setP({ ...p, linkedin: v })} />
        <Field area label="Skills (comma separated)" value={p.skills} onChange={(v) => setP({ ...p, skills: v })} />
        <Field area label="Certificates (one per line)" value={p.certs} onChange={(v) => setP({ ...p, certs: v })} />
        <div className="row"><button className="btn s" onClick={saveProfile}>Save profile</button></div>
      </section>

      <section>
        <p className="pr"><b>$ </b>projects</p>
        <h2 className="section-title">Projects</h2>
        {projects.map((x) => (
          <div className="card form" key={x._id} style={{ marginBottom: 16 }}>
            <Field label="Title" value={x.title} onChange={(v) => setProj(x._id, 'title', v)} />
            <Field area label="Description" value={x.desc} onChange={(v) => setProj(x._id, 'desc', v)} />
            <Field label="Tech (comma separated)" value={x.tech} onChange={(v) => setProj(x._id, 'tech', v)} />
            <Field label="Live link" value={x.live} onChange={(v) => setProj(x._id, 'live', v)} />
            <Field label="GitHub link" value={x.github} onChange={(v) => setProj(x._id, 'github', v)} />
            <div className="row">
              <button className="btn s" onClick={saveProject(x)}>Save project</button>
              <button className="btn o" onClick={delProject(x)}>Delete</button>
            </div>
          </div>
        ))}
        <button className="btn" onClick={addProject}>+ Add project</button>
      </section>

      <section>
        <p className="pr"><b>$ </b>messages ({msgs.length})</p>
        <h2 className="section-title">Inbox</h2>
        {!msgs.length && <p>No messages yet. They show up here when someone uses the contact form.</p>}
        {msgs.map((m) => (
          <div className="card" key={m._id} style={{ marginBottom: 12 }}>
            <h3>{m.name} <span className="chip s">{m.email}</span></h3>
            <p>{m.text}</p>
            <small className="mut">{new Date(m.createdAt).toLocaleString()}</small>
          </div>
        ))}
      </section>

      <section>
        <p className="pr"><b>$ </b>certificates</p>
        <h2 className="section-title">Certificates</h2>
        <div className="grid">
          {certificates.map((item) => (
            <div className="card form" key={item._id}>
              <Field label="Title" value={item.title} onChange={(v) => setCert(item._id, 'title', v)} />
              <Field label="Issuer" value={item.issuer} onChange={(v) => setCert(item._id, 'issuer', v)} />
              <Field label="Date" value={item.date} onChange={(v) => setCert(item._id, 'date', v)} />
              <Field label="Image URL or path" value={item.image} onChange={(v) => setCert(item._id, 'image', v)} />
              <label className="upload-label">
                Upload certificate photo
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => uploadCertificateImage(item._id, e)} />
                <span className="mut">JPG, PNG, or WebP · up to 5 MB. Preview first, then save the certificate.</span>
              </label>
              {item.image && <div className="cert-preview-wrap">
                <img className="admin-cert-preview" src={item.image} alt={`Preview of ${item.title}`} />
                <button className="btn o" type="button" onClick={() => setCert(item._id, 'image', '')}>Remove photo</button>
              </div>}
              <div className="row">
                <button className="btn s" onClick={saveCertificate(item)}>Save certificate</button>
                <button className="btn o" onClick={delCertificate(item)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
        <button className="btn" onClick={addCertificate}>+ Add certificate</button>
      </section>
    </main>
  );
}
