// PreToolUse(Bash): commands that install/remove packages, push/publish to a
// remote, or rewrite/discard git history always need human involvement -
// even in an otherwise auto-accepting session, and even when
// chained/piped/substituted so a plain settings.json prefix pattern alone
// wouldn't necessarily catch it. Two tiers:
//  - 'deny': never run by the agent, not even with in-the-moment approval
//    (git push/commit/tag, gh release) - the agent hands the user the exact
//    command instead.
//  - 'ask': can be legitimate after the user explicitly approves that
//    specific invocation in the moment.
// Read-only or purely local commands (git status/log/diff, npm run/audit/ls,
// plain `git branch`/`git checkout`, ...) are not touched by this hook.
import { decide, readInput } from './lib.mjs';

/**
 * Per-binary danger check: `args` is the token list after the binary name
 * itself (subcommand first, then its own args/flags), already stripped of
 * surrounding punctuation.
 * @returns {'deny' | 'ask' | false}
 */
const RULES = {
  git(args) {
    const [sub, ...rest] = args;
    // push/commit: only the user ever runs these, by project rule - never the agent.
    // tag: release marker, same rule as push/commit.
    if (['push', 'commit', 'tag'].includes(sub)) return 'deny';
    // reset/revert/restore/clean/rebase: can discard or rewrite history - legitimate only
    // right after the user explicitly asks for that specific rollback/cleanup.
    if (['reset', 'revert', 'restore', 'clean', 'rebase'].includes(sub)) return 'ask';
    // branch create/list is fine; only deleting one is dangerous.
    if (sub === 'branch' && rest.some((arg) => ['-d', '-D', '--delete'].includes(arg))) return 'ask';
    return false;
  },
  npm(args) {
    const [sub] = args;
    const risky = [
      'install',
      'i',
      'ci',
      'update',
      'up',
      'uninstall',
      'un',
      'remove',
      'rm',
      'r',
      'publish',
      'add',
      'dedupe',
      'link',
    ].includes(sub);
    return risky ? 'ask' : false;
  },
  npx(args) {
    // Skip leading flags (-y/--yes/...) to find the actual package name, not just args[0].
    const sub = args.find((token) => !token.startsWith('-'));
    // prettier/tsc/nsk-tools are local dev-dependencies (or this project's own CLI) already in
    // this repo, not arbitrary installs.
    if (['prettier', 'tsc', 'nsk-tools'].includes(sub)) return false;
    // anything else can install-and-run an arbitrary package by design - no other safe subcommand.
    return 'ask';
  },
  // This project's own CLI (package.json "name"/"bin", version-pinned) - trusted as a whole
  // tool, not by enumerating its subcommands, so a new one doesn't need a rule update here.
  // Covers every invocation form (direct binary, via npx above, or via `npm run dev --`).
  'nsk-tools'() {
    return false;
  },
  // gh release: creating/editing/deleting a release - only the user does releases, never the
  // agent, same rule as git push/commit/tag.
  gh(args) {
    const [sub] = args;
    return sub === 'release' ? 'deny' : false;
  },
};

/**
 * Splits a shell command on &&, ||, ;, | and newlines, plus one level into
 * any $(...) / `...` substitutions - a chain or substitution must be checked
 * piece by piece, not as one opaque string.
 * @param {string} command - raw Bash tool command
 * @returns {string[]} trimmed, non-empty segments
 */
function segments(command) {
  const substitutions = [...command.matchAll(/\$\(([^()]*)\)|`([^`]*)`/g)].map((m) => m[1] ?? m[2]);
  return [command, ...substitutions]
    .flatMap((text) => text.split(/\n|&&|\|\||;|\|/))
    .map((segment) => segment.trim())
    .filter(Boolean);
}

/** Strips surrounding punctuation (parens, quotes, trailing `)`/`;`) from a token. */
function clean(token) {
  return token?.replace(/^[^\w./-]+|[^\w./-]+$/g, '');
}

/**
 * Tokenizes a segment, skipping leading env assignments / sudo / time / opening parens.
 * @param {string} segment - one command segment
 * @returns {string[]} cleaned tokens, first one is the binary
 */
function tokensOf(segment) {
  const stripped = segment.replace(/^(?:[A-Za-z_]\w*=\S+\s+|sudo\s+|command\s+|time\s+|\(+\s*)*/, '');
  return stripped.trim().split(/\s+/).map(clean).filter(Boolean);
}

/**
 * Finds the first dangerous command in `command` per the RULES above.
 * @param {string} command - raw Bash tool command
 * @returns {{ bin: string, seg: string, level: 'deny' | 'ask' } | null} the offending binary,
 *   segment and required decision, or null if clean
 */
function unsafeHit(command) {
  for (const seg of segments(command)) {
    const [bin, ...args] = tokensOf(seg);
    const base = bin?.replace(/^.*\//, '');
    const level = base && RULES[base]?.(args);
    if (level) return { bin: base, seg: seg, level: level };
  }
  return null;
}

const input = readInput();
if (input.tool_name !== 'Bash') process.exit(0);
const command = input.tool_input?.command;
if (!command) process.exit(0);

const hit = unsafeHit(command);
if (!hit) process.exit(0);

if (hit.level === 'deny') {
  decide(
    'deny',
    `"${hit.bin}" in \`${hit.seg}\` is never run by the agent, even with approval in the moment - hand the ` +
      'exact command to the user and let them run it themselves.',
  );
} else {
  decide(
    'ask',
    `"${hit.bin}" in \`${hit.seg}\` can install/remove packages or rewrite/discard git history - needs your ` +
      'explicit go-ahead every time.',
  );
}
