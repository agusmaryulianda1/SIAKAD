import assert from "node:assert/strict";
import { demoAccounts, toSession } from "../src/auth/demoAccounts.js";
import { activitiesForUser, initialActivities } from "../src/components/shared/activities/activityData.js";
import { initialNotifications, markNotificationsRead, notificationsForUser } from "../src/components/shared/notifications/notificationData.js";

const session = toSession(demoAccounts[0]);
const otherRole = { ...session, role: "guru" };
const otherUser = { ...session, userId: "another-user" };
const otherNotification = { ...initialNotifications[0], recipient: otherRole };
const notifications = [...initialNotifications, otherNotification];
const unread = (items) => notificationsForUser(items, session).filter(({ readAt }) => !readAt).length;
const readAt = "2026-12-29T12:00:00Z";

assert.equal(unread(notifications), 2);
assert.deepEqual(notificationsForUser(notifications, otherRole), [otherNotification]);
assert.deepEqual(notificationsForUser(notifications, otherUser), []);
assert.equal(activitiesForUser(initialActivities, session).length, 4);
for (const user of [otherUser, otherRole, null]) assert.deepEqual(activitiesForUser(initialActivities, user), []);
const afterOne = markNotificationsRead(notifications, session, readAt, initialNotifications[0].id);
assert.equal(unread(afterOne), 1);
const afterAll = markNotificationsRead(afterOne, session, readAt);
assert.equal(unread(afterAll), 0);
assert.equal(afterAll.at(-1), otherNotification);
assert.equal(afterAll[2], initialNotifications[2]);
