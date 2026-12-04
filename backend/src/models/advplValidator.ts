import type { ExerciseDefinition, ValidationRulePattern } from './curriculum/types.js';

export const MAX_CODE_LENGTH = 20_000;

export interface CheckItemResult {
  id: string;
  label: string;
  passed: boolean;
  hint: string;
}

export interface SonarAlert {
  ruleId: string;
  severity: 'CRITICAL' | 'MAJOR' | 'MINOR' | 'INFO';
  title: string;
  message: string;
}

export interface ValidationResult {
  passed: boolean;
  summary: string;
  checks: CheckItemResult[];
  sonarAlerts: SonarAlert[];
  gentleTip: string;
}

interface BlockPair {
  name: string;
  openRegex: RegExp;
  closeRegex: RegExp;
}

// Pares estruturais da sintaxe AdvPL e TLPP
const BLOCK_PAIRS: readonly BlockPair[] = [
  { name: 'If / EndIf', openRegex: /^\s*If\b/i, closeRegex: /^\s*EndIf\b/i },
  { name: 'While / EndDo', openRegex: /^\s*(?:Do\s+)?While\b/i, closeRegex: /^\s*EndDo\b/i },
  { name: 'For / Next', openRegex: /^\s*For\b/i, closeRegex: /^\s*Next\b/i },
  { name: 'Do Case / EndCase', openRegex: /^\s*Do\s+Case\b/i, closeRegex: /^\s*EndCase\b/i },
  { name: 'Try / EndTry', openRegex: /^\s*Try\b/i, closeRegex: /^\s*EndTry\b/i },
  { name: 'Class / EndClass', openRegex: /^\s*Class\b/i, closeRegex: /^\s*EndClass\b/i },
  {
    name: 'Begin Transaction / End Transaction',
    openRegex: /^\s*Begin\s+Transaction\b/i,
    closeRegex: /^\s*End\s+Transaction\b/i,
  },
];

interface SonarRuleDefinition {
  ruleId: string;
  severity: 'CRITICAL' | 'MAJOR' | 'MINOR' | 'INFO';
  title: string;
  regex: RegExp;
  message: string;
}

// Regras estáticas extraídas de sonarqube-rules-reference.md e code-review/SKILL.md
const GLOBAL_SONAR_RULES: readonly SonarRuleDefinition[] = [
  {
    ruleId: 'CA2022',
    severity: 'CRITICAL',
    title: 'StaticCall() é proibido',
    regex: /\bStaticCall\s*\(/i,
    message: 'Substitua StaticCall() por FWLoadModel(), FWLoadMenuDef() ou chamada via Namespace.',
  },
  {
    ruleId: 'CA2023',
    severity: 'CRITICAL',
    title: 'PTInternal() restrito',
    regex: /\bPTInternal\s*\(/i,
    message: 'A função PTInternal() é restrita e não deve ser utilizada em customizações.',
  },
  {
    ruleId: 'CA2024',
    severity: 'CRITICAL',
    title: 'Atribuição proibida em __cUserID',
    regex: /\b__cUserID\s*:=/i,
    message: '__cUserID é somente leitura; nunca altere variáveis globais de sessão.',
  },
  {
    ruleId: 'CA2025',
    severity: 'CRITICAL',
    title: 'Atribuição proibida em cEmpAnt',
    regex: /\bcEmpAnt\s*:=/i,
    message: 'cEmpAnt é somente leitura; use APIs de ambiente do framework.',
  },
  {
    ruleId: 'CA1000',
    severity: 'MAJOR',
    title: 'Driver ISAM legado (CriaTrab/DBCreate)',
    regex: /\b(MSCREATE|DBCREATE|CRIATRAB)\s*\(/i,
    message: 'Troque CriaTrab/DBCreate por FWTemporaryTable() em modo relacional.',
  },
  {
    ruleId: 'CA1004',
    severity: 'MINOR',
    title: 'Console legado (ConOut/OutErr)',
    regex: /\b(ConOut|OutErr)\s*\(/i,
    message: 'Prefira FWLogMsg() para registrar logs estruturados no AppServer.',
  },
  {
    ruleId: 'CA4000',
    severity: 'INFO',
    title: 'IIF() inline reduz legibilidade',
    regex: /\bIIF\s*\(/i,
    message: 'Prefira blocos explícitos If / Else / EndIf no lugar de IIF().',
  },
  {
    ruleId: 'CA3001',
    severity: 'MINOR',
    title: 'Diretiva #include em maiúsculo',
    regex: /^\s*#INCLUDE\b/m,
    message: 'Escreva #include sempre em letras minúsculas (ex.: #include "totvs.ch").',
  },
  {
    ruleId: 'CA3002',
    severity: 'MINOR',
    title: 'Nome de classe base incorreto',
    regex: /\bLongClassName\b/,
    message: 'Use LongNameClass na herança (não LongClassName).',
  },
  {
    ruleId: 'CA2004',
    severity: 'CRITICAL',
    title: 'Acesso direto proibido a tabela SX*/SM0',
    regex: /\bDbSelectArea\s*\(\s*["'](?:SX[0-9A-Z]|SM0)["']\s*\)/i,
    message: 'Nunca use DbSelectArea em SX* ou SM0; utilize FWSX3Util, RetSqlName ou SuperGetMV.',
  },
  {
    ruleId: 'BG1200',
    severity: 'INFO',
    title: 'ErrorBlock legado',
    regex: /\bErrorBlock\s*\(/i,
    message: 'Em TLPP, substitua ErrorBlock() por blocos Try ... Catch ... EndTry.',
  },
  {
    ruleId: 'CA2052',
    severity: 'CRITICAL',
    title: 'Possível senha hardcoded no fonte',
    regex: /\b(?:cPass|cPassword|cSenha)\s*:=\s*["'][^"']+["']/i,
    message: 'Nunca fixe senhas ou tokens no código-fonte; use configuração segura de ambiente.',
  },
];

/**
 * Remove comentários de linha (//) e bloco (/* *\/) preservando quebras de linha,
 * evitando falsos positivos quando regras aparecem comentadas.
 */
function stripCommentsPreservingLines(source: string): string {
  const withoutBlockComments = source.replace(/\/\*[\s\S]*?\*\//g, (match) =>
    match.replace(/[^\n]/g, ' '),
  );

  return withoutBlockComments
    .split('\n')
    .map((line) => line.replace(/\/\/.*$/, ''))
    .join('\n');
}

function checkBalancedStructures(cleanCode: string): CheckItemResult {
  const lines = cleanCode.split('\n');
  const issues: string[] = [];

  for (const pair of BLOCK_PAIRS) {
    let depth = 0;
    for (const line of lines) {
      if (pair.openRegex.test(line)) {
        depth += 1;
      }
      if (pair.closeRegex.test(line)) {
        depth -= 1;
        if (depth < 0) {
          issues.push(`Fechamento extra em ${pair.name}`);
          break;
        }
      }
    }
    if (depth > 0) {
      issues.push(`Bloco ${pair.name} aberto sem fechamento`);
    }
  }

  let openParens = 0;
  for (const char of cleanCode) {
    if (char === '(') {
      openParens += 1;
    } else if (char === ')') {
      openParens -= 1;
      if (openParens < 0) {
        issues.push('Parêntese ")" sem abertura correspondente');
        break;
      }
    }
  }
  if (openParens > 0) {
    issues.push('Parêntese "(" aberto sem fechamento');
  }

  if (issues.length > 0) {
    return {
      id: 'balanced-blocks',
      label: 'Blocos e parênteses balanceados',
      passed: false,
      hint: issues[0] ?? 'Revise abertura e fechamento de blocos e parênteses.',
    };
  }

  return {
    id: 'balanced-blocks',
    label: 'Blocos e parênteses balanceados',
    passed: true,
    hint: 'Estrutura de blocos consistente.',
  };
}

function detectContextSonarAlerts(cleanCode: string): SonarAlert[] {
  const alerts: SonarAlert[] = [];
  const lines = cleanCode.split('\n');

  // CA1003 e CA1002: detectar APIs custosas em loops e UI dentro de transação
  let loopDepth = 0;
  let inTransaction = false;
  let hasLoopAlert = false;
  let hasTransactionAlert = false;

  for (const line of lines) {
    if (/^\s*(?:While|Do\s+While|For)\b/i.test(line)) {
      loopDepth += 1;
    }
    if (/^\s*(?:EndDo|Next)\b/i.test(line) && loopDepth > 0) {
      loopDepth -= 1;
    }
    if (/^\s*Begin\s+Transaction\b/i.test(line)) {
      inTransaction = true;
    }
    if (/^\s*End\s+Transaction\b/i.test(line)) {
      inTransaction = false;
    }

    if (
      !hasLoopAlert &&
      loopDepth > 0 &&
      /\b(SuperGetMV|GetMV|ExistBlock|AllUsers|Pergunte)\s*\(/i.test(line)
    ) {
      hasLoopAlert = true;
      alerts.push({
        ruleId: 'CA1003',
        severity: 'MAJOR',
        title: 'API custosa dentro de laço de repetição',
        message: 'Mova SuperGetMV/GetMV/ExistBlock para antes do While/For para ganhar performance.',
      });
    }

    if (
      !hasTransactionAlert &&
      inTransaction &&
      /\b(MsgAlert|MsgInfo|MsgYesNo|Aviso|Help|Pergunte)\s*\(/i.test(line)
    ) {
      hasTransactionAlert = true;
      alerts.push({
        ruleId: 'CA1002',
        severity: 'MAJOR',
        title: 'Chamada de tela dentro de transação',
        message: 'Mova MsgAlert/MsgInfo/Pergunte para fora de Begin Transaction / End Transaction.',
      });
    }
  }

  return alerts;
}

function evaluatePatternRule(
  rule: ValidationRulePattern,
  source: string,
  invertMatch: boolean,
): CheckItemResult {
  const regex = new RegExp(rule.pattern, rule.flags ?? 'i');
  const matched = regex.test(source);
  const passed = invertMatch ? !matched : matched;

  return {
    id: rule.id,
    label: rule.label,
    passed,
    hint: rule.hint,
  };
}

/**
 * Executa validação estática completa de um trecho AdvPL/TLPP submetido no editor.
 * Não executa código nem chama compilador externo — opera apenas por análise segura de texto.
 */
export function validateExerciseCode(
  exercise: ExerciseDefinition,
  rawCode: string,
): ValidationResult {
  const trimmed = rawCode.trim();
  if (trimmed.length === 0) {
    return {
      passed: false,
      summary: 'O editor está vazio — comece ajustando uma linha por vez.',
      checks: [
        {
          id: 'non-empty',
          label: 'Código preenchido no editor',
          passed: false,
          hint: 'Escreva ou ajuste o código no editor antes de validar.',
        },
      ],
      sonarAlerts: [],
      gentleTip: exercise.hints[0],
    };
  }

  if (rawCode.length > MAX_CODE_LENGTH) {
    return {
      passed: false,
      summary: 'O código ultrapassou o limite de 20.000 caracteres permitido.',
      checks: [],
      sonarAlerts: [],
      gentleTip: 'Mantenha apenas a rotina solicitada no exercício.',
    };
  }

  const cleanCode = stripCommentsPreservingLines(rawCode);
  const checks: CheckItemResult[] = [];

  if (exercise.validationRules.requireBalancedBlocks) {
    checks.push(checkBalancedStructures(cleanCode));
  }

  for (const rule of exercise.validationRules.requiredPatterns) {
    // Regras que verificam Protheus.doc ou tags @param/@type precisam ler o código original com comentários
    const checksDocs =
      rule.pattern.includes('Protheus') ||
      /@(?:type|author|since|param|return|table|obs|example)/i.test(rule.pattern);
    const target = checksDocs ? rawCode : cleanCode;
    checks.push(evaluatePatternRule(rule, target, false));
  }

  for (const rule of exercise.validationRules.forbiddenPatterns ?? []) {
    checks.push(evaluatePatternRule(rule, cleanCode, true));
  }

  const sonarAlerts: SonarAlert[] = [];
  if (exercise.validationRules.enforceSonarRules) {
    for (const sonarRule of GLOBAL_SONAR_RULES) {
      // CA3001 lê texto original para detectar #INCLUDE em maiúsculo mesmo na 1ª linha
      const target = sonarRule.ruleId === 'CA3001' ? rawCode : cleanCode;
      if (sonarRule.regex.test(target)) {
        sonarAlerts.push({
          ruleId: sonarRule.ruleId,
          severity: sonarRule.severity,
          title: sonarRule.title,
          message: sonarRule.message,
        });
      }
    }
    sonarAlerts.push(...detectContextSonarAlerts(cleanCode));
  }

  const hasFailedCheck = checks.some((item) => !item.passed);
  const hasBlockingSonar = sonarAlerts.some(
    (alert) => alert.severity === 'CRITICAL' || alert.severity === 'MAJOR',
  );
  const passed = !hasFailedCheck && !hasBlockingSonar;

  const firstFailedCheck = checks.find((item) => !item.passed);
  const firstSonar = sonarAlerts[0];

  const gentleTip = passed
    ? 'Tudo certo! Você aplicou o conceito e seguiu as boas práticas TOTVS/SonarQube.'
    : (firstFailedCheck?.hint ?? firstSonar?.message ?? exercise.hints[0]);

  const summary = passed
    ? 'Excelente! Código validado com sucesso e pronto para o próximo passo.'
    : 'Quase lá — ajuste apenas o ponto destacado abaixo e valide de novo no seu tempo.';

  return {
    passed,
    summary,
    checks,
    sonarAlerts,
    gentleTip,
  };
}
