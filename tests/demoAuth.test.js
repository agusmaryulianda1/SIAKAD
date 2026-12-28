import assert from "node:assert/strict";
import { DEMO_SESSION_KEY, clearDemoSession, findDemoAccount, findDemoAccountByCredentials, getDemoProfile, readDemoSession, toSession, writeDemoSession } from "../src/auth/demoAccounts.js";

const store = new Map();
globalThis.sessionStorage = {
  getItem: (key) => store.get(key) ?? null,
  setItem: (key, value) => store.set(key, value),
  removeItem: (key) => store.delete(key),
};

const account = findDemoAccountByCredentials("199001012020011001", "AdminTAV123");
assert.ok(account);
assert.equal(findDemoAccountByCredentials("wrong", "AdminTAV123"), null);
assert.equal(findDemoAccountByCredentials(account.nip, "wrong"), null);
const session = toSession(account);
assert.deepEqual(Object.keys(session).sort(), ["profileId", "role", "userId"]);
writeDemoSession(session);
assert.deepEqual(readDemoSession(), session);
assert.equal(findDemoAccount(readDemoSession()), account);
assert.equal(getDemoProfile(session).name, "Administrator");
assert.equal(findDemoAccount({ ...session, role: "guru" }), null);
assert.equal(findDemoAccount({ ...session, profileId: "wrong" }), null);
store.set(DEMO_SESSION_KEY, "invalid JSON");
assert.equal(readDemoSession(), null);
assert.equal(store.has(DEMO_SESSION_KEY), false);
writeDemoSession(session);
clearDemoSession();
assert.equal(readDemoSession(), null);
console.log("Demo auth checks passed");
