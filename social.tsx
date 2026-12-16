import { useEffect, useState, type FormEvent } from 'react';
import * as F from 'firebase/firestore';
import { db } from './firebase.ts';

type Doc = F.DocumentData & { id: string };
type Friend = { id: string; displayName: string; handle: string; bio?: string };
const report = (e: unknown) => alert(e instanceof Error ? e.message : String(e));
const now = () => F.serverTimestamp();
export const when = (t?: F.Timestamp) => t?.toDate().toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) ?? '';
const millis = (t?: F.Timestamp) => t?.toMillis() ?? Date.now();
const read = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  const form = e.currentTarget, data = new FormData(form);
  return { form, data, get: (k: string) => String(data.get(k) ?? '').trim() };
};

function useDocs(make: () => F.Query, key: string) {
  const [docs, set] = useState<Doc[]>([]);
  useEffect(() => F.onSnapshot(make(), (s) => set(s.docs.map((d) => ({ ...d.data(), id: d.id }))), report), [key]);
  return docs;
}

export function useFriends(uid: string) {
  const links = useDocs(() => F.query(F.collection(db, 'friendships'), F.where('users', 'array-contains', uid)), uid);
  const ids: string[] = links.filter((l) => l.status === 'accepted').map((l) => l.users.find((u: string) => u !== uid));
  const [friends, set] = useState<Friend[]>([]);
  useEffect(() => {
    let live = true;
    Promise.all(ids.map(async (id) => ({ ...(await F.getDoc(F.doc(db, 'users', id))).data(), id }) as Friend))
      .then((f) => live && set(f), report);
    return () => { live = false; };
  }, [ids.join()]);
  return friends;
}

export function Profiles({ uid }: { uid: string }) {
  return <div className="card"><h3>Friend profiles</h3>
    {useFriends(uid).map((f) => <details key={f.id}><summary>{f.displayName}</summary><p>@{f.handle}</p><p>{f.bio || 'No bio.'}</p></details>)}</div>;
}

const useName = (uid: string) => {
  const [name, set] = useState('');
  useEffect(() => F.onSnapshot(F.doc(db, 'users', uid), (s) => set(s.get('displayName') ?? ''), report), [uid]);
  return name;
};

/* Meetups */
const useMeetups = (uid: string) =>
  useDocs(() => F.query(F.collection(db, 'meetups'), F.where('members', 'array-contains', uid)), uid)
    .sort((a, b) => millis(a.at) - millis(b.at));

function MeetupCard({ m, uid }: { m: Doc; uid: string }) {
  const ref = F.doc(db, 'meetups', m.id), host = m.host === uid, open = !m.cancelled && millis(m.at) > Date.now();
  return <div className="card"><h3>{m.title}{m.cancelled && ' (cancelled)'}</h3>
    <p>{when(m.at)} · {m.place}</p><p>{m.details}</p>
    {m.members.map((id: string) => <p key={id}>{m.names[id]}: {id === m.host ? 'host' : m.rsvp[id] ?? 'invited'}
      {host && open && id !== uid && <button className="btn" onClick={() => F.updateDoc(ref, { members: F.arrayRemove(id) }).catch(report)}>Remove</button>}</p>)}
    {open && !host && ['going', 'declined'].map((r) => <button key={r} className={m.rsvp[uid] === r ? 'btn pri' : 'btn'}
      onClick={() => F.updateDoc(ref, { [`rsvp.${uid}`]: r }).catch(report)}>{r === 'going' ? 'Accept' : 'Decline'}</button>)}
    {open && host && <><details><summary>Edit</summary><form onSubmit={(e) => {
      const v = read(e), at = new Date(v.get('at') || m.at.toDate());
      F.updateDoc(ref, { title: v.get('title'), place: v.get('place'), at: F.Timestamp.fromDate(at) }).catch(report);
    }}><label>Title<input name="title" defaultValue={m.title} required maxLength={80} /></label>
      <label>Place<input name="place" defaultValue={m.place} maxLength={120} /></label>
      <label>New date and time<input name="at" type="datetime-local" /></label><button className="btn pri">Save</button></form></details>
      <button className="btn" onClick={() => confirm('Cancel this meetup?') && F.updateDoc(ref, { cancelled: true }).catch(report)}>Cancel meetup</button></>}
  </div>;
}

export function Meetups({ uid }: { uid: string }) {
  const all = useMeetups(uid), friends = useFriends(uid), name = useName(uid);
  const upcoming = all.filter((m) => millis(m.at) > Date.now()), past = all.filter((m) => millis(m.at) <= Date.now());
  return <><h2>Meetups</h2>
    <form className="card" onSubmit={(e) => {
      const v = read(e), at = new Date(v.get('at')), picked = friends.filter((f) => v.data.getAll('who').includes(f.id));
      if (!(at.getTime() > Date.now())) return report('Choose a future date and time.');
      if (picked.length > 9) return report('Invite up to 9 friends.');
      F.addDoc(F.collection(db, 'meetups'), { host: uid, title: v.get('title'), details: v.get('details'), place: v.get('place'),
        at: F.Timestamp.fromDate(at), members: [uid, ...picked.map((f) => f.id)],
        names: Object.fromEntries([[uid, name], ...picked.map((f) => [f.id, f.displayName])]), rsvp: {}, cancelled: false, createdAt: now() }).catch(report);
      v.form.reset();
    }}>
      <label>Title<input name="title" required maxLength={80} /></label>
      <label>Description<input name="details" maxLength={500} /></label>
      <label>Place<input name="place" maxLength={120} /></label>
      <label>Date and time<input name="at" type="datetime-local" required /></label>
      {friends.map((f) => <label key={f.id}><input type="checkbox" name="who" value={f.id} />{f.displayName}</label>)}
      <button className="btn pri">Create meetup</button></form>
    <h3>Upcoming</h3>{upcoming.length ? upcoming.map((m) => <MeetupCard key={m.id} m={m} uid={uid} />) : <p>No upcoming meetups.</p>}
    <h3>Past</h3>{past.map((m) => <MeetupCard key={m.id} m={m} uid={uid} />)}</>;
}

/* Posts: used by the feed and inside circles */
function PostBox({ path, uid }: { path: string; uid: string }) {
  const name = useName(uid);
  return <form onSubmit={(e) => {
    const v = read(e), text = v.get('text');
    if (!text) return;
    F.addDoc(F.collection(db, path), { from: uid, name, text, createdAt: now(), ...(path === 'posts' && { likes: [] }) }).catch(report);
    v.form.reset();
  }}><input name="text" aria-label="Write something" placeholder="Write something" maxLength={1000} required /><button className="btn pri">Post</button></form>;
}

function Comments({ id, uid }: { id: string; uid: string }) {
  const path = `posts/${id}/comments`;
  const list = useDocs(() => F.query(F.collection(db, path), F.orderBy('createdAt')), path);
  return <>{list.map((c) => <p key={c.id}><b>{c.name}</b> {c.text}</p>)}<PostBox path={path} uid={uid} /></>;
}

function Post({ p, uid }: { p: Doc; uid: string }) {
  const [open, setOpen] = useState(false);
  const ref = F.doc(db, 'posts', p.id), liked = p.likes.includes(uid);
  return <div className="card"><p><b>{p.name}</b> · {when(p.createdAt)}</p><p>{p.text}</p>
    <button className="btn" aria-pressed={liked} onClick={() => F.updateDoc(ref, { likes: liked ? F.arrayRemove(uid) : F.arrayUnion(uid) }).catch(report)}>{liked ? 'Unlike' : 'Like'} ({p.likes.length})</button>
    <button className="btn" onClick={() => setOpen(!open)}>Comments</button>
    {p.from === uid && <button className="btn" onClick={() => confirm('Delete this post?') && F.deleteDoc(ref).catch(report)}>Delete</button>}
    {open && <Comments id={p.id} uid={uid} />}</div>;
}

// One listener per author, so the security rules can check each friendship.
function usePosts(uid: string) {
  const ids = [uid, ...useFriends(uid).map((f) => f.id)];
  const [by, set] = useState<Record<string, Doc[]>>({});
  useEffect(() => {
    set({});
    const stops = ids.map((id) => F.onSnapshot(F.query(F.collection(db, 'posts'), F.where('from', '==', id)),
      (s) => set((o) => ({ ...o, [id]: s.docs.map((d) => ({ ...d.data(), id: d.id })) })), report));
    return () => stops.forEach((s) => s());
  }, [ids.join()]);
  return Object.values(by).flat().sort((a, b) => millis(b.createdAt) - millis(a.createdAt));
}

export function Feed({ uid }: { uid: string }) {
  const posts = usePosts(uid);
  return <><h2>Feed</h2><PostBox path="posts" uid={uid} />{posts.length ? posts.slice(0, 50).map((p) => <Post key={p.id} p={p} uid={uid} />) : <p>No posts yet.</p>}</>;
}

/* Circles */
function Circle({ c, uid, friends }: { c: Doc; uid: string; friends: Friend[] }) {
  const ref = F.doc(db, 'circles', c.id), path = `circles/${c.id}/posts`, owner = c.owner === uid;
  const posts = useDocs(() => F.query(F.collection(db, path), F.orderBy('createdAt')), path);
  const drop = (id: string) => F.updateDoc(ref, { members: F.arrayRemove(id) }).catch(report);
  return <div className="card"><h3>{c.name}</h3><p>{c.about}</p>
    <details><summary>Members ({c.members.length})</summary>
      {c.members.map((id: string) => <p key={id}>{c.names[id]}{id === c.owner && ' (owner)'}
        {owner && id !== uid && <button className="btn" onClick={() => drop(id)}>Remove</button>}</p>)}
      {owner && c.members.length < 10 && friends.filter((f) => !c.members.includes(f.id)).map((f) => <button key={f.id} className="btn"
        onClick={() => F.updateDoc(ref, { members: F.arrayUnion(f.id), [`names.${f.id}`]: f.displayName }).catch(report)}>Add {f.displayName}</button>)}
      {!owner && <button className="btn" onClick={() => drop(uid)}>Leave circle</button>}
    </details>
    {posts.map((p) => <p key={p.id}><b>{p.name}</b> {p.text} <small>{when(p.createdAt)}</small></p>)}
    <PostBox path={path} uid={uid} /></div>;
}

export function Circles({ uid }: { uid: string }) {
  const circles = useDocs(() => F.query(F.collection(db, 'circles'), F.where('members', 'array-contains', uid)), uid);
  const friends = useFriends(uid), name = useName(uid);
  return <><h2>Circles</h2>
    <form className="card" onSubmit={(e) => {
      const v = read(e);
      F.addDoc(F.collection(db, 'circles'), { owner: uid, name: v.get('name'), about: v.get('about'), members: [uid], names: { [uid]: name }, createdAt: now() }).catch(report);
      v.form.reset();
    }}><label>Circle name<input name="name" required maxLength={40} /></label><label>Description<input name="about" maxLength={200} /></label><button className="btn pri">Create circle</button></form>
    {circles.map((c) => <Circle key={c.id} c={c} uid={uid} friends={friends} />)}</>;
}

export function Today({ uid, go }: { uid: string; go: (v: string) => void }) {
  const next = useMeetups(uid).filter((m) => !m.cancelled && millis(m.at) > Date.now()).slice(0, 3);
  const posts = usePosts(uid).filter((p) => p.from !== uid).slice(0, 3);
  const [days, setDays] = useState<string[]>();
  useEffect(() => F.onSnapshot(F.doc(db, 'users', uid, 'shared', 'availability'), (s) => setDays(s.get('days')), report), [uid]);
  const hours = [...(days?.[(new Date().getDay() + 6) % 7] ?? '')].flatMap((c, h) => (c === '1' ? [`${h}:00`] : []));
  return <><h2>{new Date().toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
    <div className="card"><h3>Free today</h3><p>{hours.join(', ') || 'No free hours set.'}</p>
      {['Free time', 'Meetups', 'Feed'].map((v) => <button key={v} className="btn" onClick={() => go(v)}>{v}</button>)}</div>
    <div className="card"><h3>Upcoming meetups</h3>{next.map((m) => <p key={m.id}>{m.title} · {when(m.at)}</p>)}{!next.length && <p>Nothing planned.</p>}</div>
    <div className="card"><h3>From friends</h3>{posts.map((p) => <p key={p.id}><b>{p.name}</b> {p.text}</p>)}{!posts.length && <p>No updates yet.</p>}</div></>;
}
