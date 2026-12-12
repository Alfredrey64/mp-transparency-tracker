// A const or let read on a line that runs before the line declaring it: the page throws "Cannot access before initialization" and draws nothing. It happened on the live
// site in December 2026. ESLint's own "no-use-before-define" also flags the safe case (a function that reads something declared further down but is only called later), so
// this flags only the reads that run straight away: those in the same function as the declaration, not inside a function nested in it.
const ownerFunction = (scope) => {
  let s = scope;
  while (s && s.type !== "function" && s.type !== "module" && s.type !== "global" && s.type !== "class-field-initializer") s = s.upper;
  return s;
};

export default {
  meta: { type: "problem", schema: [], messages: { early: "'{{name}}' is read here before the line that declares it, which throws when this runs." } },
  create(context) {
    return {
      "Program:exit"(program) {
        const visit = (scope) => {
          for (const ref of scope.references) {
            const def = ref.resolved?.defs[0];
            if (!def || def.type !== "Variable" || def.parent?.kind === "var" || !def.parent) continue;
            if (ownerFunction(ref.from) !== ownerFunction(ref.resolved.scope)) continue;
            // Read before the declaration has finished: either earlier in the file, or inside the value being given to it.
            if (ref.identifier !== def.name && ref.identifier.range[0] < def.node.range[1]) context.report({ node: ref.identifier, messageId: "early", data: { name: ref.identifier.name } });
          }
          scope.childScopes.forEach(visit);
        };
        visit(context.sourceCode.getScope(program));
      },
    };
  },
};
