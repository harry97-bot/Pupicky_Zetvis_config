#!/usr/bin/env node
// ZETVIS → Codex 변환기. 원본은 agents/, 결과는 .agents/skills/ (Codex 저장소 스킬 경로).
//   node codex/zetvis-codex.mjs build             원본에서 Codex 스킬 재생성 (덮어쓰기만 하고 지우지 않음)
//   node codex/zetvis-codex.mjs check             원본과 결과가 일치하는지, 규격에 맞는지 검사
//   node codex/zetvis-codex.mjs install [--force] ~/.agents/skills 에 설치 (--force: 기존 폴더를 백업 위치로 옮기고 교체)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = path.join(ROOT, 'agents');
const OUT = path.join(ROOT, '.agents', 'skills');

// 자동 호출을 허용할 총괄 에이전트. 나머지는 $이름 또는 총괄의 라우팅으로만 불린다.
// 90개 설명을 모두 노출하면 Codex의 스킬 목록 예산(컨텍스트의 약 2%)을 넘어 일부가 누락될 수 있다.
const IMPLICIT = new Set(['zarvis-orchestrator', 'harrison', 'forge', 'money']);

// Claude 전용 표현 → Codex 표현. 사업 내용(Claude 기반 AI 사업, Claude API 기술 스택)은 바꾸지 않는다.
const REPLACE = [
  [/- \*\*권장 모델:\*\* Claude [^\n·]+· 높음/g, '- **권장 추론 강도:** high (모델은 현재 Codex 세션 설정을 따른다)'],
  [/~\/\.claude\/\.secrets\//g, '~/.codex/.secrets/'],
  [/\*\*GitHub \(gh CLI \/ Bash\)\*\*/g, '**GitHub (gh CLI / 셸)**'],
  [/\*\*Claude Preview \/ 브라우저\*\*/g, '**브라우저 도구**'],
];
// 변환 후 남아 있으면 안 되는 Claude Code 전용 표현
const FORBIDDEN = /\.claude\b|Claude (?:Code|Preview|Opus|Sonnet|Haiku|Fable)|mcp__|anthropic-skills:|AskUserQuestion|TodoWrite/;

const NOTE_LEAD = `> **Codex 실행 규칙**
> - 산하 에이전트는 자동으로 불리지 않는다. 표에서 \`이름\`을 고르면 이 파일 기준 \`../이름/SKILL.md\`를 직접 읽고 그 지침대로 수행한다.
> - 필요한 에이전트의 파일만 읽는다. 90개를 한꺼번에 읽지 않는다.
> - 독립적인 작업을 나눌 때는 Codex 서브에이전트에 해당 SKILL.md 경로와 입력 브리프를 넘긴다. 서브에이전트를 쓸 수 없으면 순서대로 직접 수행하고, 별도 에이전트를 실행했다고 보고하지 않는다.
> - 연결되지 않은 MCP·브라우저 도구가 필요하면 그 사실을 알리고 가능한 범위까지만 처리한다.`;
const NOTE_SUB = '> **Codex 실행 규칙:** 다른 에이전트가 필요하면 이 파일 기준 `../이름/SKILL.md`를 읽어 따른다. 연결되지 않은 도구가 필요하면 그 사실을 알리고 가능한 범위까지만 처리한다.';

const lf = (s) => s.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
const isText = (f) => /\.(md|ya?ml|csv|json|txt|mjs|js|py|sh|ps1)$/i.test(f);

function walk(dir, base = dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p, base) : [path.relative(base, p).replaceAll('\\', '/')];
  });
}

function sources() {
  const list = [];
  for (const group of fs.readdirSync(SRC).sort())
    for (const name of fs.readdirSync(path.join(SRC, group)).sort())
      if (fs.existsSync(path.join(SRC, group, name, 'SKILL.md')))
        list.push({ name, dir: path.join(SRC, group, name) });
  const names = list.map((s) => s.name);
  const dup = names.find((n, i) => names.indexOf(n) !== i);
  if (dup) throw new Error(`중복된 에이전트 이름: ${dup}`);
  return list;
}

function parse(text, name) {
  const m = lf(text).match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) throw new Error(`${name}: frontmatter 없음`);
  const field = (k) => {
    const raw = m[1].match(new RegExp(`^${k}:\\s*(.+)$`, 'm'))?.[1].trim();
    if (!raw) throw new Error(`${name}: ${k} 없음`);
    return raw.startsWith('"') ? JSON.parse(raw) : raw;
  };
  return { name: field('name'), description: field('description'), body: m[2] };
}

// Codex 화면용 한 줄 설명 (권장 64자 이하)
function shorten(description) {
  const first = description.split(/\. |\.$/)[0].trim();
  return first.length <= 64 ? first : `${first.slice(0, 63).trimEnd()}…`;
}

function convert({ name, dir }) {
  const s = parse(fs.readFileSync(path.join(dir, 'SKILL.md'), 'utf8'), name);
  if (s.name !== name) throw new Error(`${name}: 폴더명과 name(${s.name}) 불일치`);
  let body = s.body;
  for (const [from, to] of REPLACE) body = body.replace(from, to);
  // 첫 제목 바로 아래에 실행 규칙을 넣는다
  const h1 = body.match(/^# .+$/m);
  if (!h1) throw new Error(`${name}: 제목(#) 없음`);
  const at = h1.index + h1[0].length;
  const implicit = IMPLICIT.has(name);
  body = `${body.slice(0, at)}\n\n${implicit ? NOTE_LEAD : NOTE_SUB}${body.slice(at)}`.trimEnd() + '\n';

  const label = name.replace(/-(agent|orchestrator)$/, '').toUpperCase();
  const q = JSON.stringify;
  const files = new Map();
  files.set('SKILL.md', `---\nname: ${q(name)}\ndescription: ${q(s.description)}\n---\n${body}`);
  files.set('agents/openai.yaml', `interface:
  display_name: ${q(`ZETVIS ${label}`)}
  short_description: ${q(shorten(s.description))}
  default_prompt: ${q(`$${name} 스킬로 이 업무를 처리해줘.`)}
policy:
  allow_implicit_invocation: ${implicit}
`);
  for (const f of walk(dir)) {
    if (f === 'SKILL.md') continue;
    const buf = fs.readFileSync(path.join(dir, f));
    files.set(f, isText(f) ? lf(buf.toString('utf8')) : buf);
  }
  return files;
}

function expected() {
  const all = new Map();
  for (const s of sources()) for (const [f, c] of convert(s)) all.set(`${s.name}/${f}`, c);
  return all;
}

function build() {
  const all = expected();
  for (const [f, c] of all) {
    const p = path.join(OUT, f);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, c);
  }
  console.log(`생성 완료: 스킬 ${sources().length}개, 파일 ${all.size}개 → .agents/skills/`);
  const stale = walk(OUT).filter((f) => !all.has(f));
  if (stale.length) console.log(`원본에 없는 파일 ${stale.length}개가 남아 있습니다. 확인 후 직접 지우세요:\n${stale.join('\n')}`);
}

function check() {
  const all = expected();
  const errors = [];
  const actual = new Set(walk(OUT));
  const names = new Set(sources().map((s) => s.name));
  for (const [f, c] of all) {
    if (!actual.delete(f)) { errors.push(`없음: ${f}`); continue; }
    const buf = fs.readFileSync(path.join(OUT, f));
    const same = typeof c === 'string' ? lf(buf.toString('utf8')) === c : buf.equals(c);
    if (!same) errors.push(`원본과 다름: ${f}`);
    if (!f.endsWith('/SKILL.md')) continue;
    const name = f.split('/')[0];
    const s = parse(c, name);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name) || name.length > 64) errors.push(`이름 규격 위반: ${name}`);
    if (s.description.length > 1024 || /[<>]/.test(s.description)) errors.push(`설명 규격 위반: ${name}`);
    const bad = s.body.match(FORBIDDEN);
    if (bad) errors.push(`Claude 전용 표현 "${bad[0]}": ${name}`);
    for (const [, ref] of s.body.matchAll(/`([a-z]+(?:-[a-z]+)*-agent)`/g))
      if (!names.has(ref)) errors.push(`없는 에이전트 참조 ${ref}: ${name}`);
  }
  for (const f of actual) errors.push(`원본에 없는 파일: ${f}`);
  if (errors.length) {
    console.error(errors.join('\n') + `\n\n문제 ${errors.length}건. 원본을 고쳤다면 build를 다시 실행하세요.`);
    process.exit(1);
  }
  console.log(`검사 통과: 스킬 ${names.size}개, 파일 ${all.size}개`);
}

function install(force) {
  const home = os.homedir();
  const dest = path.join(home, '.agents', 'skills');
  const legacy = path.join(process.env.CODEX_HOME || path.join(home, '.codex'), 'skills');
  const names = sources().map((s) => s.name);
  const backup = path.join(home, '.agents', `skills-backup-${new Date().toISOString().replace(/[:.]/g, '-')}`);
  const skipped = [];
  let done = 0;
  for (const n of names) {
    const to = path.join(dest, n);
    if (fs.existsSync(to)) {
      if (!force) { skipped.push(n); continue; }
      fs.mkdirSync(backup, { recursive: true });
      fs.renameSync(to, path.join(backup, n));
    }
    fs.cpSync(path.join(OUT, n), to, { recursive: true });
    done++;
  }
  console.log(`설치 ${done}개 → ${dest}`);
  if (skipped.length) console.log(`이미 있어 건너뜀 ${skipped.length}개 (교체하려면 --force): ${skipped.join(', ')}`);
  if (fs.existsSync(backup)) console.log(`기존 폴더 백업: ${backup}`);
  const clash = names.filter((n) => fs.existsSync(path.join(legacy, n)));
  if (clash.length) console.log(`주의: ${legacy} 에 같은 이름의 스킬 ${clash.length}개가 있습니다. 이 스크립트는 그 폴더를 건드리지 않으므로 어느 쪽을 쓸지 직접 정리하세요: ${clash.join(', ')}`);
}

const [cmd, ...args] = process.argv.slice(2);
if (cmd === 'build') build();
else if (cmd === 'check') check();
else if (cmd === 'install') install(args.includes('--force'));
else { console.error('사용법: node codex/zetvis-codex.mjs build | check | install [--force]'); process.exit(1); }
