import type { RankDefinition } from './types.js';

// Rank 3 — Prata: Sintaxe, Escopo e Fluxo em AdvPL
export const rank3: RankDefinition = {
  id: 3,
  slug: 'rank-3-prata',
  rankOrder: 3,
  title: 'Rank 3 — Prata',
  badge: 'Júnior',
  subtitle: 'Sintaxe, Escopo de Variáveis e Fluxo em AdvPL',
  description:
    'Escreva fontes .prw limpos, com escopo correto, notação húngara e estruturas de controle sem vícios legados.',
  topics: [
    {
      id: 7,
      slug: 'r3-primeiro-programa-prw',
      topicOrder: 1,
      title: 'Anatomia de um .prw: User Function, Static Function e ProtheusDOC',
      language: 'advpl',
      estimatedMinutes: 5,
      summary:
        'Entenda a diferença entre User Function, Static Function e como documentar rotinas no padrão TOTVS.',
      tags: ['User Function', 'Static Function', 'Protheus.doc', 'U_'],
      readingCards: [
        {
          id: 'r3-t1-c1',
          title: 'User Function vs Static Function',
          body: 'User Function pode ser chamada pelo menu do Protheus ou por outros fontes com o prefixo U_ (ex: U_MINHAROT). Static Function só existe dentro do próprio arquivo .prw, ideal para auxiliares.',
          tip: 'Em customizações nunca declare "Function" pura — isso é reservado para o código padrão da TOTVS.',
        },
        {
          id: 'r3-t1-c2',
          title: 'Limite de 10 caracteres em AdvPL',
          body: 'No AdvPL clássico (.prw), nomes de funções e variáveis têm limite prático de 10 caracteres (o U_ não conta no nome da User Function). Já o TLPP elimina essa limitação.',
          codeExample:
            '// No arquivo .prw:\nUser Function R3HELLO()\n  Local cSaudacao := MontaTexto()\nReturn cSaudacao\n\nStatic Function MontaTexto()\nReturn "Ola, Protheus!"',
        },
        {
          id: 'r3-t1-c3',
          title: 'Documentação ProtheusDOC',
          body: 'Toda User Function (e boas Static Functions) deve ter o cabeçalho /*/{Protheus.doc} com @type, @author, @since, @param e @return para gerar documentação automática e passar na revisão.',
        },
      ],
      questions: [
        {
          id: 13,
          questionOrder: 1,
          prompt:
            'Qual modificador de função deve ser usado em rotinas auxiliares que só serão chamadas dentro do mesmo arquivo .prw?',
          options: ['Function', 'User Function', 'Static Function', 'Public Function'],
          correctIndex: 2,
          explanation:
            'Static Function limita a visibilidade ao próprio arquivo fonte, evitando colisões de nomes no RPO.',
        },
        {
          id: 14,
          questionOrder: 2,
          prompt:
            'Quando você cria User Function CALC01() em um fonte customizado, como outra rotina AdvPL a invoca?',
          options: ['CALC01()', 'U_CALC01()', 'S_CALC01()', 'User.CALC01()'],
          correctIndex: 1,
          explanation:
            'Na chamada de uma User Function customizada usa-se o prefixo U_ (U_CALC01()), embora na declaração nunca se escreva U_.',
        },
        {
          id: 43,
          questionOrder: 3,
          prompt: 'Qual é o limite máximo de caracteres para nomes de funções e variáveis no AdvPL clássico (.prw)?',
          options: ['8 caracteres', '10 caracteres', '32 caracteres', 'Sem limite'],
          correctIndex: 1,
          explanation: 'No AdvPL clássico (.prw) identificadores são truncados em 10 caracteres (o prefixo U_ não conta); no TLPP (.tlpp) esse limite foi removido.',
        },
      ],
      exercise: {
        id: 7,
        title: 'Estruturando um .prw com Helper Static Function',
        language: 'advpl',
        fileExtension: '.prw',
        instructions: [
          'Comece com #include "totvs.ch" e bloco /*/{Protheus.doc} R3PRG01.',
          'Crie User Function R3PRG01(cNome) que chama Static Function FormataNome(cNome).',
          'Retorne a string formatada pela função principal.',
        ],
        starterCode:
          '#include "totvs.ch"\n\nUser Function R3PRG01(cNome)\n  Local cSaida := ""\nReturn cSaida\n',
        solutionCode:
          '#include "totvs.ch"\n\n/*/{Protheus.doc} R3PRG01\nFormata nome para exibicao padrao.\n@type user function\n@author Dev Protheus\n@since 03/12/2026\n@param cNome, character, nome original\n@return character, nome normalizado\n/*/\nUser Function R3PRG01(cNome)\n  Local cSaida := FormataNam(cNome)\nReturn cSaida\n\nStatic Function FormataNam(cTexto)\nReturn AllTrim(Upper(cTexto))\n',
        hints: [
          'Inclua /*/{Protheus.doc} R3PRG01 com @type, @author, @since, @param e @return.',
          'Crie abaixo uma Static Function (ex: Static Function FormataNam(cTexto)) usando AllTrim() ou Upper().',
          'Chame a Static Function dentro de R3PRG01 para preencher cSaida.',
        ],
        validationRules: {
          requiredPatterns: [
            {
              id: 'req-doc',
              label: 'Documentação ProtheusDOC presente',
              pattern: '/\\*/\\{Protheus\\.doc\\}[\\s\\S]*@type[\\s\\S]*@author[\\s\\S]*@since',
              flags: 'i',
              hint: 'Documente a User Function com /*/{Protheus.doc}.',
            },
            {
              id: 'req-static-fn',
              label: 'Uso de Static Function auxiliar',
              pattern: 'Static\\s+Function\\s+[A-Za-z0-9_]+\\s*\\(',
              flags: 'i',
              hint: 'Extraia o processamento para uma Static Function.',
            },
          ],
          requireBalancedBlocks: true,
          enforceSonarRules: true,
        },
      },
    },
    {
      id: 8,
      slug: 'r3-variaveis-escopo',
      topicOrder: 2,
      title: 'Variáveis, Tipos de Dados e Notação Húngara',
      language: 'advpl',
      estimatedMinutes: 5,
      summary:
        'Domine os tipos primitivos do AdvPL, evite armadilhas de Private/Public e aplique prefixos claros.',
      tags: ['Local', 'Static', 'Private', 'Default', 'Notação Húngara'],
      readingCards: [
        {
          id: 'r3-t2-c1',
          title: 'Notação Húngara no Protheus',
          body: 'Em AdvPL a tipagem é dinâmica, então o prefixo da variável mostra seu tipo para quem lê: c (Caractere), n (Numérico), l (Lógico .T./.F.), d (Data), a (Array), o (Objeto) e b (Bloco de código).',
          codeExample:
            'Local cCliente := "000001"\nLocal nValor   := 150.50\nLocal lAtivo   := .T.\nLocal dEmissao := Date()\nLocal aItens   := {}',
        },
        {
          id: 'r3-t2-c2',
          title: 'Por que preferir Local em vez de Private',
          body: 'Variáveis Private vazam para todas as funções chamadas abaixo na pilha e podem sobrescrever dados do ERP por acidente. Use sempre Local, e reserve Static apenas para estado do próprio fonte.',
          tip: 'Nunca reatribua variáveis de sistema como __cUserID ou cEmpAnt (SonarQube CA2024/CA2025).',
        },
        {
          id: 'r3-t2-c3',
          title: 'Default para Parâmetros Opcionais',
          body: 'Use a diretiva Default (de totvs.ch) para definir valores padrão de parâmetros não informados sem precisar de blocos longos de checagem.',
          codeExample:
            'Static Function SomaTaxa(nValor, nTaxa)\n  Default nTaxa := 0.10\nReturn nValor * (1 + nTaxa)',
        },
      ],
      questions: [
        {
          id: 15,
          questionOrder: 1,
          prompt:
            'Na convenção de nomenclatura TOTVS (notação húngara), qual variável representa corretamente um valor Lógico e um Array?',
          options: [
            'bAtivo e vItens',
            'lAtivo e aItens',
            'fAtivo e lItens',
            'sAtivo e mItens',
          ],
          correctIndex: 1,
          explanation:
            'Prefixo "l" indica Logical (.T./.F.) e "a" indica Array ({}). "b" é reservado para CodeBlock.',
        },
        {
          id: 16,
          questionOrder: 2,
          prompt:
            'Qual declaração abaixo viola diretamente regras críticas de segurança do SonarQube (CA2024/CA2025)?',
          options: [
            'Local cUser := __cUserID',
            '__cUserID := "000000"',
            'Local lOk := .T.',
            'Default nPrazo := 30',
          ],
          correctIndex: 1,
          explanation:
            '__cUserID e cEmpAnt são variáveis de ambiente somente leitura; atribuir valores a elas é proibido (CRITICAL).',
        },
        {
          id: 44,
          questionOrder: 3,
          prompt: 'Para definir um valor padrão quando um parâmetro opcional chega como Nil em AdvPL, qual diretiva usamos?',
          options: ['Optional nTaxa := 10', 'Default nTaxa := 10', 'Param nTaxa := 10', 'Static nTaxa := 10'],
          correctIndex: 1,
          explanation: 'A diretiva Default (definida em totvs.ch) atribui o valor padrão somente quando o argumento é Nil.',
        },
      ],
      exercise: {
        id: 8,
        title: 'Convertendo Escopo Private para Local Seguro',
        language: 'advpl',
        fileExtension: '.prw',
        instructions: [
          'Substitua as variáveis Private por Local com prefixos húngaros corretos (nTotal, lAprovado, cStatus).',
          'Use Default nDesconto := 0 para o parâmetro opcional nDesconto.',
          'Garanta que nenhuma variável de sistema (__cUserID, cEmpAnt) seja alterada.',
        ],
        starterCode:
          '#include "totvs.ch"\n\nUser Function R3VAR01(nValor, nDesconto)\n  Private total := 0\n  Private status := "PENDENTE"\n  total := nValor - nDesconto\nReturn total\n',
        solutionCode:
          '#include "totvs.ch"\n\nUser Function R3VAR01(nValor, nDesconto)\n  Local nTotal := 0\n  Local cStatus := "PENDENTE"\n  Local lAprovado := .F.\n\n  Default nDesconto := 0\n  nTotal := nValor - nDesconto\n  If nTotal > 0\n    lAprovado := .T.\n    cStatus := "OK"\n  EndIf\nReturn {nTotal, lAprovado, cStatus}\n',
        hints: [
          'Troque Private total e Private status por Local nTotal e Local cStatus (mais Local lAprovado := .F.).',
          'Adicione Default nDesconto := 0 logo após as declarações Local.',
          'Garanta que não exista nenhuma keyword Private no código.',
        ],
        validationRules: {
          requiredPatterns: [
            {
              id: 'req-local',
              label: 'Uso de escopo Local com prefixo húngaro',
              pattern: 'Local\\s+nTotal[\\s\\S]*Local\\s+cStatus',
              flags: 'i',
              hint: 'Declare Local nTotal e Local cStatus.',
            },
            {
              id: 'req-default',
              label: 'Parâmetro opcional com Default nDesconto',
              pattern: 'Default\\s+nDesconto\\s*:=',
              flags: 'i',
              hint: 'Use Default nDesconto := 0 para garantir segurança quando omitido.',
            },
          ],
          forbiddenPatterns: [
            {
              id: 'forb-private',
              label: 'Remover escopo Private inseguro',
              pattern: '\\bPrivate\\b',
              flags: 'i',
              hint: 'Substitua Private por Local.',
            },
          ],
          requireBalancedBlocks: true,
          enforceSonarRules: true,
        },
      },
    },
    {
      id: 9,
      slug: 'r3-fluxo-funcoes-padrao',
      topicOrder: 3,
      title: 'Controle de Fluxo (If, Case, For, While) e Funções Padrão',
      language: 'advpl',
      estimatedMinutes: 6,
      summary:
        'Estruturas de decisão e repetição em AdvPL limpo — evitando IIF() e dominando manipulação de strings, datas e arrays.',
      tags: ['If/EndIf', 'Do Case', 'For/Next', 'While/EndDo', 'CA4000'],
      readingCards: [
        {
          id: 'r3-t3-c1',
          title: 'If / ElseIf / Else / EndIf (e adeus IIF)',
          body: 'Em AdvPL, blocos usam If ... ElseIf ... Else ... EndIf. O SonarQube (CA4000) recomenda evitar IIF() inline porque prejudica a leitura em customizações maiores.',
          codeExample:
            'If nSaldo > 0\n  cSituacao := "POSITIVO"\nElse\n  cSituacao := "ZERADO"\nEndIf',
        },
        {
          id: 'r3-t3-c2',
          title: 'Do Case e Laços For / While',
          body: 'Use Do Case / Case / Otherwise / EndCase para múltiplas condições. Para listas use For nX := 1 To Len(aLista) ... Next nX; para cursor de tabela use While !(cAlias)->(Eof()) ... EndDo.',
          codeExample:
            'For nX := 1 To Len(aItens)\n  nSoma += aItens[nX]\nNext nX',
        },
        {
          id: 'r3-t3-c3',
          title: 'Funções Essenciais do Dia a Dia',
          body: 'Strings: AllTrim(), Upper(), SubStr(), StrZero(). Datas: Date(), DToS(), SToD(), DaySum(). Arrays: AAdd(), Len(), AScan(), ASort().',
          tip: 'No Protheus, datas no banco são gravadas como texto "AAAAMMDD" — use DToS() e SToD() para converter.',
        },
      ],
      questions: [
        {
          id: 17,
          questionOrder: 1,
          prompt:
            'Como convertemos uma variável do tipo Date em string no formato "AAAAMMDD" para comparar com o banco no Protheus?',
          options: ['Str(dData)', 'DToS(dData)', 'AllTrim(dData)', 'cValToChar(dData)'],
          correctIndex: 1,
          explanation:
            'DToS() (Date To String) retorna exatamente "AAAAMMDD", formato padrão armazenado nas tabelas do Protheus.',
        },
        {
          id: 18,
          questionOrder: 2,
          prompt:
            'Qual função de array adiciona um novo elemento ao final de aLista em AdvPL?',
          options: ['aLista.push(x)', 'AAdd(aLista, x)', 'Append(aLista, x)', 'AScan(aLista, x)'],
          correctIndex: 1,
          explanation:
            'AAdd(aArray, xValor) acrescenta um item ao final do array; AScan() serve para buscar um elemento.',
        },
        {
          id: 45,
          questionOrder: 3,
          prompt: 'Por que a regra SonarQube CA4000 recomenda substituir IIF() por blocos If / Else / EndIf?',
          options: [
            'IIF() não compila em RPO de produção',
            'If / Else / EndIf melhora legibilidade, depuração passo a passo e cobertura de testes',
            'IIF() só aceita valores numéricos',
            'If / Else / EndIf consome menos memória no DBAccess',
          ],
          correctIndex: 1,
          explanation: 'Blocos explícitos facilitam o debug no TDS-VSCode e evitam expressões aninhadas difíceis de manter.',
        },
      ],
      exercise: {
        id: 9,
        title: 'Substituindo IIF por If/EndIf e Somando Array com For',
        language: 'advpl',
        fileExtension: '.prw',
        instructions: [
          'Remova o IIF() do código inicial e substitua por um bloco If / Else / EndIf.',
          'Percorra o array aValores usando For nX := 1 To Len(aValores) ... Next nX somando apenas valores > 0.',
          'Retorne a soma calculada.',
        ],
        starterCode:
          '#include "totvs.ch"\n\nUser Function R3FLX01(aValores)\n  Local nX := 0\n  Local nTotal := 0\n  Local cTipo := IIF(Len(aValores) > 0, "COM_ITENS", "VAZIO")\n  // Percorra aValores com For/Next\nReturn nTotal\n',
        solutionCode:
          '#include "totvs.ch"\n\nUser Function R3FLX01(aValores)\n  Local nX := 0\n  Local nTotal := 0\n  Local cTipo := "VAZIO"\n\n  If Len(aValores) > 0\n    cTipo := "COM_ITENS"\n    For nX := 1 To Len(aValores)\n      If aValores[nX] > 0\n        nTotal += aValores[nX]\n      EndIf\n    Next nX\n  EndIf\nReturn nTotal\n',
        hints: [
          'Troque IIF(...) por If Len(aValores) > 0 ... EndIf (regra CA4000).',
          'Escreva For nX := 1 To Len(aValores) e feche com Next nX.',
          'Dentro do For, adicione If aValores[nX] > 0 / nTotal += aValores[nX] / EndIf.',
        ],
        validationRules: {
          requiredPatterns: [
            {
              id: 'req-for-next',
              label: 'Laço For ... Next percorrendo aValores',
              pattern: 'For\\s+nX\\s*:=\\s*1\\s+To\\s+Len\\s*\\(\\s*aValores\\s*\\)[\\s\\S]*Next',
              flags: 'i',
              hint: 'Use For nX := 1 To Len(aValores) ... Next.',
            },
            {
              id: 'req-if-endif',
              label: 'Bloco condicional If ... EndIf',
              pattern: 'If\\s+[\\s\\S]*EndIf',
              flags: 'i',
              hint: 'Substitua IIF por um bloco If ... EndIf.',
            },
          ],
          forbiddenPatterns: [
            {
              id: 'forb-iif',
              label: 'Remover IIF() inline (CA4000)',
              pattern: '\\bIIF\\s*\\(',
              flags: 'i',
              hint: 'Remova IIF() e use If/Else/EndIf.',
            },
          ],
          requireBalancedBlocks: true,
          enforceSonarRules: true,
        },
      },
    },
  ],
};
