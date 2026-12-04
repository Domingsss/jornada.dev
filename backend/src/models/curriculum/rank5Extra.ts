import type { TopicDefinition } from './types.js';

// Aulas adicionais do Rank 5 — Platina: MVC Modelo 3, Refatoração/Clean Code e Testes TIR/ProBat
export const rank5ExtraTopics: TopicDefinition[] = [
  {
    id: 31,
    slug: 'r5-mvc-mestre-detalhe',
    topicOrder: 4,
    title: 'MVC Modelo 3: Mestre-Detalhe (AddGrid, SetRelation e View)',
    language: 'advpl',
    estimatedMinutes: 6,
    summary:
      'Construa telas pai-filho (como Pedido + Itens) no padrão MVC TOTVS ligando Grid e Formulário.',
    tags: ['MVC Modelo 3', 'AddGrid', 'SetRelation', 'CreateHorizontalBox', 'FWFormView'],
    readingCards: [
      {
        id: 'r5-t4-c1',
        title: 'Modelo 1 vs Modelo 3 no Protheus',
        body: 'Modelo 1 edita uma única tabela (AddFields). Modelo 3 combina um cabeçalho (AddFields) com uma grade de itens filha (AddGrid) ligados por chave estrangeira via SetRelation().',
      },
      {
        id: 'r5-t4-c2',
        title: 'Ligando Cabeçalho e Grid com SetRelation()',
        body: 'No ModelDef(), adicione o grid com oModel:AddGrid("ZZ2DETAIL", "ZZ1MASTER", oStruItem) e amarre as colunas pai/filho com oModel:SetRelation("ZZ2DETAIL", {{"ZZ2_FILIAL", "xFilial(\'ZZ2\')"}, {"ZZ2_COD", "ZZ1_COD"}}, ZZ2->(IndexKey(1))).',
        codeExample:
          'oModel:AddFields("ZZ1MASTER", Nil, oStruCab)\noModel:AddGrid("ZZ2DETAIL", "ZZ1MASTER", oStruItem)\noModel:SetRelation("ZZ2DETAIL", {{"ZZ2_FILIAL", "xFilial(\'ZZ2\')"}, {"ZZ2_COD", "ZZ1_COD"}}, ZZ2->(IndexKey(1)))',
      },
      {
        id: 'r5-t4-c3',
        title: 'Dividindo a Tela na ViewDef()',
        body: 'Na ViewDef(), divida a área verticalmente usando oView:CreateHorizontalBox("SUPERIOR", 40) e oView:CreateHorizontalBox("INFERIOR", 60), vinculando cada componente ao seu respectivo OwnerView.',
      },
    ],
    questions: [
      {
        id: 91,
        questionOrder: 1,
        prompt: 'Qual método do MPFormModel adiciona o submodelo de grid (itens filhos) em uma tela MVC Modelo 3?',
        options: ['AddFields()', 'AddGrid()', 'SetRelation()', 'CreateHorizontalBox()'],
        correctIndex: 1,
        explanation: 'AddFields() cria o formulário de cabeçalho e AddGrid() cria o submodelo de linhas/itens.',
      },
      {
        id: 92,
        questionOrder: 2,
        prompt: 'Para garantir que o grid de itens filtre automaticamente apenas os registros pertencentes ao cabeçalho atual, qual método configuramos?',
        options: ['SetPrimaryKey()', 'SetRelation()', 'SetOwnerView()', 'AddFolder()'],
        correctIndex: 1,
        explanation: 'SetRelation() define o mapeamento de campos chave entre o modelo pai e o modelo filho.',
      },
      {
        id: 93,
        questionOrder: 3,
        prompt: 'Na ViewDef(), quais métodos dividem a tela em painéis proporcionais (ex.: 40% topo / 60% rodapé)?',
        options: [
          'AddTable() e AddWorkSheet()',
          'CreateHorizontalBox() e SetOwnerView()',
          'DbSetOrder() e DbSeek()',
          'SetFields() e Create()',
        ],
        correctIndex: 1,
        explanation: 'CreateHorizontalBox() cria os contêineres percentuais na View e SetOwnerView() posiciona cada painel dentro deles.',
      },
    ],
    exercise: {
      id: 31,
      title: 'Ligando Cabeçalho e Grid no ModelDef (Modelo 3)',
      language: 'advpl',
      fileExtension: '.prw',
      instructions: [
        'Carregue oStruCab := FWFormStruct(1, "ZZ1") e oStruItem := FWFormStruct(1, "ZZ2").',
        'Adicione o cabeçalho com AddFields("ZZ1MASTER", Nil, oStruCab) e os itens com AddGrid("ZZ2DETAIL", "ZZ1MASTER", oStruItem).',
        'Configure o relacionamento usando oModel:SetRelation("ZZ2DETAIL", ..., ZZ2->(IndexKey(1))) e SetPrimaryKey({}).',
      ],
      starterCode:
        '#include "totvs.ch"\n#include "fwmvcdef.ch"\n\nStatic Function ModelDef()\n  Local oStruCab := FWFormStruct(1, "ZZ1")\n  Local oStruItem := FWFormStruct(1, "ZZ2")\n  Local oModel := MPFormModel():New("R5MOD3M")\n  // Adicione AddFields, AddGrid, SetRelation e SetPrimaryKey\nReturn oModel\n',
      solutionCode:
        '#include "totvs.ch"\n#include "fwmvcdef.ch"\n\nStatic Function ModelDef()\n  Local oStruCab := FWFormStruct(1, "ZZ1")\n  Local oStruItem := FWFormStruct(1, "ZZ2")\n  Local oModel := MPFormModel():New("R5MOD3M")\n\n  oModel:AddFields("ZZ1MASTER", Nil, oStruCab)\n  oModel:AddGrid("ZZ2DETAIL", "ZZ1MASTER", oStruItem)\n  oModel:SetRelation("ZZ2DETAIL", {{"ZZ2_FILIAL", "xFilial(\'ZZ2\')"}, {"ZZ2_COD", "ZZ1_COD"}}, ZZ2->(IndexKey(1)))\n  oModel:SetPrimaryKey({})\nReturn oModel\n',
      hints: [
        'Chame oModel:AddFields("ZZ1MASTER", Nil, oStruCab).',
        'Logo abaixo adicione oModel:AddGrid("ZZ2DETAIL", "ZZ1MASTER", oStruItem).',
        'Relacione com oModel:SetRelation("ZZ2DETAIL", {{"ZZ2_FILIAL", "xFilial(\'ZZ2\')"}, {"ZZ2_COD", "ZZ1_COD"}}, ZZ2->(IndexKey(1))) e oModel:SetPrimaryKey({}).',
      ],
      validationRules: {
        requiredPatterns: [
          {
            id: 'req-addfields',
            label: 'Cabeçalho com AddFields("ZZ1MASTER", ...)',
            pattern: 'AddFields\\s*\\(\\s*"ZZ1MASTER"',
            flags: 'i',
            hint: 'Adicione o cabeçalho com AddFields("ZZ1MASTER", Nil, oStruCab).',
          },
          {
            id: 'req-addgrid',
            label: 'Grid filho com AddGrid("ZZ2DETAIL", "ZZ1MASTER", ...)',
            pattern: 'AddGrid\\s*\\(\\s*"ZZ2DETAIL"\\s*,\\s*"ZZ1MASTER"',
            flags: 'i',
            hint: 'Adicione o grid ligado ao mestre com AddGrid("ZZ2DETAIL", "ZZ1MASTER", oStruItem).',
          },
          {
            id: 'req-setrelation',
            label: 'Relacionamento pai-filho com SetRelation()',
            pattern: 'SetRelation\\s*\\(\\s*"ZZ2DETAIL"',
            flags: 'i',
            hint: 'Defina o relacionamento usando oModel:SetRelation("ZZ2DETAIL", ...).',
          },
        ],
        requireBalancedBlocks: true,
        enforceSonarRules: true,
      },
    },
  },
  {
    id: 32,
    slug: 'r5-refatoracao-code-smells',
    topicOrder: 5,
    title: 'Refatoração Cirúrgica: Guard Clauses e Redução de Complexidade',
    language: 'ambos',
    estimatedMinutes: 6,
    summary:
      'Elimine code smells em AdvPL/TLPP (aninhamento profundo, números mágicos e funções gigantes) usando Early Return.',
    tags: ['Refactor', 'Early Return', 'Guard Clause', 'Code Smells', 'Clean Code'],
    readingCards: [
      {
        id: 'r5-t5-c1',
        title: 'Achatando Código com Guard Clauses (Early Return)',
        body: 'Vários Ifs aninhados (efeito "hadouken") cansam a leitura e escondem bugs. Inverta a condição para retornar cedo nos casos inválidos e deixe o fluxo feliz plano.',
        codeExample:
          'If Empty(cCliente)\n  Return .F.\nEndIf\nIf nValor <= 0\n  Return .F.\nEndIf\n// Fluxo principal limpo sem aninhamento',
      },
      {
        id: 'r5-t5-c2',
        title: 'Números Mágicos → Constantes (#define)',
        body: 'Valores soltos como "If nStatus == 3" não explicam a regra de negócio. Declare #define STATUS_LIBERADO 3 no topo do fonte para tornar o código autoexplicativo.',
      },
      {
        id: 'r5-t5-c3',
        title: 'Funções Pequenas e Coesas (< 50 linhas)',
        body: 'Quando uma função acumula validação, busca SQL e formatação, extraia cada responsabilidade para uma Static Function com nome claro — preservando exatamente o mesmo comportamento externo.',
      },
    ],
    questions: [
      {
        id: 94,
        questionOrder: 1,
        prompt: 'Qual técnica de refatoração elimina múltiplos níveis de If/Else aninhados validando erros logo no início da função?',
        options: ['God Function', 'Guard Clauses (Early Return)', 'Primitive Obsession', 'Hardcoding'],
        correctIndex: 1,
        explanation: 'Guard Clauses tratam pré-condições inválidas retornando cedo, mantendo o caminho principal com baixa complexidade cognitiva.',
      },
      {
        id: 95,
        questionOrder: 2,
        prompt: 'Qual é a regra de ouro de qualquer refatoração antes e depois de editar o código?',
        options: [
          'Mudar as regras de negócio junto para ganhar tempo',
          'Preservar o comportamento externo exatamente igual e validar com testes',
          'Substituir todas as variáveis Local por Private',
          'Remover comentários ProtheusDOC',
        ],
        correctIndex: 1,
        explanation: 'Refatorar melhora a estrutura interna sem alterar o comportamento observado pelas rotinas chamadoras.',
      },
      {
        id: 96,
        questionOrder: 3,
        prompt: 'Como eliminamos o code smell "Magic Numbers" (ex.: If nOpc == 4) em um fonte AdvPL/TLPP?',
        options: [
          'Transformando em texto "4"',
          'Definindo constantes nomeadas com #define no início do arquivo',
          'Usando IIF()',
          'Movendo para dentro de um loop While',
        ],
        correctIndex: 1,
        explanation: '#define OPC_ALTERACAO 4 deixa explícita a intenção semântica do número no código.',
      },
    ],
    exercise: {
      id: 32,
      title: 'Refatorando Aninhamento Profundo com Early Return e Constante',
      language: 'advpl',
      fileExtension: '.prw',
      instructions: [
        'Crie uma constante #define LIMITE_MINIMO 100 no topo (após #include "totvs.ch").',
        'Substitua os Ifs aninhados por Guard Clauses com Return .F. logo no início.',
        'Extraia o cálculo ou validação final para uma Static Function auxiliar.',
      ],
      starterCode:
        '#include "totvs.ch"\n\nUser Function R5REF01(cCod, nValor, lAtivo)\n  Local lRet := .F.\n  If !Empty(cCod)\n    If lAtivo\n      If nValor >= 100\n        lRet := .T.\n      EndIf\n    EndIf\n  EndIf\nReturn lRet\n',
      solutionCode:
        '#include "totvs.ch"\n#define LIMITE_MINIMO 100\n\nUser Function R5REF01(cCod, nValor, lAtivo)\n  If Empty(cCod) .Or. !lAtivo\n    Return .F.\n  EndIf\nReturn ValidaPiso(nValor)\n\nStatic Function ValidaPiso(nValor)\n  If nValor < LIMITE_MINIMO\n    Return .F.\n  EndIf\nReturn .T.\n',
      hints: [
        'Adicione #define LIMITE_MINIMO 100 logo abaixo do #include "totvs.ch".',
        'Use If Empty(cCod) .Or. !lAtivo / Return .F. / EndIf no começo (Early Return).',
        'Crie uma Static Function ValidaPiso(nValor) usando LIMITE_MINIMO.',
      ],
      validationRules: {
        requiredPatterns: [
          {
            id: 'req-define',
            label: 'Constante nomeada #define LIMITE_MINIMO',
            pattern: '^\\s*#define\\s+LIMITE_MINIMO\\s+100',
            flags: 'im',
            hint: 'Declare #define LIMITE_MINIMO 100 para remover o número mágico.',
          },
          {
            id: 'req-early-return',
            label: 'Guard Clause com Return .F.',
            pattern: 'Return\\s+\\.F\\.',
            flags: 'i',
            hint: 'Aplique Early Return retornando .F. nas guardas iniciais.',
          },
          {
            id: 'req-static-helper',
            label: 'Extração para Static Function auxiliar',
            pattern: 'Static\\s+Function\\s+[A-Za-z0-9_]+\\s*\\(',
            flags: 'i',
            hint: 'Extraia parte da lógica para uma Static Function coesa.',
          },
        ],
        requireBalancedBlocks: true,
        enforceSonarRules: true,
      },
    },
  },
  {
    id: 33,
    slug: 'r5-testes-tir-e2e',
    topicOrder: 6,
    title: 'Testes Automatizados Protheus: TIR (Webapp/Poui) e ProBat',
    language: 'ambos',
    estimatedMinutes: 6,
    summary:
      'Conheça como a TOTVS automatiza testes de tela (TIR em Python) e testes unitários em TLPP (ProBat).',
    tags: ['TIR', 'Webapp', 'Poui', 'TESTCASE', 'TESTSUITE', 'ProBat', '@TestFixture'],
    readingCards: [
      {
        id: 'r5-t6-c1',
        title: 'Arquitetura Obrigatória de 3 Arquivos no TIR',
        body: 'Um teste E2E com TIR (TOTVS Interface Robot) sempre exige três arquivos na pasta: {ROTINA}TESTCASE.py (classe unittest), {ROTINA}TESTSUITE.py (runner) e config.json (URL, navegador, ambiente e usuário).',
      },
      {
        id: 'r5-t6-c2',
        title: 'Webapp vs Poui no TIR',
        body: 'Para telas MVC ou Browse clássico use from tir import Webapp. Para novas telas SmartX / PO-UI use from tir import Poui (combinando com Webapp para login/seleção de filial quando necessário).',
      },
      {
        id: 'r5-t6-c3',
        title: 'Testes Unitários em TLPP com ProBat (@TestFixture)',
        body: 'Para testar regras de negócio puras sem abrir tela, o TLPP traz o framework ProBat com anotações @TestFixture e @Test dentro de arquivos .tlpp, separando a regra da interface.',
        codeExample:
          '@TestFixture(suite="faturamento")\nUser Function testarCalculoFrete() as Logical\n  Local nValor := U_CalcFrete(10)\nReturn tlpp.probat.assertEquals(nValor, 50)',
      },
    ],
    questions: [
      {
        id: 97,
        questionOrder: 1,
        prompt: 'Quais são os 3 arquivos obrigatórios em todo projeto de teste E2E com TIR (TOTVS Interface Robot)?',
        options: [
          'appserver.ini, custom.rpo e sx2.dtc',
          'TESTCASE.py, TESTSUITE.py e config.json',
          'ModelDef.prw, ViewDef.prw e MenuDef.prw',
          'package.json, vite.config.ts e tsconfig.json',
        ],
        correctIndex: 1,
        explanation: 'Sem o trio {ROTINA}TESTCASE.py, {ROTINA}TESTSUITE.py e config.json o TIR não consegue conectar e rodar a suíte.',
      },
      {
        id: 98,
        questionOrder: 2,
        prompt: 'Qual classe do TIR deve ser usada para automatizar telas MVC clássicas no SmartClient Webapp?',
        options: ['tir.Poui', 'tir.Webapp', 'tir.MvcForm', 'tir.RestClient'],
        correctIndex: 1,
        explanation: 'tir.Webapp automatiza telas MVC/Browse; tir.Poui é voltado para interfaces nativas SmartX / PO-UI.',
      },
      {
        id: 99,
        questionOrder: 3,
        prompt: 'Quando queremos testar apenas regras de cálculo/negócio em TLPP sem interface gráfica, qual ferramenta usamos?',
        options: ['TIR Poui', 'ProBat (@TestFixture / @Test)', 'FwMsExcelXlsx', 'MostraErro()'],
        correctIndex: 1,
        explanation: 'ProBat é o framework nativo de testes unitários para TLPP baseado em anotações @TestFixture.',
      },
    ],
    exercise: {
      id: 33,
      title: 'Escrevendo Função Determinística Testável com ProBat/Try-Catch',
      language: 'tlpp',
      fileExtension: '.tlpp',
      instructions: [
        'Inclua #include "tlpp-core.th" e declare Namespace empresa.testes.',
        'Crie User Function calcularMargemLiquida(nReceita as Numeric, nCusto as Numeric) as Numeric com Guard Clause para nReceita <= 0 retornando 0.',
        'Use Try ... Catch ... EndTry para retornar valor previsível sem depender de UI.',
      ],
      starterCode:
        '#include "tlpp-core.th"\n\nNamespace empresa.testes\n\nUser Function calcularMargemLiquida(nReceita as Numeric, nCusto as Numeric) as Numeric\n  Local nMargem := 0 as Numeric\n  // Calcule ((nReceita - nCusto) / nReceita) * 100 com guarda e Try-Catch\nReturn nMargem\n',
      solutionCode:
        '#include "tlpp-core.th"\n\nNamespace empresa.testes\n\nUser Function calcularMargemLiquida(nReceita as Numeric, nCusto as Numeric) as Numeric\n  Local nMargem := 0 as Numeric\n  Local oErro as Object\n\n  If nReceita <= 0\n    Return 0\n  EndIf\n\n  Try\n    nMargem := Round(((nReceita - nCusto) / nReceita) * 100, 2)\n  Catch oErro\n    FWLogMsg("ERROR", , "calcularMargemLiquida", , , , oErro:Description)\n    nMargem := 0\n  EndTry\nReturn nMargem\n',
      hints: [
        'Adicione If nReceita <= 0 / Return 0 / EndIf antes da divisão.',
        'Envolva o cálculo com Round(..., 2) dentro de Try ... Catch oErro ... EndTry.',
        'Registre falhas inesperadas com FWLogMsg() sem chamar FWAlertInfo() (função pura testável!).',
      ],
      validationRules: {
        requiredPatterns: [
          {
            id: 'req-tlpp-ns',
            label: 'Include tlpp-core.th e Namespace',
            pattern: '#include\\s+"tlpp-core\\.th"[\\s\\S]*Namespace\\s+empresa\\.testes',
            flags: 'i',
            hint: 'Mantenha #include "tlpp-core.th" e Namespace empresa.testes.',
          },
          {
            id: 'req-guard-zero',
            label: 'Proteção contra divisão por zero (nReceita <= 0)',
            pattern: 'If\\s+nReceita\\s*<=\\s*0[\\s\\S]*Return\\s+0',
            flags: 'i',
            hint: 'Proteja a divisão verificando If nReceita <= 0 / Return 0.',
          },
          {
            id: 'req-try-catch',
            label: 'Tratamento estruturado com Try ... Catch ... EndTry',
            pattern: '\\bTry\\b[\\s\\S]*\\bCatch\\b[\\s\\S]*\\bEndTry\\b',
            flags: 'i',
            hint: 'Envolva o cálculo em Try ... Catch ... EndTry.',
          },
        ],
        requireBalancedBlocks: true,
        enforceSonarRules: true,
      },
    },
  },
];
