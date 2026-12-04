import type { RankDefinition } from './types.js';

// Rank 2 — Bronze: Dicionário de Dados SX* e Manipulação de Workareas
export const rank2: RankDefinition = {
  id: 2,
  slug: 'rank-2-bronze',
  rankOrder: 2,
  title: 'Rank 2 — Bronze',
  badge: 'Aprendiz',
  subtitle: 'Dicionário de Dados SX*, Metadados Seguros e Workareas',
  description:
    'Domine o coração do Protheus: tabelas SX*, APIs seguras de dicionário e gravação com RecLock.',
  topics: [
    {
      id: 4,
      slug: 'r2-dicionario-sx',
      topicOrder: 1,
      title: 'Dicionário de Dados (SX2, SX3, SIX, SX6 e SX5)',
      language: 'ambos',
      estimatedMinutes: 5,
      summary:
        'Conheça o papel de cada tabela SX que descreve telas, campos, índices, parâmetros e gatilhos do ERP.',
      tags: ['SX2', 'SX3', 'SIX', 'SX6', 'SX5', 'RetSqlName', 'TamSX3'],
      readingCards: [
        {
          id: 'r2-t1-c1',
          title: 'Por que o Protheus é guiado por dicionário',
          body: 'Em vez de ter apenas código fixo, o Protheus consulta o Dicionário de Dados para saber o nome físico das tabelas, o tamanho de cada campo, os índices e as validações de tela.',
          tip: 'Alterações de campo feitas no Configurador (SIGACFG) refletem nessas estruturas SX.',
        },
        {
          id: 'r2-t1-c2',
          title: 'Mapa Rápido das Principais SX*',
          body: 'SX2 guarda as tabelas; SX3 os campos (tipo, tamanho, título); SIX os índices de busca; SX6 os parâmetros (MV_*); SX5 tabelas genéricas; SX7 gatilhos e SX1 perguntas de rotina.',
          codeExample:
            '// Resumo de consulta rápida:\n// SX2 -> Tabelas     | SX3 -> Campos\n// SIX -> Indices     | SX6 -> Parametros (MV_...)\n// SX5 -> Tabelas Gen | SX1 -> Perguntas (Pergunte)',
        },
        {
          id: 'r2-t1-c3',
          title: 'Nome Lógico vs Nome Físico',
          body: 'No código falamos "SA1", mas no banco físico a tabela vira algo como SA1010 (prefixo + grupo de empresa). Por isso nunca fixamos "SA1010" no código.',
          codeExample:
            '// Correto: resolve dinamicamente para a empresa logada\nLocal cTabela := RetSqlName("SA1")',
        },
      ],
      questions: [
        {
          id: 7,
          questionOrder: 1,
          prompt:
            'Qual estrutura do dicionário guarda as definições de campos (tipo, tamanho, título e máscara) das tabelas?',
          options: ['SX2', 'SX3', 'SIX', 'SX6'],
          correctIndex: 1,
          explanation:
            'SX3 armazena os metadados de campos; SX2 guarda tabelas, SIX os índices e SX6 os parâmetros.',
        },
        {
          id: 8,
          questionOrder: 2,
          prompt:
            'Para descobrir a ordem dos índices de busca usados pelo DbSetOrder(), qual dicionário consultamos?',
          options: ['SX1', 'SX5', 'SIX', 'SX9'],
          correctIndex: 2,
          explanation:
            'SIX mantém os índices de cada tabela (ordem 1, 2, 3...) usados em DbSetOrder() e DbSeek().',
        },
        {
          id: 40,
          questionOrder: 3,
          prompt: 'Qual tabela do dicionário armazena os gatilhos (preenchimento automático de campos) e qual armazena as perguntas de tela (Pergunte)?',
          options: ['SX5 e SX9', 'SX7 e SX1', 'SX2 e SX3', 'SXB e SXG'],
          correctIndex: 1,
          explanation: 'SX7 concentra os gatilhos de campos e SX1 concentra os grupos de perguntas exibidos por Pergunte().',
        },
      ],
      exercise: {
        id: 4,
        title: 'Consultando Metadados com RetSqlName e FWSX3Util',
        language: 'advpl',
        fileExtension: '.prw',
        instructions: [
          'Inclua #include "totvs.ch" em minúsculo.',
          'Obtenha o nome físico da tabela "SA1" usando RetSqlName("SA1") em Local cFisica.',
          'Consulte o tamanho do campo "A1_NOME" usando TamSX3("A1_NOME")[1] ou FWSX3Util():GetFieldStruct("A1_NOME").',
        ],
        starterCode:
          '#include "totvs.ch"\n\nUser Function R2DIC01()\n  Local cFisica := ""\n  Local nTamNome := 0\nReturn .T.\n',
        solutionCode:
          '#include "totvs.ch"\n\nUser Function R2DIC01()\n  Local cFisica := RetSqlName("SA1")\n  Local nTamNome := TamSX3("A1_NOME")[1]\nReturn !Empty(cFisica) .And. nTamNome > 0\n',
        hints: [
          'Atribua RetSqlName("SA1") para cFisica.',
          'Use TamSX3("A1_NOME")[1] (ou FWSX3Util():GetFieldStruct("A1_NOME")[3]) para nTamNome.',
          'Retorne um lógico válido ao final (ex: Return .T. ou !Empty(cFisica)).',
        ],
        validationRules: {
          requiredPatterns: [
            {
              id: 'req-retsqlname',
              label: 'Uso de RetSqlName("SA1")',
              pattern: 'RetSqlName\\s*\\(\\s*"SA1"\\s*\\)',
              flags: 'i',
              hint: 'Use RetSqlName("SA1") em vez de fixar "SA1010".',
            },
            {
              id: 'req-sx3-api',
              label: 'Uso de TamSX3 ou FWSX3Util para campo A1_NOME',
              pattern: '(TamSX3|FWSX3Util)',
              flags: 'i',
              hint: 'Consulte o campo A1_NOME via TamSX3("A1_NOME") ou FWSX3Util().',
            },
          ],
          forbiddenPatterns: [
            {
              id: 'forb-sx3-direct',
              label: 'Proibido DbSelectArea direto em SX3',
              pattern: 'DbSelectArea\\s*\\(\\s*"SX',
              flags: 'i',
              hint: 'Nunca acesse tabelas SX* com DbSelectArea (SonarQube G4).',
            },
          ],
          requireBalancedBlocks: true,
          enforceSonarRules: true,
        },
      },
    },
    {
      id: 5,
      slug: 'r2-metadados-seguros',
      topicOrder: 2,
      title: 'Acesso Seguro a Metadados (Regras SonarQube G4)',
      language: 'ambos',
      estimatedMinutes: 5,
      summary:
        'Por que DbSelectArea("SX3") quebra em releases atuais/Cloud e quais APIs oficiais usar no lugar.',
      tags: ['FWSX3Util', 'SuperGetMV', 'FWX3Titulo', 'SonarQube G4', 'CA2004'],
      readingCards: [
        {
          id: 'r2-t2-c1',
          title: 'Por que DbSelectArea("SX*") é proibido',
          body: 'Nas versões atuais (Protheus 12 / SmartERP / Cloud), o dicionário pode viver em banco e cache gerenciado pelo framework. Ler SX2, SX3, SX6 ou SM0 direto com DbSelectArea gera erro crítico (CA2000–CA2013).',
          tip: 'Trate qualquer acesso direto a SX* ou SM0 como bloqueador em revisão de código.',
        },
        {
          id: 'r2-t2-c2',
          title: 'Tabela de Substituição Oficial',
          body: 'Use sempre as funções e classes do framework: RetSqlName() para SX2, FWSX3Util() ou TamSX3() para SX3, SuperGetMV() para SX6, FWGetSX5() para SX5 e Pergunte() para SX1.',
          codeExample:
            '// Substituicoes obrigatorias:\n// SX2 -> RetSqlName("SA1") / FWX2Nome("SA1")\n// SX3 -> FWSX3Util():GetFieldStruct("A1_COD")\n// SX6 -> SuperGetMV("MV_ESTADO", .F., "SP")',
        },
        {
          id: 'r2-t2-c3',
          title: 'SuperGetMV vs GetMV',
          body: 'SuperGetMV() faz cache do parâmetro em memória na primeira leitura, evitando consultas repetidas ao banco. Mesmo assim, nunca chame nenhum dos dois dentro de loops (CA1003).',
        },
      ],
      questions: [
        {
          id: 9,
          questionOrder: 1,
          prompt:
            'Qual função oficial do framework deve substituir a leitura direta da tabela SX6 para buscar um parâmetro MV_* com cache?',
          options: [
            'DbSelectArea("SX6")',
            'SuperGetMV()',
            'RetSqlName("SX6")',
            'PutSX1()',
          ],
          correctIndex: 1,
          explanation:
            'SuperGetMV() lê parâmetros da SX6 com cache em memória, evitando acesso direto proibido (CA2010).',
        },
        {
          id: 10,
          questionOrder: 2,
          prompt:
            'Em revisão SonarQube (grupo G4), qual a severidade de usar DbSelectArea("SX3") no código?',
          options: [
            'Apenas informativo sem impacto',
            'CRITICAL — acesso direto a metadados é proibido',
            'Permitido apenas em arquivos .tlpp',
            'Permitido se usar RecLock antes',
          ],
          correctIndex: 1,
          explanation:
            'CA2004 classifica acesso direto à SX3 como CRITICAL; utilize FWSX3Util() ou FWFormStruct().',
        },
        {
          id: 41,
          questionOrder: 3,
          prompt: 'Qual função deve ser usada para obter o título oficial de um campo do dicionário sem abrir a SX3 diretamente?',
          options: ['FWX3Titulo("A1_NOME")', 'DbSeek("SX3")', 'ConOut("A1_NOME")', 'CriaTrab()'],
          correctIndex: 0,
          explanation: 'FWX3Titulo() (assim como FWSX3Util) consulta o dicionário pelas APIs suportadas em Cloud/SmartERP.',
        },
      ],
      exercise: {
        id: 5,
        title: 'Refatorando Acesso Direto a Metadados',
        language: 'advpl',
        fileExtension: '.prw',
        instructions: [
          'Remova o acesso direto proibido à tabela "SX6" com DbSelectArea.',
          'Leia o parâmetro "MV_ESTADO" usando SuperGetMV("MV_ESTADO", .F., "SP") fora de qualquer loop.',
          'Obtenha o título do campo "A1_CGC" usando FWX3Titulo("A1_CGC") ou FWSX3Util().',
        ],
        starterCode:
          '#include "totvs.ch"\n\nUser Function R2MET01()\n  Local cUf := "SP"\n  Local cTitulo := ""\n  DbSelectArea("SX6")\nReturn cUf + cTitulo\n',
        solutionCode:
          '#include "totvs.ch"\n\nUser Function R2MET01()\n  Local cUf := SuperGetMV("MV_ESTADO", .F., "SP")\n  Local cTitulo := FWX3Titulo("A1_CGC")\nReturn cUf + " - " + cTitulo\n',
        hints: [
          'Apague completamente a linha DbSelectArea("SX6").',
          'Troque Local cUf := "SP" por Local cUf := SuperGetMV("MV_ESTADO", .F., "SP").',
          'Use FWX3Titulo("A1_CGC") ou FWSX3Util():GetDescription("A1_CGC") para cTitulo.',
        ],
        validationRules: {
          requiredPatterns: [
            {
              id: 'req-supergetmv',
              label: 'Leitura do parâmetro com SuperGetMV',
              pattern: 'SuperGetMV\\s*\\(\\s*"MV_ESTADO"',
              flags: 'i',
              hint: 'Use SuperGetMV("MV_ESTADO", .F., "SP").',
            },
            {
              id: 'req-titulo',
              label: 'Leitura do campo com FWX3Titulo ou FWSX3Util',
              pattern: '(FWX3Titulo|FWSX3Util)',
              flags: 'i',
              hint: 'Use FWX3Titulo("A1_CGC") ou FWSX3Util().',
            },
          ],
          forbiddenPatterns: [
            {
              id: 'forb-sx6',
              label: 'Proibido DbSelectArea("SX6")',
              pattern: 'DbSelectArea\\s*\\(\\s*"SX6"',
              flags: 'i',
              hint: 'Remova o DbSelectArea("SX6").',
            },
          ],
          requireBalancedBlocks: true,
          enforceSonarRules: true,
        },
      },
    },
    {
      id: 6,
      slug: 'r2-workareas-reclock',
      topicOrder: 3,
      title: 'Workareas: DbSelectArea, DbSeek e RecLock Seguro',
      language: 'advpl',
      estimatedMinutes: 6,
      summary:
        'Como posicionar registros por índice e gravar alterações sem quebrar o ponteiro da rotina chamadora.',
      tags: ['DbSelectArea', 'DbSetOrder', 'DbSeek', 'RecLock', 'MsUnlock', 'FWGetArea', 'FWRestArea'],
      readingCards: [
        {
          id: 'r2-t3-c1',
          title: 'Preservando a Área Atual',
          body: 'Se você alterar a tabela ativa ou o registro posicionado dentro de uma função auxiliar ou Ponto de Entrada, pode bagunçar a tela padrão. Sempre salve a área no início e restaure no final com FWGetArea() / FWRestArea().',
          codeExample:
            'Local aArea := FWGetArea()\nLocal aAreaSA1 := SA1->(FWGetArea())\n// ... seu codigo ...\nFWRestArea(aAreaSA1)\nFWRestArea(aArea)',
        },
        {
          id: 'r2-t3-c2',
          title: 'Posicionando com DbSeek',
          body: 'Para buscar um registro único pelo índice, selecione a tabela, defina a ordem do SIX com DbSetOrder(nOrdem) e chame DbSeek(xFilial("SA1") + cChave).',
          tip: 'Sempre inclua xFilial("ALIAS") no início da chave de busca para respeitar filiais.',
        },
        {
          id: 'r2-t3-c3',
          title: 'Travando e Destravando com RecLock',
          body: 'RecLock("SA1", .F.) trava o registro posicionado para alteração (.T. cria novo registro). Logo após alterar os campos, libere o lock imediatamente com MsUnlock().',
          codeExample:
            'If SA1->(DbSeek(xFilial("SA1") + cCod + cLoja))\n  If RecLock("SA1", .F.)\n    SA1->A1_RISCO := "B"\n    SA1->(MsUnlock())\n  EndIf\nEndIf',
        },
      ],
      questions: [
        {
          id: 11,
          questionOrder: 1,
          prompt:
            'Qual é a diferença entre passar .T. e .F. como segundo parâmetro de RecLock("SA1", lInclui)?',
          options: [
            '.T. apaga o registro; .F. bloqueia para leitura',
            '.T. insere um novo registro; .F. altera o registro já posicionado',
            '.T. ignora validação de filial; .F. exige xFilial()',
            'Não há diferença, ambos alteram o registro atual',
          ],
          correctIndex: 1,
          explanation:
            'RecLock(cAlias, .T.) cria uma nova linha (inclusão), enquanto .F. trava o registro atualmente posicionado para alteração.',
        },
        {
          id: 12,
          questionOrder: 2,
          prompt:
            'Por que devemos chamar FWGetArea() antes de manipular uma workarea em customizações?',
          options: [
            'Para criptografar os campos gravados no banco',
            'Para não perder o alias e o registro posicionado da rotina que chamou nosso código',
            'Porque o compilador exige em todas as funções',
            'Para liberar memória RAM do SmartClient',
          ],
          correctIndex: 1,
          explanation:
            'Mudar de tabela/registro sem restaurar a área com FWRestArea() causa efeitos colaterais graves nas rotinas padrão.',
        },
        {
          id: 42,
          questionOrder: 3,
          prompt: 'O que acontece se você chamar RecLock("SA1", .F.) e esquecer de chamar MsUnlock() após gravar o campo?',
          options: [
            'O campo não é salvo no banco',
            'O registro permanece travado impedindo que outros usuários o alterem até o fim da sessão',
            'O AppServer reinicia automaticamente',
            'O DBAccess apaga o registro',
          ],
          correctIndex: 1,
          explanation: 'Sem MsUnlock(), o lock lógico/físico fica preso na sessão e bloqueia outros usuários na mesma linha.',
        },
      ],
      exercise: {
        id: 6,
        title: 'Atualização Segura de Cliente via Workarea',
        language: 'advpl',
        fileExtension: '.prw',
        instructions: [
          'Salve a área da tabela SA1 com FWGetArea() (ou GetArea()) e restaure com FWRestArea() ao final.',
          'Posicione na SA1 usando DbSetOrder(1) e DbSeek(xFilial("SA1") + cCodigo + cLoja).',
          'Use RecLock("SA1", .F.) e feche com MsUnlock() dentro de um bloco If/EndIf.',
        ],
        starterCode:
          '#include "totvs.ch"\n\nUser Function R2WRK01(cCodigo, cLoja)\n  Local aAreaSA1 := SA1->(FWGetArea())\n  DbSelectArea("SA1")\n  SA1->(DbSetOrder(1))\n  // Complete o DbSeek e RecLock com MsUnlock\n  FWRestArea(aAreaSA1)\nReturn .T.\n',
        solutionCode:
          '#include "totvs.ch"\n\nUser Function R2WRK01(cCodigo, cLoja)\n  Local aAreaSA1 := SA1->(FWGetArea())\n  Local lOk := .F.\n\n  DbSelectArea("SA1")\n  SA1->(DbSetOrder(1))\n  If SA1->(DbSeek(xFilial("SA1") + cCodigo + cLoja))\n    If RecLock("SA1", .F.)\n      SA1->A1_MSBLQL := "2"\n      SA1->(MsUnlock())\n      lOk := .T.\n    EndIf\n  EndIf\n\n  FWRestArea(aAreaSA1)\nReturn lOk\n',
        hints: [
          'Use If SA1->(DbSeek(xFilial("SA1") + cCodigo + cLoja)) antes de tentar gravar.',
          'Dentro do If, faça If RecLock("SA1", .F.) ... MsUnlock() ... EndIf.',
          'Certifique-se de que todos os If tenham seu respectivo EndIf e FWRestArea(aAreaSA1) rode ao final.',
        ],
        validationRules: {
          requiredPatterns: [
            {
              id: 'req-area',
              label: 'Preservação de área com FWGetArea/FWRestArea',
              pattern: 'FWGetArea\\s*\\([\\s\\S]*FWRestArea\\s*\\(',
              flags: 'i',
              hint: 'Salve com FWGetArea() e restaure com FWRestArea().',
            },
            {
              id: 'req-dbseek',
              label: 'Posicionamento com DbSeek e xFilial',
              pattern: 'DbSeek\\s*\\(\\s*xFilial\\s*\\(\\s*"SA1"',
              flags: 'i',
              hint: 'Use DbSeek(xFilial("SA1") + ...) para buscar na filial correta.',
            },
            {
              id: 'req-reclock',
              label: 'Alteração segura com RecLock e MsUnlock',
              pattern: 'RecLock\\s*\\([\\s\\S]*MsUnlock\\s*\\(',
              flags: 'i',
              hint: 'Trave com RecLock("SA1", .F.) e libere com MsUnlock().',
            },
          ],
          requireBalancedBlocks: true,
          enforceSonarRules: true,
        },
      },
    },
  ],
};
