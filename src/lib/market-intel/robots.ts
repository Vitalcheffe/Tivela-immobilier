export interface RobotsRules {
  allowed: (path: string) => boolean;
}

function parseGroups(text: string): Array<{ agents: string[]; rules: Array<{ allow: boolean; path: string }> }> {
  const groups: Array<{ agents: string[]; rules: Array<{ allow: boolean; path: string }> }> = [];
  let current: { agents: string[]; rules: Array<{ allow: boolean; path: string }> } | null = null;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, '').trim();
    if (!line) continue;
    const [keyRaw, ...rest] = line.split(':');
    const key = keyRaw.trim().toLowerCase();
    const value = rest.join(':').trim();
    if (key === 'user-agent') {
      if (!current || current.rules.length) {
        current = { agents: [value.toLowerCase()], rules: [] };
        groups.push(current);
      } else {
        current.agents.push(value.toLowerCase());
      }
      continue;
    }
    if (!current) continue;
    if (key === 'allow') current.rules.push({ allow: true, path: value || '/' });
    if (key === 'disallow' && value) current.rules.push({ allow: false, path: value });
  }
  return groups;
}

export function parseRobots(text: string, agent: string): RobotsRules {
  const groups = parseGroups(text);
  const needle = agent.toLowerCase();
  const matched =
    groups.find((group) => group.agents.some((item) => item !== '*' && needle.includes(item))) ??
    groups.find((group) => group.agents.includes('*'));
  const rules = matched?.rules ?? [];

  return {
    allowed(path: string) {
      const target = path.startsWith('/') ? path : `/${path}`;
      let winner: { allow: boolean; length: number } | null = null;
      for (const rule of rules) {
        if (!rule.path) continue;
        if (target.startsWith(rule.path) && (!winner || rule.path.length >= winner.length)) {
          winner = { allow: rule.allow, length: rule.path.length };
        }
      }
      return winner ? winner.allow : true;
    }
  };
}
