/* eslint-disable @typescript-eslint/no-require-imports -- Test-only CJS keeps the compiler declaration graph out of the app typecheck. */
// A timeline-level ScrollTrigger is valid. A child tween with its own trigger
// is not: two playheads would fight. Parse syntax rather than matching braces.
const ts = require('typescript');

function motionProblems(source) {
  const tree = ts.createSourceFile('source.tsx', source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const timelines = new Set();
  const problems = [];
  let pins = 0;
  const nameOf = (name) => ts.isIdentifier(name) || ts.isStringLiteral(name) ? name.text : '';
  const isTimelineFactory = (expression) =>
    ts.isCallExpression(expression) && ts.isPropertyAccessExpression(expression.expression) &&
    expression.expression.name.text === 'timeline';

  const collect = (node) => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer && isTimelineFactory(node.initializer)) {
      timelines.add(node.name.text);
    }
    if (ts.isPropertyAssignment(node) && nameOf(node.name) === 'pin' && node.initializer.kind === ts.SyntaxKind.TrueKeyword) pins += 1;
    ts.forEachChild(node, collect);
  };
  collect(tree);

  const timelineChain = (expression) => {
    if (ts.isParenthesizedExpression(expression)) return timelineChain(expression.expression);
    if (ts.isIdentifier(expression)) return timelines.has(expression.text);
    if (isTimelineFactory(expression)) return true;
    return ts.isCallExpression(expression) && ts.isPropertyAccessExpression(expression.expression) &&
      timelineChain(expression.expression.expression);
  };
  const containsTrigger = (node) => {
    if (ts.isPropertyAssignment(node) && nameOf(node.name) === 'scrollTrigger') return true;
    let found = false;
    ts.forEachChild(node, (child) => { if (containsTrigger(child)) found = true; });
    return found;
  };
  const childTweenWithTrigger = (node) => {
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) &&
        ['to', 'from', 'fromTo', 'set'].includes(node.expression.name.text) &&
        node.arguments.slice(1).some(containsTrigger)) return true;
    let found = false;
    ts.forEachChild(node, (child) => { if (childTweenWithTrigger(child)) found = true; });
    return found;
  };
  const inspect = (node) => {
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && timelineChain(node.expression.expression)) {
      const method = node.expression.name.text;
      if ((['to', 'from', 'fromTo', 'set'].includes(method) && node.arguments.slice(1).some(containsTrigger)) ||
          (method === 'add' && node.arguments.some(childTweenWithTrigger))) {
        problems.push(`nested ScrollTrigger in timeline.${method}`);
      }
    }
    ts.forEachChild(node, inspect);
  };
  inspect(tree);
  if (pins > 1) problems.push(`${pins} pins in one source file`);
  return problems;
}

module.exports = { motionProblems };
