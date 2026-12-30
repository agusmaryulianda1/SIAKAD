import assert from "node:assert/strict";
import { availableHomeroomTeachers } from "../src/data/classes.js";
import { initialTeachers } from "../src/data/teachers.js";

const classes = [
  { id: "first", homeroomTeacherId: 1, status: "Nonaktif", academicYear: "2025/2026" },
  { id: "second", homeroomTeacherId: 2, status: "Aktif", academicYear: "2026/2027" },
];
assert.deepEqual(availableHomeroomTeachers(initialTeachers, classes).map(({ id }) => id), [3, 5]);
assert.deepEqual(availableHomeroomTeachers(initialTeachers, classes, "first").map(({ id }) => id), [1, 3, 5]);
console.log("Homeroom teacher availability checks passed.");
