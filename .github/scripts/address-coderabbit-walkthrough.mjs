export const BOT_LOGIN = "coderabbitai[bot]";
export const SUMMARIZE_MARKER =
  "<!-- This is an auto-generated comment: summarize by coderabbit.ai -->";

export function planWalkthroughActions({ reviews, threads, comments }) {
  const latest = reviews
    .filter((review) => review?.author?.login === BOT_LOGIN && review.submittedAt)
    .sort((left, right) => left.submittedAt.localeCompare(right.submittedAt))
    .at(-1);
  const walkthroughs = comments.filter(
    (comment) =>
      comment?.author?.login === BOT_LOGIN &&
      (comment.body ?? "").trimStart().startsWith(SUMMARIZE_MARKER),
  );

  if (!latest || walkthroughs.length === 0) {
    return [];
  }

  const unresolvedCount = threads.filter((thread) => {
    const author = thread?.comments?.nodes?.[0]?.author?.login;
    return author === BOT_LOGIN && thread.isResolved === false;
  }).length;

  if (latest.state === "APPROVED" && unresolvedCount === 0) {
    return walkthroughs
      .filter((comment) => !comment.isMinimized)
      .map((comment) => ({ id: comment.id, action: "minimize" }));
  }

  if (latest.state === "CHANGES_REQUESTED") {
    return walkthroughs
      .filter((comment) => comment.isMinimized)
      .map((comment) => ({ id: comment.id, action: "unminimize" }));
  }

  return [];
}

async function paginatePullRequest(github, owner, name, number) {
  const reviews = [];
  const threads = [];
  const comments = [];
  let reviewCursor = null;
  let threadCursor = null;
  let commentCursor = null;
  let withReviews = true;
  let withThreads = true;
  let withComments = true;

  while (withReviews || withThreads || withComments) {
    const data = await github.graphql(
      `query(
        $owner: String!
        $name: String!
        $number: Int!
        $reviewCursor: String
        $threadCursor: String
        $commentCursor: String
        $withReviews: Boolean!
        $withThreads: Boolean!
        $withComments: Boolean!
      ) {
        repository(owner: $owner, name: $name) {
          pullRequest(number: $number) {
            reviews(first: 100, after: $reviewCursor) @include(if: $withReviews) {
              nodes { author { login } state submittedAt }
              pageInfo { hasNextPage endCursor }
            }
            reviewThreads(first: 100, after: $threadCursor) @include(if: $withThreads) {
              nodes {
                isResolved
                comments(first: 1) { nodes { author { login } } }
              }
              pageInfo { hasNextPage endCursor }
            }
            comments(first: 100, after: $commentCursor) @include(if: $withComments) {
              nodes { id author { login } body isMinimized }
              pageInfo { hasNextPage endCursor }
            }
          }
        }
      }`,
      {
        owner,
        name,
        number,
        reviewCursor,
        threadCursor,
        commentCursor,
        withReviews,
        withThreads,
        withComments,
      },
    );

    const pullRequest = data.repository?.pullRequest;
    if (!pullRequest) {
      return null;
    }

    if (withReviews) {
      reviews.push(...(pullRequest.reviews?.nodes ?? []));
      withReviews = Boolean(pullRequest.reviews?.pageInfo?.hasNextPage);
      reviewCursor = pullRequest.reviews?.pageInfo?.endCursor ?? null;
    }
    if (withThreads) {
      threads.push(...(pullRequest.reviewThreads?.nodes ?? []));
      withThreads = Boolean(pullRequest.reviewThreads?.pageInfo?.hasNextPage);
      threadCursor = pullRequest.reviewThreads?.pageInfo?.endCursor ?? null;
    }
    if (withComments) {
      comments.push(...(pullRequest.comments?.nodes ?? []));
      withComments = Boolean(pullRequest.comments?.pageInfo?.hasNextPage);
      commentCursor = pullRequest.comments?.pageInfo?.endCursor ?? null;
    }
  }

  return { reviews, threads, comments };
}

async function applyActions(github, actions) {
  for (const action of actions) {
    if (action.action === "minimize") {
      await github.graphql(
        `mutation($id: ID!) {
          minimizeComment(input: {subjectId: $id, classifier: RESOLVED}) {
            minimizedComment { isMinimized }
          }
        }`,
        { id: action.id },
      );
      continue;
    }

    await github.graphql(
      `mutation($id: ID!) {
        unminimizeComment(input: {subjectId: $id}) {
          unminimizedComment { isMinimized }
        }
      }`,
      { id: action.id },
    );
  }
}

export async function addressWalkthrough({ github, context, core }) {
  const issue = context.payload.issue;
  const pullRequest = context.payload.pull_request;
  const number = pullRequest?.number ?? issue?.number;
  if (!number || (issue && !issue.pull_request && !pullRequest)) {
    core.info("Event is not on a pull request.");
    return [];
  }

  const snapshot = await paginatePullRequest(
    github,
    context.repo.owner,
    context.repo.repo,
    number,
  );
  if (!snapshot) {
    core.info(`Pull request #${number} was not found.`);
    return [];
  }

  const actions = planWalkthroughActions(snapshot);
  await applyActions(github, actions);
  core.info(
    actions.length === 0
      ? "Left the CodeRabbit walkthrough unchanged."
      : `Updated ${actions.length} CodeRabbit walkthrough comment(s): ${actions
          .map((action) => action.action)
          .join(", ")}.`,
  );
  return actions;
}
