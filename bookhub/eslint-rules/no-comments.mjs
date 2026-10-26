const DIRECTIVE = /^\s*(eslint-disable|eslint-enable|@ts-expect-error)\b/;

export const noComments = {
  meta: {
    type: "suggestion",
    docs: { description: "There are no comments in code except the eslint-disable, eslint-enable and @ts-expect-error directives" },
    schema: [],
    messages: {
      comment: "no-comments: there are no comments in code, the reason for a decision is written in docs/architecture.md",
    },
  },
  create(context) {
    return {
      Program() {
        context.sourceCode
          .getAllComments()
          .filter((comment) => comment.type !== "Shebang" && !DIRECTIVE.test(comment.value))
          .forEach((comment) => context.report({ loc: comment.loc, messageId: "comment" }));
      },
    };
  },
};
