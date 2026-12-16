import { useEffect, useState } from 'react';
import * as A from 'firebase/auth';
import * as F from 'firebase/firestore';
import { auth, db } from './firebase.ts';
import { windows, DAY_START, DAY_END, type Grid } from '../../../packages/domain/src/availability.ts';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = Array.from({ length: DAY_END - DAY_START }, (_, i) => DAY_START + i);
const empty = (): Grid => DAYS.map(() => Array<boolean>(24).fill(false));
const availRef = (id: string) => F.doc(db, 'users', id, 'shared', 'availability');
// Firestore has no nested arrays, so each day is stored as a 24-character string.
const decode = (days?: string[]): Grid => (days ? days.map((s) => [...s].map((c) => c === '1')) : empty());
const encode = (g: Grid) => g.map((d) => d.map((v) => (v ? '1' : '0')).join(''));

export function FreeTime({ uid }: { uid: string }) {
  const [grid, setGrid] = useState<Grid>();
  const [friends, setFriends] = useState<string[]>([]);
  const [people, setPeople] = useState<Record<string, { name: string; grid: Grid }>>({});
  const [day, setDay] = useState(0);
  const [error, setError] = useState('');
  const fail = (e: Error) => setError(e.message);

  useEffect(() => F.onSnapshot(availRef(uid), (s) => setGrid(decode(s.get('days'))), fail), [uid]);
  useEffect(() => F.onSnapshot(F.query(F.collection(db, 'friendships'), F.where('users', 'array-contains', uid)), (s) =>
    setFriends(s.docs.filter((d) => d.get('status') === 'accepted').map((d) => (d.get('users') as string[]).find((u) => u !== uid)!)), fail), [uid]);
  useEffect(() => {
    setPeople({});
    const stops = friends.map((id) => F.onSnapshot(availRef(id), async (s) => {
      try {
        const name = (await F.getDoc(F.doc(db, 'users', id))).get('displayName');
        setPeople((p) => ({ ...p, [id]: { name, grid: decode(s.get('days')) } }));
      } catch (e) { fail(e as Error); }
    }, fail));
    return () => stops.forEach((stop) => stop());
  }, [friends.join()]);

  if (!grid) return <p>{error || 'Loading…'}</p>;
  const toggle = (h: number) => {
    const next = grid.map((d) => [...d]);
    next[day][h] = !next[day][h];
    F.setDoc(availRef(uid), { days: encode(next), updatedAt: F.serverTimestamp() }).catch(fail);
  };
  return <>
    <h2>Free time</h2>
    {error && <p role="alert">{error}</p>}
    <div className="card">
      <p>{DAYS.map((n, i) => <button key={n} className={i === day ? 'btn pri' : 'btn'} aria-pressed={i === day} onClick={() => setDay(i)}>{n}</button>)}</p>
      <p>Tap the hours you’re free. Changes save automatically.</p>
      <p>{HOURS.map((h) => <button key={h} className={grid[day][h] ? 'btn pri' : 'btn'} aria-pressed={grid[day][h]} onClick={() => toggle(h)}>{h}:00</button>)}</p>
    </div>
    <div className="card"><h3>Shared free time (2+ hours)</h3>
      {friends.length === 0 && <p>Add a friend to see overlaps.</p>}
      {Object.entries(people).map(([id, p]) => {
        const w = windows([{ id: uid, grid }, { id, grid: p.grid }], [], { d: 0, h: 0 });
        return <p key={id}><b>{p.name}</b>: {w.length ? w.map((x) => `${DAYS[x.d]} ${x.s}:00–${x.e}:00`).join(', ') : 'no overlap yet'}</p>;
      })}
    </div>
  </>;
}

export function You({ uid }: { uid: string }) {
  const [me, setMe] = useState<{ displayName: string; handle: string; bio?: string }>();
  const [note, setNote] = useState('');
  useEffect(() => F.onSnapshot(F.doc(db, 'users', uid), (s) => setMe(s.data() as typeof me), (e) => setNote(e.message)), [uid]);
  if (!me) return <p>{note || 'Loading…'}</p>;
  return <div className="card"><h2>You</h2><p>@{me.handle}</p>
    <form onSubmit={(e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      const displayName = String(f.get('name')).trim();
      if (!displayName) return setNote('Name is required.');
      F.updateDoc(F.doc(db, 'users', uid), { displayName, bio: String(f.get('bio')).trim() }).then(() => setNote('Saved.'), (x) => setNote(x.message));
    }}>
      <label>Display name<input name="name" defaultValue={me.displayName} maxLength={40} required /></label>
      <label>Bio<input name="bio" defaultValue={me.bio ?? ''} maxLength={200} /></label>
      <button className="btn pri">Save</button>
    </form>
    <p role="status">{note}</p>
    <button className="btn" onClick={() => A.signOut(auth)}>Sign out</button></div>;
}
