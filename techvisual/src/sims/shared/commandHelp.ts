import { correction } from '../../platform/terminal/guidance';
import type { LabSim } from './labSim';

export const grammars = {
  git: {
    commands: ['git', 'cat', 'less', 'ls', 'append', 'edit', 'nano', 'vim', 'code'],
    verbs: ['status', 'log', 'branch', 'switch', 'checkout', 'add', 'commit', 'merge', 'diff', 'show', 'revert', 'reset', 'push', 'pull', 'fetch'],
  },
  docker: {
    commands: ['docker', 'cat', 'curl'],
    verbs: ['ps', 'images', 'image', 'run', 'logs', 'rm', 'stop', 'start', 'restart', 'exec', 'volume', 'build'],
  },
  linux: {
    commands: ['sudo', 'df', 'du', 'pwd', 'ls', 'top', 'htop', 'ps', 'kill', 'systemctl', 'journalctl', 'truncate', 'rm', 'lsof', 'chmod', 'bash', 'sh', 'free', 'uptime', 'cat', 'less', 'tail'],
    verbs: ['status', 'restart', 'start'],
  },
  sql: {
    commands: ['SELECT', 'EXPLAIN', 'CREATE', 'DROP'],
    verbs: [],
  },
};

type ConsoleName = keyof typeof grammars;

/** Reuse the local lab's own help. A spelling suggestion never executes the corrected command. */
export function withCommandHelp<W>(name: ConsoleName, run: LabSim<W>['run']): LabSim<W>['run'] {
  const grammar: { commands: string[]; verbs: string[] } = grammars[name];
  const main = name === 'linux' ? 'systemctl' : name;
  return (world, argv) => {
    if (argv.some(value => !value.trim())) return { world, error: true, lines: ['Empty argument. Enter a value between the quotes or remove them.'] };
    const words = name === 'linux' && argv[0] === 'sudo' ? argv.slice(1) : argv;
    const [cmd = '', verb = ''] = words;
    if (cmd === 'help' && words.length > 1) return { world, error: true, lines: ['Type help on its own to list supported commands.'] };
    // -h has other meanings for tools such as df and du. Limit this shortcut
    // to the main command or a supported verb, never an arbitrary argument.
    const supportedTopic = words.length === 2 || (words.length === 3 && grammar.verbs.includes(words[2]!));
    const namedHelp = cmd === main && (cmd === 'docker' || cmd === 'git') &&
      (words.length === 1 || (verb === 'help' && supportedTopic));
    const flag = words.at(-1);
    const helpFlag = flag === '--help' || (flag === '-h' && cmd === main);
    if (cmd === 'help' || namedHelp || (helpFlag && grammar.commands.includes(cmd)
        && (words.length === 2 || (words.length === 3 && cmd === main && grammar.verbs.includes(verb))))) {
      const result = run(world, ['help']);
      if (cmd === 'docker' && verb === 'run' && flag === '-h') {
        return { ...result, help: true, lines: ['In docker run, -h expects a hostname. Use docker run --help for usage.', ...result.lines] };
      }
      return { ...result, help: true };
    }
    const result = run(world, argv);
    if (!result.error) return result;
    const hint = cmd === main ? correction(verb, grammar.verbs, cmd + ' ')
      : correction(name === 'sql' ? cmd.split(/\s+/, 1)[0]! : cmd, [...grammar.commands, 'help', 'clear']);
    return hint ? { ...result, lines: [result.lines[0] + ' ' + hint, ...result.lines.slice(1)] } : result;
  };
}
