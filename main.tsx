import { useEffect, useState, type FormEvent } from 'react';
import { createRoot } from 'react-dom/client';
import * as A from 'firebase/auth';
import * as F from 'firebase/firestore';
import './styles.css';
import { Circles, Feed, Meetups, Profiles, Today, when } from './social.tsx';
import { FreeTime, You } from './features.tsx';
import { auth, db } from './firebase.ts';
import { pairId, validateHandle } from '../../../packages/domain/src/handle.ts';

const fail = (e: unknown) => alert(e instanceof Error ? e.message : String(e));
const vals = (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); return Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>; };

function SignIn() {
  const [isNew, setNew] = useState(false);
  return <form onSubmit={async (e) => {
    const v = vals(e);
    try {
      if (isNew) await A.sendEmailVerification((await A.createUserWithEmailAndPassword(auth, v.email, v.password)).user);
      else await A.signInWithEmailAndPassword(auth, v.email, v.password);
    } catch (x) { fail(x); }
  }}>
    <input name="email" type="email" placeholder="Email" required />
    <input name="password" type="password" placeholder="Password" minLength={6} required />
    <button className="btn pri">{isNew ? 'Create account' : 'Sign in'}</button>
    <p onClick={() => setNew(!isNew)}>{isNew ? 'Have an account? Sign in' : 'New? Create an account'}</p>
    <p onClick={() => { const m = prompt('Your email'); if (m) A.sendPasswordResetEmail(auth, m).catch(fail); }}>Forgot password?</p>
  </form>;
}

type Profile = { displayName: string; handle: string };
type Link = { id: string; users: string[]; requester: string; status: string; requesterName: string };

function Home({ uid }: { uid: string }) {
  const [me, setMe] = useState<Profile | null>();
  const [links, setLinks] = useState<Link[]>([]);
  const [names, setNames] = useState<Record<string, string>>({});
  const [chat, setChat] = useState('');
  useEffect(() => F.onSnapshot(F.doc(db, 'users', uid), (s) => setMe((s.data() as Profile) ?? null), fail), [uid]);
  useEffect(() => F.onSnapshot(F.query(F.collection(db, 'friendships'), F.where('users', 'array-contains', uid)), (s) => {
    const all = s.docs.map((d) => ({ id: d.id, ...d.data() }) as Link);
    setLinks(all);
    all.filter((l) => l.status === 'accepted').forEach(async (l) => {
      const other = l.users.find((u) => u !== uid)!;
      try {
        const p = await F.getDoc(F.doc(db, 'users', other));
        setNames((n) => ({ ...n, [l.id]: p.get('displayName') }));
      } catch (x) { fail(x); }
    });
  }, fail), [uid]);

  if (me === undefined) return <p>Loading…</p>;
  if (!me) return <form onSubmit={async (e) => {
    const v = vals(e), h = validateHandle(v.handle, '');
    if (!h.ok) return fail('Handle: 3-24 of a-z 0-9 . _');
    const b = F.writeBatch(db);
    b.set(F.doc(db, 'handles', h.handle), { uid });
    b.set(F.doc(db, 'users', uid), { displayName: v.name, handle: h.handle, schemaVersion: 1, createdAt: F.serverTimestamp() });
    await b.commit().catch(() => fail('That handle may be taken.'));
  }}><input name="name" placeholder="Your name" maxLength={40} required /><input name="handle" placeholder="Handle" required /><button className="btn pri">Continue</button></form>;

  if (chat && links.some((l) => l.id === chat)) return <Chat id={chat} uid={uid} title={names[chat]} back={() => setChat('')} />;
  return <>
    <h2>Messages</h2>
    {links.map((l) => <p key={l.id}>
      {l.status === 'accepted' ? <button className="btn" onClick={() => setChat(l.id)}>{names[l.id] ?? '…'}</button>
        : l.requester === uid ? 'Request pending '
        : <button className="btn" onClick={() => F.updateDoc(F.doc(db, 'friendships', l.id), { status: 'accepted', respondedAt: F.serverTimestamp() }).catch(fail)}>Accept {l.requesterName}</button>}
      <button className="btn" onClick={() => confirm(l.status === 'accepted' ? 'Remove this friend?' : 'Remove this request?') && F.deleteDoc(F.doc(db, 'friendships', l.id)).catch(fail)}>Remove</button>
    </p>)}
    <form onSubmit={async (e) => {
      const h = validateHandle(vals(e).handle, me.handle);
      if (!h.ok) return fail('Enter a friend’s handle');
      try {
        const other = (await F.getDoc(F.doc(db, 'handles', h.handle))).get('uid');
        if (!other) return fail('No one has that handle');
        if (links.some((l) => l.id === pairId(uid, other))) return fail('You already have a request or friendship with them');
        await F.setDoc(F.doc(db, 'friendships', pairId(uid, other)), { users: [uid, other], requester: uid, status: 'pending', requesterName: me.displayName, requesterHandle: me.handle, schemaVersion: 1, createdAt: F.serverTimestamp() });
      } catch (x) { fail(x); }
    }}><input name="handle" placeholder="Friend’s handle" /><button className="btn pri">Add friend</button></form>
    <button className="btn" onClick={() => A.signOut(auth)}>Sign out</button>
  </>;
}

function Chat({ id, uid, title, back }: { id: string; uid: string; title?: string; back: () => void }) {
  const [msgs, setMsgs] = useState<{ id: string; from: string; text: string; createdAt?: F.Timestamp }[]>([]);
  const col = F.collection(db, 'friendships', id, 'messages');
  useEffect(() => F.onSnapshot(F.query(col, F.orderBy('createdAt'), F.limitToLast(50)), (s) => setMsgs(s.docs.map((d) => ({ id: d.id, ...d.data() }) as never)), fail), [id]);
  return <>
    <button className="btn" onClick={back}>Back</button><h2>{title}</h2>
    {msgs.map((m) => <p key={m.id} style={{ textAlign: m.from === uid ? 'right' : 'left' }}>{m.text}<br /><small>{when(m.createdAt)}</small></p>)}
    <form onSubmit={(e) => {
      const text = vals(e).text.trim(); e.currentTarget.reset();
      if (text) F.addDoc(col, { from: uid, text, createdAt: F.serverTimestamp() }).catch(fail);
    }}><input name="text" maxLength={2000} autoComplete="off" /><button className="btn pri">Send</button></form>
  </>;
}

const NAV = ['Today', 'Free time', 'Friends', 'Messages', 'Circles', 'Meetups', 'Feed', 'You'];
function Shell({ uid }: { uid: string }) {
  const [view, setView] = useState('Today');
  const [ready, setReady] = useState<boolean>();
  useEffect(() => F.onSnapshot(F.doc(db, 'users', uid), (s) => setReady(s.exists()), fail), [uid]);
  useEffect(() => { try { const t = localStorage.getItem('theme'); if (t) document.documentElement.dataset.theme = t; } catch {} }, []);
  const links = NAV.map((n) => <a key={n} href="#" aria-current={view === n ? 'page' : undefined} onClick={(e) => { e.preventDefault(); setView(n); }}>{n}</a>);
  const theme = () => {
    const r = document.documentElement;
    const dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    r.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem('theme', r.dataset.theme); } catch {}
  };
  if (ready === undefined) return <p>Loading…</p>;
  if (!ready) return <main className="page card"><Home uid={uid} /></main>;
  return <div className="app">
    <aside className="side"><div className="brand">CIRVIA</div><nav className="nav">{links}</nav><button className="btn" onClick={theme}>Light / dark</button></aside>
    <div className="body"><main className="main"><div className="page">
      <div hidden={view !== 'Messages' && view !== 'Friends'}><Home uid={uid} /></div>
      {view === 'Free time' && <FreeTime uid={uid} />}
      {view === 'You' && <You uid={uid} />}
      {view === 'Today' && <Today uid={uid} go={setView} />}
      {view === 'Circles' && <Circles uid={uid} />}
      {view === 'Meetups' && <Meetups uid={uid} />}
      {view === 'Feed' && <Feed uid={uid} />}
      {view === 'Friends' && <Profiles uid={uid} />}
    </div></main><nav className="tabs">{links}</nav></div>
  </div>;
}

function App() {
  const [user, setUser] = useState<A.User | null>();
  useEffect(() => A.onAuthStateChanged(auth, setUser), []);
  if (user === undefined) return <p>Loading…</p>;
  if (!user) return <main className="page card"><h2>CIRVIA</h2><SignIn /></main>;
  if (!user.emailVerified) return <>
    <p>Open the link sent to {user.email}.</p>
    <button className="btn" onClick={async () => { await user.reload(); await user.getIdToken(true); location.reload(); }}>I’ve verified</button>
    <button className="btn" onClick={() => A.sendEmailVerification(user).catch(fail)}>Resend</button>
    <button className="btn" onClick={() => A.signOut(auth)}>Sign out</button>
  </>;
  return <Shell key={user.uid} uid={user.uid} />;
}
createRoot(document.getElementById('root')!).render(<App />);
