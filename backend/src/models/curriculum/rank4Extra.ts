import type { TopicDefinition } from './types.js';

// Aulas adicionais do Rank 4 — Ouro: SQL Tuning Multi-banco, MsExecAuto e Transações
export const rank4ExtraTopics: TopicDefinition[] = [
  {
    id: 28,
    slug: 'r4-sql-otimizacao-multibanco',
    topicOrder: 4,
    title: 'Otimização SQL Protheus & Multi-banco (ExecScalar, SetIn, SIX)',
    language: 'ambos',
    estimatedMinutes: 6,
    summary:
      'Escreva queries rápidas alinhadas aos índices SIX, sem SELECT * e compatíveis com MSSQL, PostgreSQL e Oracle.',
    tags: ['SQL Tuning', 'ExecScalar', 'SetIn', 'SIX', 'TCGetDB', 'SELECT *'],
    readingCards: [
      {
        id: 'r4-t4-c1',
        title: 'Regra de Ouro em Grandes Tabelas (SD1, SD2, SE1, CT2)',
        body: 'Nunca use SELECT *: liste apenas as colunas necessárias. Filtre primeiro pela filial + colunas indexadas na tabela SIX e jamais aplique funções na coluna do WHERE (como SUBSTR(A1_COD, 1, 3)) para não invalidar o índice.',
        codeExample:
          'SELECT COUNT(*) AS QTD\nFROM SA1010 SA1\nWHERE SA1.A1_FILIAL = ?\n  AND SA1.A1_EST = ?\n  AND SA1.D_E_L_E_T_ = \' \'',
      },
      {
        id: 'r4-t4-c2',
        title: 'Contagem e Listas com ExecScalar() e SetIn()',
        body: 'Para retornar um único valor (como COUNT(*)), use oExec:ExecScalar("QTD") em vez de abrir e fechar um alias. Para filtrar vários códigos sem fazer query dentro de loop, use oExec:SetIn(nPos, aLista).',
        codeExample:
          'oExec := FWExecStatement():New(cQuery)\noExec:SetString(1, FWxFilial("SA1"))\noExec:SetIn(2, {"SP", "RJ", "MG"})\ncAlias := oExec:OpenAlias()',
      },
      {
        id: 'r4-t4-c3',
        title: 'Multi-banco: Nada de %nolock% nem TOP/LIMIT solto',
        body: 'Hints proprietários como %nolock% falham em PostgreSQL/Oracle. Quando precisar adaptar algo ao SGBD em uso, consulte TCGetDB() ("MSSQL", "POSTGRES", "ORACLE") e sempre passe o SQL por ChangeQuery().',
      },
    ],
    questions: [
      {
        id: 82,
        questionOrder: 1,
        prompt: 'Qual método de FWExecStatement permite passar um array de valores para uma cláusula IN (?) em lote evitando queries dentro de loops?',
        options: ['SetString()', 'SetIn()', 'ExecScalar()', 'OpenAlias()'],
        correctIndex: 1,
        explanation: 'oExec:SetIn(nParam, aValores) expande parâmetros seguros para cláusulas IN (...) em uma única consulta.',
      },
      {
        id: 83,
        questionOrder: 2,
        prompt: 'Por que devemos evitar aplicar funções como UPPER(A1_NOME) ou SUBSTR(A1_COD,1,3) no lado esquerdo do WHERE?',
        options: [
          'Porque quebra o encoding CP1252',
          'Porque impede o banco de usar o índice B-Tree definido na SIX, causando Full Table Scan',
          'Porque ChangeQuery() remove o WHERE',
          'Porque só funciona em Oracle',
        ],
        correctIndex: 1,
        explanation: 'Aplicar função na coluna indexada força leitura sequencial da tabela inteira em grandes volumes como SD1/SE1.',
      },
      {
        id: 84,
        questionOrder: 3,
        prompt: 'Para descobrir quantos registros batem com um filtro usando FWExecStatement sem precisar chamar OpenAlias() + DbCloseArea(), qual método usamos?',
        options: ['oExec:Count()', 'oExec:ExecScalar()', 'oExec:GetTotal()', 'oExec:RecCount()'],
        correctIndex: 1,
        explanation: 'ExecScalar() executa a query e retorna diretamente o valor escalar da primeira coluna da primeira linha.',
      },
    ],
    exercise: {
      id: 28,
      title: 'Otimizando Contagem com FWExecStatement:ExecScalar e SetIn',
      language: 'advpl',
      fileExtension: '.prw',
      instructions: [
        'Substitua SELECT * por SELECT COUNT(*) AS QTD e inclua A1_FILIAL = ?, A1_EST IN (?) e D_E_L_E_T_ = \' \'.',
        'Use FWExecStatement():New(ChangeQuery(cQuery)) com SetString(1, FWxFilial("SA1")) e SetIn(2, aEstados).',
        'Leia o resultado usando oExec:ExecScalar() e libere com oExec:Destroy().',
      ],
      starterCode:
        '#include "totvs.ch"\n\nUser Function R4OPT01(aEstados)\n  Local cQuery := "SELECT * FROM " + RetSqlName("SA1")\n  Local nTotal := 0\n  // Reescreva com COUNT(*), SetIn(), ExecScalar() e Destroy()\nReturn nTotal\n',
      solutionCode:
        '#include "totvs.ch"\n\nUser Function R4OPT01(aEstados)\n  Local cQuery := ""\n  Local oExec := Nil\n  Local nTotal := 0\n\n  cQuery := "SELECT COUNT(*) AS QTD "\n  cQuery += "FROM " + RetSqlName("SA1") + " SA1 "\n  cQuery += "WHERE SA1.A1_FILIAL = ? AND SA1.A1_EST IN (?) AND SA1.D_E_L_E_T_ = \' \'"\n  cQuery := ChangeQuery(cQuery)\n\n  oExec := FWExecStatement():New(cQuery)\n  oExec:SetString(1, FWxFilial("SA1"))\n  oExec:SetIn(2, aEstados)\n  nTotal := oExec:ExecScalar("QTD")\n  oExec:Destroy()\nReturn nTotal\n',
      hints: [
        'Troque SELECT * por SELECT COUNT(*) AS QTD e adicione WHERE A1_FILIAL = ? AND A1_EST IN (?) AND D_E_L_E_T_ = \' \'.',
        'Configure oExec := FWExecStatement():New(cQuery), SetString(1, FWxFilial("SA1")) e SetIn(2, aEstados).',
        'Obtenha o total com nTotal := oExec:ExecScalar("QTD") e libere com oExec:Destroy().',
      ],
      validationRules: {
        requiredPatterns: [
          {
            id: 'req-count-no-star',
            label: 'Consulta agregada sem SELECT *',
            pattern: 'SELECT\\s+COUNT\\s*\\(',
            flags: 'i',
            hint: 'Troque SELECT * por SELECT COUNT(*) AS QTD.',
          },
          {
            id: 'req-setin',
            label: 'Filtro em lote com SetIn()',
            pattern: 'SetIn\\s*\\(',
            flags: 'i',
            hint: 'Use oExec:SetIn(2, aEstados).',
          },
          {
            id: 'req-execscalar',
            label: 'Leitura direta com ExecScalar() e Destroy()',
            pattern: 'ExecScalar\\s*\\([\\s\\S]*Destroy\\s*\\(',
            flags: 'i',
            hint: 'Leia com oExec:ExecScalar() e chame oExec:Destroy().',
          },
        ],
        forbiddenPatterns: [
          {
            id: 'forb-select-star',
            label: 'Proibido SELECT * em consulta otimizada',
            pattern: 'SELECT\\s+\\*',
            flags: 'i',
            hint: 'Remova SELECT * e projete apenas COUNT(*).',
          },
        ],
        requireBalancedBlocks: true,
        enforceSonarRules: true,
      },
    },
  },
  {
    id: 29,
    slug: 'r4-msexecauto-rotinas',
    topicOrder: 5,
    title: 'Integrações Oficiais com MsExecAuto() e lMsErroAuto',
    language: 'advpl',
    estimatedMinutes: 6,
    summary:
      'Grave registros nas tabelas padrão (SA1, SB1, SC5) passando pelas mesmas validações e gatilhos das telas TOTVS.',
    tags: ['MsExecAuto', 'lMsErroAuto', 'MostraErro', 'MATA010', 'MATA410'],
    readingCards: [
      {
        id: 'r4-t5-c1',
        title: 'Por que MsExecAuto em vez de RecLock na tabela padrão?',
        body: 'Gravar um Pedido de Venda (SC5/SC6) ou Título (SE1) direto com RecLock pula gatilhos SX7, saldos e regras fiscais do ERP. MsExecAuto() executa a rotina padrão em modo automático garantindo integridade.',
      },
      {
        id: 'r4-t5-c2',
        title: 'Estrutura de Array e Variável Private lMsErroAuto',
        body: 'Monte um array de pares {cCampo, xValor, Nil}, declare Private lMsErroAuto := .F. (exigido pelo protocolo do ExecAuto), chame MsExecAuto({|x,y| MATA010(x,y)}, aDados, 3) e verifique If lMsErroAuto.',
        codeExample:
          'Private lMsErroAuto := .F.\nAAdd(aDados, {"B1_COD", "PROD01", Nil})\nAAdd(aDados, {"B1_DESC", "ITEM TESTE", Nil})\nMsExecAuto({|x, y| MATA010(x, y)}, aDados, 3)',
      },
      {
        id: 'r4-t5-c3',
        title: 'Capturando Erros sem Travar Jobs (MostraErro)',
        body: 'Quando lMsErroAuto for .T., se estiver com tela use MostraErro(); em Job/REST use MostraErro("\\spool\\", "erro.txt") ou GetAutoGRLog() com lAutoErrNoFile := .T. para retornar o motivo do erro em texto.',
      },
    ],
    questions: [
      {
        id: 85,
        questionOrder: 1,
        prompt: 'Qual variável sinaliza se houve erro de validação durante a execução do MsExecAuto()?',
        options: ['lRetorno', 'lMsErroAuto', 'lFound', 'oErroAuto'],
        correctIndex: 1,
        explanation: 'O protocolo de MsExecAuto atualiza Private lMsErroAuto := .T. sempre que alguma validação padrão falha.',
      },
      {
        id: 86,
        questionOrder: 2,
        prompt: 'Na chamada MsExecAuto({|x, y| MATA010(x, y)}, aDados, 3), o que representa o número 3?',
        options: [
          'Número máximo de tentativas',
          'Operação padrão (3 = Incluir, 4 = Alterar, 5 = Excluir)',
          'Número do índice na SIX',
          'Filial destino',
        ],
        correctIndex: 1,
        explanation: 'No Protheus, nOpc 3 = Inclusão, 4 = Alteração e 5 = Exclusão.',
      },
      {
        id: 87,
        questionOrder: 3,
        prompt: 'Quando rodamos MsExecAuto dentro de uma API REST ou Job (sem tela), como devemos capturar a mensagem de erro sem abrir janela?',
        options: [
          'Chamar MsgAlert()',
          'Usar lAutoErrNoFile := .T. e GetAutoGRLog() (ou MostraErro com pasta/arquivo)',
          'Chamar ConOut() dentro da transação',
          'Ignorar lMsErroAuto',
        ],
        correctIndex: 1,
        explanation: 'lAutoErrNoFile := .T. direciona o log para array em memória lido por GetAutoGRLog(), evitando tentativa de UI em ambiente cego.',
      },
    ],
    exercise: {
      id: 29,
      title: 'Cadastrando Produto via MsExecAuto (MATA010)',
      language: 'advpl',
      fileExtension: '.prw',
      instructions: [
        'Monte aDados com os campos "B1_COD" e "B1_DESC" usando AAdd().',
        'Execute MsExecAuto({|x, y| MATA010(x, y)}, aDados, 3).',
        'Verifique If lMsErroAuto e, quando houver erro e !IsBlind(), chame MostraErro().',
      ],
      starterCode:
        '#include "totvs.ch"\n\nUser Function R4AUT01(cCod, cDesc)\n  Local aDados := {}\n  Local lOk := .T.\n  Private lMsErroAuto := .F.\n  // Monte aDados e chame MsExecAuto para MATA010\nReturn lOk\n',
      solutionCode:
        '#include "totvs.ch"\n\nUser Function R4AUT01(cCod, cDesc)\n  Local aDados := {}\n  Local lOk := .T.\n  Private lMsErroAuto := .F.\n\n  AAdd(aDados, {"B1_COD", cCod, Nil})\n  AAdd(aDados, {"B1_DESC", cDesc, Nil})\n  MsExecAuto({|x, y| MATA010(x, y)}, aDados, 3)\n\n  If lMsErroAuto\n    lOk := .F.\n    If !IsBlind()\n      MostraErro()\n    EndIf\n  EndIf\nReturn lOk\n',
      hints: [
        'Use AAdd(aDados, {"B1_COD", cCod, Nil}) e AAdd(aDados, {"B1_DESC", cDesc, Nil}).',
        'Chame MsExecAuto({|x, y| MATA010(x, y)}, aDados, 3).',
        'Trate If lMsErroAuto definindo lOk := .F. e chamando MostraErro() dentro de If !IsBlind().',
      ],
      validationRules: {
        requiredPatterns: [
          {
            id: 'req-aadd-dados',
            label: 'Preenchimento de aDados com B1_COD e B1_DESC',
            pattern: 'B1_COD[\\s\\S]*B1_DESC',
            flags: 'i',
            hint: 'Adicione B1_COD e B1_DESC em aDados.',
          },
          {
            id: 'req-msexecauto',
            label: 'Chamada de MsExecAuto com MATA010',
            pattern: 'MsExecAuto\\s*\\([\\s\\S]*MATA010',
            flags: 'i',
            hint: 'Execute MsExecAuto({|x, y| MATA010(x, y)}, aDados, 3).',
          },
          {
            id: 'req-lmserro',
            label: 'Verificação de lMsErroAuto',
            pattern: 'If\\s+lMsErroAuto[\\s\\S]*EndIf',
            flags: 'i',
            hint: 'Trate If lMsErroAuto ... EndIf após a execução.',
          },
        ],
        requireBalancedBlocks: true,
        enforceSonarRules: true,
      },
    },
  },
  {
    id: 30,
    slug: 'r4-transacoes-locks',
    topicOrder: 6,
    title: 'Controle Transacional (Begin Transaction, DisarmTransaction e Locks)',
    language: 'advpl',
    estimatedMinutes: 6,
    summary:
      'Garanta atomicidade ao gravar múltiplas tabelas com DisarmTransaction() e mantenha alertas fora da transação (CA1002).',
    tags: ['Begin Transaction', 'End Transaction', 'DisarmTransaction', 'LockByName', 'CA1002'],
    readingCards: [
      {
        id: 'r4-t6-c1',
        title: 'Tudo ou Nada com Begin Transaction',
        body: 'Quando uma operação altera duas ou mais tabelas dependentes (ex.: cabeçalho + itens + saldo), envolva em Begin Transaction ... End Transaction. Se algo falhar no meio, chame DisarmTransaction() para desfazer tudo (rollback).',
        codeExample:
          'Begin Transaction\n  If !GravaItens()\n    DisarmTransaction()\n    lOk := .F.\n  EndIf\nEnd Transaction',
      },
      {
        id: 'r4-t6-c2',
        title: 'Por que CA1002 Proíbe UI na Transação',
        body: 'Nunca chame MsgAlert(), FWAlertWarning() ou Pergunte() antes do End Transaction. Se o usuário sair para o café com a janela aberta, toda a tabela fica travada para os demais usuários do ERP.',
      },
      {
        id: 'r4-t6-c3',
        title: 'Liberando Recursos após End Transaction',
        body: 'Guarde uma flag booleana (lOk := .F.) e a mensagem de erro durante a transação, feche a transação primeiro e só então exiba FWAlertWarning() (checando !IsBlind()).',
      },
    ],
    questions: [
      {
        id: 88,
        questionOrder: 1,
        prompt: 'Qual comando desfaz todas as gravações feitas desde Begin Transaction quando ocorre uma falha de negócio?',
        options: ['MsUnlock()', 'DisarmTransaction()', 'DbCloseArea()', 'Break()'],
        correctIndex: 1,
        explanation: 'DisarmTransaction() sinaliza o rollback completo das operações pendentes até o End Transaction.',
      },
      {
        id: 89,
        questionOrder: 2,
        prompt: 'Qual é o momento correto de exibir um FWAlertWarning() avisando que a transação falhou?',
        options: [
          'Antes de DisarmTransaction()',
          'Somente após o End Transaction (e protegido por !IsBlind())',
          'Dentro do RecLock()',
          'Logo após Begin Transaction',
        ],
        correctIndex: 1,
        explanation: 'Fechar a transação antes de exibir UI libera os locks de banco imediatamente e atende à regra CA1002.',
      },
      {
        id: 90,
        questionOrder: 3,
        prompt: 'O que acontece se a rotina chamar Return dentro de Begin Transaction sem passar por End Transaction?',
        options: [
          'A transação é comitada com segurança',
          'Quebra o controle transacional podendo gerar erro fatal de transação aberta na pilha',
          'Chama DisarmTransaction() automaticamente sem erro',
          'Converte em tabela temporária',
        ],
        correctIndex: 1,
        explanation: 'Nunca dê Return precoce no meio de Begin Transaction: use flag booleana/DisarmTransaction e saia sempre após End Transaction.',
      },
    ],
    exercise: {
      id: 30,
      title: 'Movendo Alerta para Fora da Transação com DisarmTransaction',
      language: 'advpl',
      fileExtension: '.prw',
      instructions: [
        'Mova a chamada de alerta visual (troque MsgAlert por FWAlertWarning) para DEPOIS de End Transaction.',
        'Dentro da transação, se !lGravou, chame DisarmTransaction() e defina lOk := .F..',
        'Proteja FWAlertWarning com If !lOk .And. !IsBlind() após End Transaction.',
      ],
      starterCode:
        '#include "totvs.ch"\n\nUser Function R4TRX01(lGravou)\n  Local lOk := .T.\n  Begin Transaction\n    If !lGravou\n      MsgAlert("Falha na gravacao")\n      lOk := .F.\n    EndIf\n  End Transaction\nReturn lOk\n',
      solutionCode:
        '#include "totvs.ch"\n\nUser Function R4TRX01(lGravou)\n  Local lOk := .T.\n\n  Begin Transaction\n    If !lGravou\n      DisarmTransaction()\n      lOk := .F.\n    EndIf\n  End Transaction\n\n  If !lOk .And. !IsBlind()\n    FWAlertWarning("Falha na gravacao", "Atencao")\n  EndIf\nReturn lOk\n',
      hints: [
        'Substitua MsgAlert(...) dentro de Begin Transaction por DisarmTransaction().',
        'Após End Transaction, adicione If !lOk .And. !IsBlind() ... EndIf.',
        'Chame FWAlertWarning("Falha na gravacao", "Atencao") dentro desse bloco externo.',
      ],
      validationRules: {
        requiredPatterns: [
          {
            id: 'req-disarm',
            label: 'Rollback com DisarmTransaction()',
            pattern: 'DisarmTransaction\\s*\\(',
            flags: 'i',
            hint: 'Chame DisarmTransaction() quando !lGravou.',
          },
          {
            id: 'req-alert-after-trx',
            label: 'FWAlertWarning após End Transaction',
            pattern: 'End\\s+Transaction[\\s\\S]*FWAlertWarning\\s*\\(',
            flags: 'i',
            hint: 'Exiba FWAlertWarning() somente depois de End Transaction.',
          },
        ],
        forbiddenPatterns: [
          {
            id: 'forb-msgalert',
            label: 'Remover MsgAlert() dentro da transação',
            pattern: '\\bMsgAlert\\s*\\(',
            flags: 'i',
            hint: 'Remova MsgAlert() e use FWAlertWarning() fora da transação.',
          },
        ],
        requireBalancedBlocks: true,
        enforceSonarRules: true,
      },
    },
  },
];
