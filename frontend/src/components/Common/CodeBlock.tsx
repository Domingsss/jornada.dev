import { useState, type ReactNode } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';

interface CodeBlockProps {
  code: string;
  language?: 'advpl' | 'tlpp' | 'ambos' | 'sql';
  title?: string;
  compact?: boolean;
}

// Expressões regulares para realce sintático leve em AdvPL, TLPP e SQL sem carregar CodeMirror
const TOKEN_REGEX =
  /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|#(?:include|define|ifdef|ifndef|else|endif)\b|@(?:Get|Post|Put|Delete)\b|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\.(?:T|F|And|Or|Not)\.|::|:=|<=|>=|<>|!=|\b(?:User Function|Static Function|Begin Transaction|End Transaction|Do Case|EndCase|ElseIf|EndIf|EndDo|EndClass|EndTry|DisarmTransaction|Local|Private|Static|Public|Protected|Return|If|Else|While|For|To|Step|Next|Case|Otherwise|Class|From|Method|Constructor|Namespace|Using|Try|Catch|Nil|Self|SELECT|FROM|WHERE|AND|OR|IN|AS|COUNT|JOIN|ON)\b|\b(?:Character|Numeric|Logical|Date|Array|Json|Object|FWExecStatement|FWTemporaryTable|MPFormModel|FWFormView|FWFormStruct|FWMBrowse|FwMsExcelXlsx|FWRest|LongNameClass|JsonObject|FWLogMsg|RetSqlName|xFilial|FWxFilial|ChangeQuery|MsExecAuto|PARAMIXB|lMsErroAuto|oRest)\b|\b\d+(?:\.\d+)?\b)/gi;

const KEYWORD_SET = new Set([
  'user function',
  'static function',
  'begin transaction',
  'end transaction',
  'do case',
  'endcase',
  'elseif',
  'endif',
  'enddo',
  'endclass',
  'endtry',
  'disarmtransaction',
  'local',
  'private',
  'static',
  'public',
  'protected',
  'return',
  'if',
  'else',
  'while',
  'for',
  'to',
  'step',
  'next',
  'case',
  'otherwise',
  'class',
  'from',
  'method',
  'constructor',
  'namespace',
  'using',
  'try',
  'catch',
  'self',
  'select',
  'from',
  'where',
  'and',
  'or',
  'in',
  'as',
  'count',
  'join',
  'on',
]);

const TYPE_OR_API_SET = new Set([
  'character',
  'numeric',
  'logical',
  'date',
  'array',
  'json',
  'object',
  'fwexecstatement',
  'fwtemporarytable',
  'mpformmodel',
  'fwformview',
  'fwformstruct',
  'fwmbrowse',
  'fwmsexcelxlsx',
  'fwrest',
  'longnameclass',
  'jsonobject',
  'fwlogmsg',
  'retsqlname',
  'xfilial',
  'fwxfilial',
  'changequery',
  'msexecauto',
  'paramixb',
  'lmserroauto',
  'orest',
]);

function classifyToken(token: string): string {
  if (token.startsWith('//') || token.startsWith('/*')) {
    return 'var(--syn-comment)';
  }
  if (token.startsWith('#') || token.startsWith('@')) {
    return 'var(--syn-directive)';
  }
  if (token.startsWith('"') || token.startsWith("'")) {
    return 'var(--syn-string)';
  }
  if (/^\.(?:T|F|And|Or|Not)\.$/i.test(token) || /^nil$/i.test(token) || /^[:<>!=]+$/.test(token)) {
    return 'var(--syn-operator)';
  }
  if (/^\d+(?:\.\d+)?$/.test(token)) {
    return 'var(--syn-number)';
  }
  const lower = token.toLowerCase();
  if (KEYWORD_SET.has(lower)) {
    return 'var(--syn-keyword)';
  }
  if (TYPE_OR_API_SET.has(lower)) {
    return 'var(--syn-type)';
  }
  return 'var(--syn-plain)';
}

function highlightCode(source: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let keyCounter = 0;

  TOKEN_REGEX.lastIndex = 0;
  let match: RegExpExecArray | null = TOKEN_REGEX.exec(source);

  while (match !== null) {
    if (match.index > lastIndex) {
      nodes.push(source.slice(lastIndex, match.index));
    }
    const token = match[0];
    const color = classifyToken(token);
    nodes.push(
      <span key={`tok-${keyCounter++}`} style={{ color }}>
        {token}
      </span>,
    );
    lastIndex = match.index + token.length;
    match = TOKEN_REGEX.exec(source);
  }

  if (lastIndex < source.length) {
    nodes.push(source.slice(lastIndex));
  }

  return nodes;
}

const LANG_LABEL: Record<NonNullable<CodeBlockProps['language']>, string> = {
  advpl: 'AdvPL (.prw)',
  tlpp: 'TLPP (.tlpp)',
  ambos: 'AdvPL / TLPP',
  sql: 'SQL Protheus',
};

/**
 * Bloco de código com realce sintático leve para AdvPL/TLPP/SQL e botão de cópia acessível.
 */
export function CodeBlock({
  code,
  language = 'advpl',
  title,
  compact = false,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--border-default)] bg-[var(--bg-code)]">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-default)] bg-[var(--bg-subtle)] px-3 py-1.5">
        <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
          <Terminal className="h-3.5 w-3.5 text-[var(--accent-primary)]" aria-hidden="true" />
          <span className="font-mono">{title ?? LANG_LABEL[language]}</span>
        </div>

        <button
          type="button"
          onClick={() => void handleCopy()}
          aria-label="Copiar exemplo de código"
          className="inline-flex min-h-[36px] min-w-[44px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--border-default)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[var(--status-success-text)]" aria-hidden="true" />
              <span>Copiado</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-[var(--text-secondary)]" aria-hidden="true" />
              <span>Copiar</span>
            </>
          )}
        </button>
      </div>

      <span className="sr-only" aria-live="polite">
        {copied ? 'Código copiado para a área de transferência.' : ''}
      </span>

      <pre
        className={`overflow-x-auto font-mono text-[13px] leading-relaxed text-[var(--syn-plain)] ${
          compact ? 'p-3' : 'p-4'
        }`}
      >
        <code>{highlightCode(code)}</code>
      </pre>
    </div>
  );
}
