// UNRUN: authored without an emulator. Run from firebase/rules-tests: npm i && npm run test:rules
// (firebase.json lives in ../ so run with `firebase emulators:exec --config ../firebase.json ...` if needed.)
import { test, before, after, beforeEach } from 'node:test';
import fs from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, getDocs, collection, writeBatch, serverTimestamp } from 'firebase/firestore';

let env;
before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-cirvia',
    firestore: { rules: fs.readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8080 },
  });
});
after(() => env.cleanup());
beforeEach(() => env.clearFirestore());

const ver = (uid) => env.authenticatedContext(uid, { email_verified: true }).firestore();
const unver = (uid) => env.authenticatedContext(uid, { email_verified: false }).firestore();
const anon = () => env.unauthenticatedContext().firestore();
const seed = (fn) => env.withSecurityRulesDisabled((c) => fn(c.firestore()));
const pid = (a, b) => (a < b ? `${a}_${b}` : `${b}_${a}`);
const friendship = (a, b, status = 'pending', requester = a) => ({ users: [a, b], requester, status, requesterName: 'X', requesterHandle: 'x', createdAt: serverTimestamp(), schemaVersion: 1 });
const profile = (handle) => ({ displayName: 'Aanya', handle, bio: '', hue: 165, schemaVersion: 1, createdAt: serverTimestamp() });

test('signed-out: denied everywhere', async () => {
  await assertFails(getDoc(doc(anon(), 'users/alice')));
  await assertFails(getDoc(doc(anon(), 'handles/alice')));
  await assertFails(getDocs(collection(anon(), 'friendships')));
});

test('onboarding: verified user reserves handle + creates profile atomically', async () => {
  const db = ver('alice'); const b = writeBatch(db);
  b.set(doc(db, 'handles/alice.k'), { uid: 'alice' });
  b.set(doc(db, 'users/alice'), profile('alice.k'));
  await assertSucceeds(b.commit());
});
test('onboarding: unverified user cannot reserve a handle or create a profile', async () => {
  await assertFails(setDoc(doc(unver('alice'), 'handles/alice.k'), { uid: 'alice' }));
  await assertFails(setDoc(doc(unver('alice'), 'users/alice'), profile('alice.k')));
});
test('handles: cannot reserve for someone else, cannot overwrite, cannot list, invalid format denied', async () => {
  await assertFails(setDoc(doc(ver('mallory'), 'handles/bob'), { uid: 'bob' }));
  await seed((d) => setDoc(doc(d, 'handles/bob'), { uid: 'bob' }));
  await assertFails(setDoc(doc(ver('mallory'), 'handles/bob'), { uid: 'mallory' }));
  await assertFails(getDocs(collection(ver('mallory'), 'handles')));
  await assertSucceeds(getDoc(doc(ver('mallory'), 'handles/bob')));
  await assertFails(setDoc(doc(ver('mallory'), 'handles/AB'), { uid: 'mallory' }));
  await assertFails(deleteDoc(doc(ver('mallory'), 'handles/bob')));
  await assertSucceeds(deleteDoc(doc(ver('bob'), 'handles/bob')));
});
test('profile: cannot claim a handle reserved by another uid', async () => {
  await seed((d) => setDoc(doc(d, 'handles/taken'), { uid: 'bob' }));
  await assertFails(setDoc(doc(ver('mallory'), 'users/mallory'), profile('taken')));
});

test('profile read: self and accepted friends only', async () => {
  await seed(async (d) => {
    await setDoc(doc(d, 'users/bob'), { displayName: 'Bob', handle: 'bob' });
    await setDoc(doc(d, 'friendships/' + pid('alice', 'bob')), { users: ['alice', 'bob'], requester: 'alice', status: 'accepted' });
    await setDoc(doc(d, 'friendships/' + pid('bob', 'carol')), { users: ['bob', 'carol'], requester: 'carol', status: 'pending' });
  });
  await assertSucceeds(getDoc(doc(ver('bob'), 'users/bob')));
  await assertSucceeds(getDoc(doc(ver('alice'), 'users/bob')));
  await assertFails(getDoc(doc(ver('carol'), 'users/bob')));    // pending is not friend
  await assertFails(getDoc(doc(ver('stranger'), 'users/bob')));
});
test('profile update: handle immutable, only allowed keys, bounds enforced', async () => {
  await seed((d) => setDoc(doc(d, 'users/alice'), { displayName: 'A', handle: 'alice', bio: '', hue: 1, createdAt: new Date() }));
  const ref = doc(ver('alice'), 'users/alice');
  await assertSucceeds(updateDoc(ref, { displayName: 'Aanya', bio: 'hi' }));
  await assertFails(updateDoc(ref, { handle: 'newhandle' }));
  await assertFails(updateDoc(ref, { email: 'a@b.c' }));
  await assertFails(updateDoc(ref, { displayName: '' }));
  await assertFails(updateDoc(ref, { bio: 'x'.repeat(201) }));
  await assertFails(updateDoc(doc(ver('mallory'), 'users/alice'), { displayName: 'pwned' }));
  await assertFails(deleteDoc(ref));
});
test('private settings: owner only', async () => {
  await assertSucceeds(setDoc(doc(ver('alice'), 'users/alice/private/settings'), { receipts: true }));
  await assertFails(getDoc(doc(ver('bob'), 'users/alice/private/settings')));
});

test('friend request: create as pending by requester only', async () => {
  const id = pid('alice', 'bob');
  await assertSucceeds(setDoc(doc(ver('alice'), 'friendships/' + id), friendship('alice', 'bob')));
});
test('friend request: unverified, forged requester, wrong doc id, pre-accepted all denied', async () => {
  const id = pid('alice', 'bob');
  await assertFails(setDoc(doc(unver('alice'), 'friendships/' + id), friendship('alice', 'bob')));
  await assertFails(setDoc(doc(ver('alice'), 'friendships/' + id), friendship('alice', 'bob', 'pending', 'bob')));
  await assertFails(setDoc(doc(ver('alice'), 'friendships/random'), friendship('alice', 'bob')));
  await assertFails(setDoc(doc(ver('alice'), 'friendships/' + id), friendship('alice', 'bob', 'accepted')));
  await assertFails(setDoc(doc(ver('mallory'), 'friendships/' + id), friendship('alice', 'bob', 'pending', 'alice')));
});
test('friend request: only the recipient accepts; requester and strangers cannot', async () => {
  const id = pid('alice', 'bob');
  await seed((d) => setDoc(doc(d, 'friendships/' + id), { users: ['alice', 'bob'], requester: 'alice', status: 'pending' }));
  await assertFails(updateDoc(doc(ver('alice'), 'friendships/' + id), { status: 'accepted', respondedAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(ver('mallory'), 'friendships/' + id), { status: 'accepted', respondedAt: serverTimestamp() }));
  await assertFails(updateDoc(doc(ver('bob'), 'friendships/' + id), { status: 'accepted', respondedAt: serverTimestamp(), users: ['bob', 'mallory'] }));
  await assertSucceeds(updateDoc(doc(ver('bob'), 'friendships/' + id), { status: 'accepted', respondedAt: serverTimestamp() }));
});
test('friendship read/delete: only the two users', async () => {
  const id = pid('alice', 'bob');
  await seed((d) => setDoc(doc(d, 'friendships/' + id), { users: ['alice', 'bob'], requester: 'alice', status: 'pending' }));
  await assertSucceeds(getDoc(doc(ver('bob'), 'friendships/' + id)));
  await assertFails(getDoc(doc(ver('mallory'), 'friendships/' + id)));
  await assertFails(deleteDoc(doc(ver('mallory'), 'friendships/' + id)));
  await assertSucceeds(deleteDoc(doc(ver('alice'), 'friendships/' + id)));
});

test('default deny: unlisted collections', async () => {
  await assertFails(setDoc(doc(ver('alice'), 'circles/c1'), { memberIds: ['alice'] }));
  await assertFails(getDoc(doc(ver('alice'), 'chats/x')));
});
