import assert from "node:assert/strict";
import test from "node:test";
import {
  SUMMARIZE_MARKER,
  planWalkthroughActions,
} from "./address-coderabbit-walkthrough.mjs";

const bot = { login: "coderabbitai[bot]" };

function review(state, submittedAt) {
  return { author: bot, state, submittedAt };
}

function walkthrough(id, { minimized = false, body = `${SUMMARIZE_MARKER}\n## Walkthrough` } = {}) {
  return { id, author: bot, body, isMinimized: minimized };
}

function thread(resolved, login = bot.login) {
  return {
    isResolved: resolved,
    comments: { nodes: [{ author: { login } }] },
  };
}

test("a clean approval marks the walkthrough resolved", () => {
  const actions = planWalkthroughActions({
    reviews: [review("APPROVED", "2026-12-09T00:00:00Z")],
    threads: [],
    comments: [walkthrough("walkthrough")],
  });

  assert.deepEqual(actions, [{ id: "walkthrough", action: "minimize" }]);
});

test("an already resolved walkthrough is left alone", () => {
  const actions = planWalkthroughActions({
    reviews: [review("APPROVED", "2026-12-09T00:00:00Z")],
    threads: [thread(true)],
    comments: [walkthrough("walkthrough", { minimized: true })],
  });

  assert.deepEqual(actions, []);
});

test("an unresolved CodeRabbit thread keeps the walkthrough visible", () => {
  const actions = planWalkthroughActions({
    reviews: [review("APPROVED", "2026-12-09T00:00:00Z")],
    threads: [thread(false)],
    comments: [walkthrough("walkthrough")],
  });

  assert.deepEqual(actions, []);
});

test("a changes-requested review restores a hidden walkthrough", () => {
  const actions = planWalkthroughActions({
    reviews: [
      review("APPROVED", "2026-12-09T00:00:00Z"),
      review("CHANGES_REQUESTED", "2026-12-09T01:00:00Z"),
    ],
    threads: [thread(false)],
    comments: [walkthrough("walkthrough", { minimized: true })],
  });

  assert.deepEqual(actions, [{ id: "walkthrough", action: "unminimize" }]);
});

test("a visible walkthrough stays visible when changes are requested", () => {
  const actions = planWalkthroughActions({
    reviews: [review("CHANGES_REQUESTED", "2026-12-09T01:00:00Z")],
    threads: [thread(false)],
    comments: [walkthrough("walkthrough")],
  });

  assert.deepEqual(actions, []);
});

test("commented, dismissed, and in-progress comments do not change the walkthrough", () => {
  const comments = [
    walkthrough("walkthrough"),
    {
      id: "progress",
      author: bot,
      body: "<!-- This is an auto-generated comment: review in progress by coderabbit.ai -->",
      isMinimized: false,
    },
  ];

  for (const state of ["COMMENTED", "DISMISSED", "PENDING"]) {
    assert.deepEqual(
      planWalkthroughActions({
        reviews: [review(state, "2026-12-09T00:00:00Z")],
        threads: [],
        comments,
      }),
      [],
    );
  }
});

test("the summarize marker must be from CodeRabbit and at the start of the comment", () => {
  const actions = planWalkthroughActions({
    reviews: [review("APPROVED", "2026-12-09T00:00:00Z")],
    threads: [],
    comments: [
      {
        id: "person",
        author: { login: "manav" },
        body: `${SUMMARIZE_MARKER}\nquoted`,
        isMinimized: false,
      },
      {
        id: "mentioned",
        author: bot,
        body: `See ${SUMMARIZE_MARKER} later`,
        isMinimized: false,
      },
    ],
  });

  assert.deepEqual(actions, []);
});
