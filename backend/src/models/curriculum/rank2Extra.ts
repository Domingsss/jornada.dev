import type { TopicDefinition } from './types.js';

// Aulas adicionais do Rank 2 — Bronze: Funções de Arrays, Posicione e Mensagens/Logs
export const rank2ExtraTopics: TopicDefinition[] = [
  {
    id: 22,
    slug: 'r2-funcoes-arrays',
    topicOrder: 4,
    title: 'Funções de Arrays e Matrizes (AAdd, AScan, ASort, AClone, Len)',
    language: 'advpl',
    estimatedMinutes: 6,
    summary:
      'Monte listas, busque registros em memória sem consultar o banco toda hora e ordene matrizes multidimensionais.',
    tags: ['AAdd', 'Len', 'AScan', 'ASort', 'AClone', 'aTail', 'aSize'],
    readingCards: [
      {
        id: 'r2-t4-c1',
        title: 'Índices em AdvPL começam em 1',
        body: 'Diferente de JavaScript ou Python, arrays em AdvPL/TLPP são 1-based: o primeiro item é aLista[1] e o último é aLista[Len(aLista)]. Usar índice 0 causa erro "Array out of bounds".',
        codeExample:
          'Local aFiliais := {}\nAAdd(aFiliais, "01")\nAAdd(aFiliais, "02")\nLocal cPrimeiro := aFiliais[1]',
      },
      {
        id: 'r2-t4-c2',
        title: 'Buscando com AScan()',
        body: 'AScan(aLista, xValor) procura em vetores simples, ou recebe um bloco {|x| x[1] == cChave} para buscar dentro de matrizes (arrays de arrays). Retorna a posição encontrada ou 0.',
        codeExample:
          'Local nPos := AScan(aProdutos, {|x| x[1] == "PROD01"})\nIf nPos > 0\n  nPreco := aProdutos[nPos][2]\nEndIf',
      },
      {
        id: 'r2-t4-c3',
        title: 'Ordenando e Clonando sem Efeito Colateral',
        body: 'Arrays são passados por referência! Se precisar de uma cópia independente, use AClone(aOrigem). Para ordenar use ASort(aLista) ou ASort(aMatriz, , , {|a,b| a[1] < b[1]}).',
      },
    ],
    questions: [
      {
        id: 64,
        questionOrder: 1,
        prompt: 'Em uma matriz aItens := {{"A", 10}, {"B", 20}}, o que retorna AScan(aItens, {|x| x[1] == "B"})?',
        options: ['1', '2', '20', '.T.'],
        correctIndex: 1,
        explanation: 'AScan() retorna o índice (1-based) do elemento que satisfez o bloco de busca: {"B", 20} está na posição 2.',
      },
      {
        id: 65,
        questionOrder: 2,
        prompt: 'Por que devemos usar aCopia := AClone(aOriginal) em vez de aCopia := aOriginal?',
        options: [
          'Porque "=" ordena o array ao contrário',
          'Porque atribuição direta copia apenas a referência; alterar aCopia altera aOriginal também',
          'Porque AClone() apaga itens duplicados',
          'Porque "=" só funciona com arrays numéricos',
        ],
        correctIndex: 1,
        explanation: 'Arrays são objetos por referência em AdvPL; AClone() cria uma cópia profunda independente.',
      },
      {
        id: 66,
        questionOrder: 3,
        prompt: 'Qual erro acontece ao tentar acessar aLista[0] em AdvPL?',
        options: [
          'Retorna o último item da lista',
          'Erro de execução: Array out of bounds, pois índices iniciam em 1',
          'Retorna Nil silenciosamente',
          'Converte automaticamente para 1',
        ],
        correctIndex: 1,
        explanation: 'Em AdvPL e TLPP todo array começa na posição 1.',
      },
    ],
    exercise: {
      id: 22,
      title: 'Buscando e Ordenando Lista de Códigos com AAdd, AScan e ASort',
      language: 'advpl',
      fileExtension: '.prw',
      instructions: [
        'Adicione o código "003" no array aCodigos usando AAdd().',
        'Verifique se "002" já existe no array usando AScan(aCodigos, "002") > 0 dentro de um If/EndIf.',
        'Ordene o array com ASort(aCodigos) antes de retornar.',
      ],
      starterCode:
        '#include "totvs.ch"\n\nUser Function R2ARR01()\n  Local aCodigos := {"002", "001"}\n  Local nPos := 0\n  // Adicione "003", busque "002" com AScan e ordene com ASort\nReturn aCodigos\n',
      solutionCode:
        '#include "totvs.ch"\n\nUser Function R2ARR01()\n  Local aCodigos := {"002", "001"}\n  Local nPos := 0\n\n  AAdd(aCodigos, "003")\n  nPos := AScan(aCodigos, "002")\n  If nPos > 0\n    ASort(aCodigos)\n  EndIf\nReturn aCodigos\n',
      hints: [
        'Chame AAdd(aCodigos, "003") para incluir o novo elemento.',
        'Atribua nPos := AScan(aCodigos, "002") e teste If nPos > 0.',
        'Ordene com ASort(aCodigos) e feche o If com EndIf.',
      ],
      validationRules: {
        requiredPatterns: [
          {
            id: 'req-aadd',
            label: 'Inserção com AAdd()',
            pattern: 'AAdd\\s*\\(',
            flags: 'i',
            hint: 'Adicione "003" com AAdd(aCodigos, "003").',
          },
          {
            id: 'req-ascan',
            label: 'Busca com AScan()',
            pattern: 'AScan\\s*\\(',
            flags: 'i',
            hint: 'Busque o elemento usando AScan().',
          },
          {
            id: 'req-asort',
            label: 'Ordenação com ASort()',
            pattern: 'ASort\\s*\\(',
            flags: 'i',
            hint: 'Ordene o array com ASort(aCodigos).',
          },
        ],
        requireBalancedBlocks: true,
        enforceSonarRules: true,
      },
    },
  },
  {
    id: 23,
    slug: 'r2-funcoes-posicione-busca',
    topicOrder: 5,
    title: 'Posicione(), FWxFilial(), GetNextAlias() e Loop de Tabela',
    language: 'advpl',
    estimatedMinutes: 6,
    summary:
      'Recupere um campo relacionado em uma linha com Posicione() e percorra tabelas com While !Eof() / DbSkip() sem loop infinito.',
    tags: ['Posicione', 'FWxFilial', 'GetNextAlias', 'Eof', 'DbSkip', 'Found'],
    readingCards: [
      {
        id: 'r2-t5-c1',
        title: 'Busca Pontual em 1 Linha com Posicione()',
        body: 'Precisa só da descrição do produto ou nome do cliente sem escrever DbSelectArea/DbSeek? Use Posicione(cAlias, nOrdem, cChave, cCampoRetorno). Ela já busca e devolve o campo!',
        codeExample:
          'Local cNome := Posicione("SA1", 1, FWxFilial("SA1") + cCod + cLoja, "A1_NOME")',
        tip: 'Se precisar de vários campos da mesma linha, prefira DbSeek() uma vez só ou uma query SQL em vez de chamar Posicione() 5 vezes.',
      },
      {
        id: 'r2-t5-c2',
        title: 'Percorrendo Vários Registros com DbSkip()',
        body: 'Para ler vários registros filtrados pela chave do índice, posicione no primeiro com DbSeek() e faça While !(cAlias)->(Eof()) .And. <condicao> ... (cAlias)->(DbSkip()) ... EndDo.',
        codeExample:
          'While !SC6->(Eof()) .And. SC6->C6_FILIAL == FWxFilial("SC6") .And. SC6->C6_NUM == cPedido\n  nTotal += SC6->C6_VALOR\n  SC6->(DbSkip())\nEndDo',
      },
      {
        id: 'r2-t5-c3',
        title: 'Aliases Dinâmicos com GetNextAlias()',
        body: 'Sempre que abrir uma consulta SQL ou tabela temporária, gere um nome de alias único com GetNextAlias() para não colidir com outra rotina aberta na mesma thread.',
      },
    ],
    questions: [
      {
        id: 67,
        questionOrder: 1,
        prompt: 'O que faz o terceiro parâmetro na chamada Posicione("SB1", 1, FWxFilial("SB1") + cProd, "B1_DESC")?',
        options: [
          'Define o campo que será retornado',
          'Passa a chave exata de busca conforme o índice 1 da SB1',
          'Indica a ordem do índice na SIX',
          'Fecha a tabela SB1 após a leitura',
        ],
        correctIndex: 1,
        explanation: 'Os 4 argumentos são: 1) Alias ("SB1"), 2) Ordem (1), 3) Chave de busca, 4) Campo a retornar ("B1_DESC").',
      },
      {
        id: 68,
        questionOrder: 2,
        prompt: 'Qual é o bug clássico ao escrever While !SA1->(Eof()) e esquecer de chamar SA1->(DbSkip()) dentro do laço?',
        options: [
          'O loop executa apenas uma vez',
          'Loop infinito travando a thread no mesmo registro',
          'Apaga os registros da SA1',
          'Converte o alias para GetNextAlias()',
        ],
        correctIndex: 1,
        explanation: 'Sem DbSkip(), o ponteiro nunca avança para o próximo registro e Eof() nunca se torna .T..',
      },
      {
        id: 69,
        questionOrder: 3,
        prompt: 'Por que usamos cAlias := GetNextAlias() ao abrir consultas temporárias em AdvPL?',
        options: [
          'Para aumentar a velocidade do SQL Server',
          'Para obter um nome de área único e não colidir com aliases já abertos na sessão',
          'Para gravar o resultado em Excel automaticamente',
          'Para dispensar DbCloseArea()',
        ],
        correctIndex: 1,
        explanation: 'GetNextAlias() gera um identificador exclusivo (ex.: "SC0001") evitando conflito entre rotinas simultâneas.',
      },
    ],
    exercise: {
      id: 23,
      title: 'Consultando Cliente com Posicione e Loop Seguro de Itens',
      language: 'advpl',
      fileExtension: '.prw',
      instructions: [
        'Busque o nome do cliente com Posicione("SA1", 1, FWxFilial("SA1") + cCod + cLoja, "A1_NOME").',
        'No laço While !SC6->(Eof()) .And. SC6->C6_NUM == cPedido, acumule SC6->C6_VALOR.',
        'Avance o ponteiro com SC6->(DbSkip()) dentro do While e feche com EndDo.',
      ],
      starterCode:
        '#include "totvs.ch"\n\nUser Function R2POS01(cCod, cLoja, cPedido)\n  Local cNome := ""\n  Local nTotal := 0\n  // Busque cNome com Posicione e percorra SC6 com While/DbSkip\nReturn {cNome, nTotal}\n',
      solutionCode:
        '#include "totvs.ch"\n\nUser Function R2POS01(cCod, cLoja, cPedido)\n  Local cNome := Posicione("SA1", 1, FWxFilial("SA1") + cCod + cLoja, "A1_NOME")\n  Local nTotal := 0\n\n  SC6->(DbSetOrder(1))\n  If SC6->(DbSeek(FWxFilial("SC6") + cPedido))\n    While !SC6->(Eof()) .And. SC6->C6_FILIAL == FWxFilial("SC6") .And. SC6->C6_NUM == cPedido\n      nTotal += SC6->C6_VALOR\n      SC6->(DbSkip())\n    EndDo\n  EndIf\nReturn {cNome, nTotal}\n',
      hints: [
        'Chame Posicione("SA1", 1, FWxFilial("SA1") + cCod + cLoja, "A1_NOME") para preencher cNome.',
        'Use SC6->(DbSetOrder(1)) e SC6->(DbSeek(FWxFilial("SC6") + cPedido)) antes do While.',
        'Dentro do While !SC6->(Eof()), some SC6->C6_VALOR e avance com SC6->(DbSkip()).',
      ],
      validationRules: {
        requiredPatterns: [
          {
            id: 'req-posicione',
            label: 'Busca pontual com Posicione("SA1", ...)',
            pattern: 'Posicione\\s*\\(\\s*"SA1"',
            flags: 'i',
            hint: 'Use Posicione("SA1", 1, FWxFilial("SA1") + cCod + cLoja, "A1_NOME").',
          },
          {
            id: 'req-while-dbskip',
            label: 'Loop While !Eof() com DbSkip()',
            pattern: 'While\\s+![\\s\\S]*Eof\\s*\\([\\s\\S]*DbSkip\\s*\\([\\s\\S]*EndDo',
            flags: 'i',
            hint: 'Percorra com While !SC6->(Eof()) ... SC6->(DbSkip()) ... EndDo.',
          },
        ],
        requireBalancedBlocks: true,
        enforceSonarRules: true,
      },
    },
  },
  {
    id: 24,
    slug: 'r2-funcoes-interface-log',
    topicOrder: 6,
    title: 'Mensagens Modernas (FWAlertInfo, FWAlertYesNo, IsBlind, FWLogMsg)',
    language: 'advpl',
    estimatedMinutes: 5,
    summary:
      'Comunique avisos ao usuário em telas SmartClient/WebApp sem travar Jobs em background nem usar ConOut.',
    tags: ['FWAlertInfo', 'FWAlertWarning', 'FWAlertYesNo', 'IsBlind', 'FWLogMsg'],
    readingCards: [
      {
        id: 'r2-t6-c1',
        title: 'Família FWAlert* no Lugar de MsgInfo/MsgAlert',
        body: 'Para interfaces modernas no SmartClient e WebApp, prefira FWAlertInfo(), FWAlertSuccess(), FWAlertWarning(), FWAlertError() e FWAlertYesNo() (retorna .T./.F.).',
        codeExample:
          'If FWAlertYesNo("Deseja processar o lote agora?", "Confirmacao")\n  FWAlertSuccess("Lote processado!", "Concluido")\nEndIf',
      },
      {
        id: 'r2-t6-c2',
        title: 'Proteção para Jobs e REST com IsBlind()',
        body: 'Se a função puder rodar via Schedule/Job ou API REST (sem tela), chamar qualquer alerta visual trava ou gera erro! Sempre cheque !IsBlind() antes de exibir interface.',
        codeExample:
          'If !IsBlind()\n  FWAlertInfo("Processo finalizado.", "Aviso")\nEndIf',
      },
      {
        id: 'r2-t6-c3',
        title: 'Logs Estruturados com FWLogMsg',
        body: 'Quando estiver rodando em background (ou para auditoria técnica), registre eventos com FWLogMsg("INFO", , "MINHAROT", , , , cMensagem) em vez do proibido ConOut() (CA1004).',
      },
    ],
    questions: [
      {
        id: 70,
        questionOrder: 1,
        prompt: 'Qual função verifica se a rotina está executando sem interface gráfica (ex.: Schedule, Job ou REST)?',
        options: ['Empty()', 'IsBlind()', 'Found()', 'GetEnvServer()'],
        correctIndex: 1,
        explanation: 'IsBlind() retorna .T. quando não existe tela ativa (Job/Webservice/REST), evitando travar o processo com alertas visuais.',
      },
      {
        id: 71,
        questionOrder: 2,
        prompt: 'Qual função moderna exibe uma caixa de confirmação Sim/Não retornando .T. ou .F.?',
        options: ['FWLogMsg()', 'FWAlertYesNo()', 'FWAlertInfo()', 'ConOut()'],
        correctIndex: 1,
        explanation: 'FWAlertYesNo(cTexto, cTitulo) apresenta opções Sim/Não e devolve um valor lógico.',
      },
      {
        id: 72,
        questionOrder: 3,
        prompt: 'O que acontece se uma rotina chamada via REST ou Schedule executar FWAlertInfo() sem checar IsBlind()?',
        options: [
          'Envia a mensagem como JSON automaticamente',
          'Falta interface para interação e a rotina pode falhar ou travar em ambiente sem UI',
          'Grava na tabela SX5',
          'Converte automaticamente para FWLogMsg()',
        ],
        correctIndex: 1,
        explanation: 'Rotinas sem tela não têm usuário para clicar em OK; sempre proteja chamadas visuais com If !IsBlind().',
      },
    ],
    exercise: {
      id: 24,
      title: 'Logando em Job e Exibindo FWAlertInfo Apenas com Tela',
      language: 'advpl',
      fileExtension: '.prw',
      instructions: [
        'Substitua ConOut() por FWLogMsg("INFO", , "R2MSG01", , , , cMsg).',
        'Proteja a exibição visual com If !IsBlind() ... EndIf.',
        'Dentro do bloco !IsBlind(), chame FWAlertInfo(cMsg, "Status").',
      ],
      starterCode:
        '#include "totvs.ch"\n\nUser Function R2MSG01()\n  Local cMsg := "Rotina executada"\n  ConOut(cMsg)\n  MsgInfo(cMsg)\nReturn .T.\n',
      solutionCode:
        '#include "totvs.ch"\n\nUser Function R2MSG01()\n  Local cMsg := "Rotina executada"\n\n  FWLogMsg("INFO", , "R2MSG01", , , , cMsg)\n  If !IsBlind()\n    FWAlertInfo(cMsg, "Status")\n  EndIf\nReturn .T.\n',
      hints: [
        'Troque ConOut(cMsg) por FWLogMsg("INFO", , "R2MSG01", , , , cMsg).',
        'Envolva a mensagem visual em If !IsBlind() ... EndIf.',
        'Troque MsgInfo(cMsg) por FWAlertInfo(cMsg, "Status").',
      ],
      validationRules: {
        requiredPatterns: [
          {
            id: 'req-fwlogmsg',
            label: 'Log estruturado com FWLogMsg()',
            pattern: 'FWLogMsg\\s*\\(',
            flags: 'i',
            hint: 'Use FWLogMsg() no lugar de ConOut().',
          },
          {
            id: 'req-isblind',
            label: 'Guarda de ambiente sem tela (!IsBlind())',
            pattern: '!IsBlind\\s*\\(',
            flags: 'i',
            hint: 'Proteja FWAlertInfo com If !IsBlind().',
          },
          {
            id: 'req-fwalert',
            label: 'Alerta moderno FWAlertInfo()',
            pattern: 'FWAlertInfo\\s*\\(',
            flags: 'i',
            hint: 'Use FWAlertInfo(cMsg, "Status").',
          },
        ],
        forbiddenPatterns: [
          {
            id: 'forb-conout',
            label: 'Sem ConOut() legado (CA1004)',
            pattern: '\\bConOut\\s*\\(',
            flags: 'i',
            hint: 'Remova ConOut().',
          },
        ],
        requireBalancedBlocks: true,
        enforceSonarRules: true,
      },
    },
  },
];
