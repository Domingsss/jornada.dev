import type { TopicDefinition } from './types.js';

// Aulas adicionais do Rank 3 — Prata: ProtheusDOC, Codeblocks e JSON/Arquivos
export const rank3ExtraTopics: TopicDefinition[] = [
  {
    id: 25,
    slug: 'r3-protheusdoc-completo',
    topicOrder: 4,
    title: 'Documentação Oficial ProtheusDOC (Tags @type, @param, @return, @table)',
    language: 'ambos',
    estimatedMinutes: 5,
    summary:
      'Domine o padrão TOTVS de documentação /*/{Protheus.doc} exigido em code reviews e geradores de documentação.',
    tags: ['Protheus.doc', '@type', '@author', '@since', '@param', '@return', '@table'],
    readingCards: [
      {
        id: 'r3-t4-c1',
        title: 'Anatomia Obrigatória do Bloco Protheus.doc',
        body: 'Todo bloco abre com /*/{Protheus.doc} NomeExato, seguido de breve descrição na linha seguinte, tag @type obrigatória e fechamento /*/. O identificador deve bater exatamente com o nome da função ou Classe::Metodo.',
        codeExample:
          '/*/{Protheus.doc} CalcFrete\nCalcula o frete estimado do pedido.\n@type static function\n@author Equipe TI\n@since 03/12/2026\n@param nPeso, numeric, peso bruto em kg\n@return numeric, valor do frete\n/*/',
      },
      {
        id: 'r3-t4-c2',
        title: 'Tags Mais Usadas no Dia a Dia',
        body: '@param nome, tipo, descrição (use [nome] entre colchetes se for opcional), @return tipo, descrição, @table SA1, SC5 para listar tabelas acessadas e @obs / @example para notas de uso.',
      },
      {
        id: 'r3-t4-c3',
        title: 'Documentando Classes e Métodos',
        body: 'Em classes usa-se @type class e em métodos @type method com identificador no formato NomeDaClasse::NomeDoMetodo.',
        tip: 'Mantenha os nomes de @param idênticos aos parâmetros da assinatura — divergência é apontada na revisão de código.',
      },
    ],
    questions: [
      {
        id: 73,
        questionOrder: 1,
        prompt: 'Qual tag é obrigatória em todo bloco /*/{Protheus.doc} para identificar o tipo do elemento documentado?',
        options: ['@author', '@type', '@table', '@example'],
        correctIndex: 1,
        explanation: '@type (function, user function, static function, class, method) é obrigatória para o parser do ProtheusDOC.',
      },
      {
        id: 74,
        questionOrder: 2,
        prompt: 'Como documentamos o método Validar dentro da classe PedidoService no identificador do ProtheusDOC?',
        options: ['Validar()', 'PedidoService.Validar', 'PedidoService::Validar', 'Method::Validar'],
        correctIndex: 2,
        explanation: 'Métodos usam a notação NomeDaClasse::NomeDoMetodo no cabeçalho /*/{Protheus.doc}.',
      },
      {
        id: 75,
        questionOrder: 3,
        prompt: 'Na tag @param, como indicamos que um parâmetro é opcional?',
        options: ['Colocando * antes do nome', 'Envolvendo o nome entre colchetes: [nDesconto]', 'Escrevendo OPTIONAL no final', 'Omitindo o parâmetro da tag'],
        correctIndex: 1,
        explanation: 'O padrão ProtheusDOC usa [nomeParam] para parâmetros opcionais.',
      },
    ],
    exercise: {
      id: 25,
      title: 'Documentando User Function com ProtheusDOC Completo',
      language: 'advpl',
      fileExtension: '.prw',
      instructions: [
        'Adicione /*/{Protheus.doc} R3DOC01 fechado com /*/ antes da função.',
        'Inclua obrigatoriamente @type, @author, @since, @param e @return alinhados com os parâmetros (cCliente, nDias).',
        'Inclua @table SA1 para indicar a tabela consultada.',
      ],
      starterCode:
        '#include "totvs.ch"\n\nUser Function R3DOC01(cCliente, nDias)\n  Default nDias := 30\nReturn cCliente + " - " + cValToChar(nDias)\n',
      solutionCode:
        '#include "totvs.ch"\n\n/*/{Protheus.doc} R3DOC01\nMonta resumo de prazo por cliente.\n@type user function\n@author Dev Protheus\n@since 03/12/2026\n@param cCliente, character, codigo do cliente\n@param [nDias], numeric, prazo em dias\n@return character, resumo formatado\n@table SA1\n/*/\nUser Function R3DOC01(cCliente, nDias)\n  Default nDias := 30\nReturn cCliente + " - " + cValToChar(nDias)\n',
      hints: [
        'Abra com /*/{Protheus.doc} R3DOC01 e feche com /*/.',
        'Adicione @type user function, @author, @since, @param e @return.',
        'Adicione @table SA1 antes de fechar com /*/.',
      ],
      validationRules: {
        requiredPatterns: [
          {
            id: 'req-doc-header',
            label: 'Bloco Protheus.doc com identificador R3DOC01',
            pattern: '/\\*/\\{Protheus\\.doc\\}\\s+R3DOC01',
            flags: 'i',
            hint: 'Inicie com /*/{Protheus.doc} R3DOC01.',
          },
          {
            id: 'req-doc-tags',
            label: 'Tags @type, @author, @since, @param, @return e @table',
            pattern: '@type[\\s\\S]*@author[\\s\\S]*@since[\\s\\S]*@param[\\s\\S]*@return[\\s\\S]*@table',
            flags: 'i',
            hint: 'Inclua todas as tags solicitadas (@type, @author, @since, @param, @return e @table).',
          },
        ],
        requireBalancedBlocks: true,
        enforceSonarRules: true,
      },
    },
  },
  {
    id: 26,
    slug: 'r3-codeblocks-funcoes-dinamicas',
    topicOrder: 5,
    title: 'Codeblocks {|x| ...}, Eval() e AEval() na Prática',
    language: 'advpl',
    estimatedMinutes: 6,
    summary:
      'Entenda os blocos de código (funções anônimas) usados em toda parte no Protheus: MVC, MsExecAuto, AScan e AEval.',
    tags: ['Codeblock', 'Eval', 'AEval', 'bBloco'],
    readingCards: [
      {
        id: 'r3-t5-c1',
        title: 'O que é um Codeblock?',
        body: 'Codeblock é uma expressão/função anônima delimitada por {|params| expressao}. Variáveis de codeblock usam o prefixo "b" (ex: bCalculo).',
        codeExample:
          'Local bDobro := {|nVal| nVal * 2}\nLocal nResultado := Eval(bDobro, 15) // 30',
      },
      {
        id: 'r3-t5-c2',
        title: 'Aplicando em Todo Array com AEval()',
        body: 'AEval(aLista, {|xItem, nIdx| ...}) percorre cada elemento do array executando o codeblock — muito usado para somar totais ou transformar itens sem escrever For/Next manual.',
        codeExample:
          'Local nSoma := 0\nAEval(aValores, {|nItem| nSoma += nItem})',
      },
      {
        id: 'r3-t5-c3',
        title: 'Onde você vê Codeblocks no ERP',
        body: 'Praticamente todo o framework usa codeblocks: validações de campo no MVC (bValid), chamada de rotinas em MsExecAuto({|x,y| MATA010(x,y)}, ...), e ordenação customizada em ASort().',
      },
    ],
    questions: [
      {
        id: 76,
        questionOrder: 1,
        prompt: 'Qual é o prefixo da notação húngara para uma variável que armazena um Codeblock?',
        options: ['c', 'b', 'o', 'f'],
        correctIndex: 1,
        explanation: 'O prefixo "b" identifica variáveis do tipo Block / Codeblock (ex.: bValid, bFiltro).',
      },
      {
        id: 77,
        questionOrder: 2,
        prompt: 'Qual função executa um Codeblock passando parâmetros opcionais para ele?',
        options: ['RunBlock()', 'Eval()', 'Exec()', 'Type()'],
        correctIndex: 1,
        explanation: 'Eval(bBloco, xArg1, xArg2...) executa o bloco de código e retorna o resultado da última expressão.',
      },
      {
        id: 78,
        questionOrder: 3,
        prompt: 'No trecho AEval(aLista, {|x, nI| nTotal += x}), o que representa nI?',
        options: [
          'O tamanho total do array',
          'O índice (posição atual) do elemento no array durante a iteração',
          'O tipo da variável x',
          'O valor anterior de nTotal',
        ],
        correctIndex: 1,
        explanation: 'O primeiro argumento do bloco em AEval() é o elemento atual e o segundo é sua posição (1..Len).',
      },
    ],
    exercise: {
      id: 26,
      title: 'Calculando Desconto com Codeblock, Eval e AEval',
      language: 'advpl',
      fileExtension: '.prw',
      instructions: [
        'Crie um codeblock Local bDesconto := {|nVal| nVal * 0.90}.',
        'Teste o bloco em um valor avulso com Eval(bDesconto, 100) em Local nTeste.',
        'Percorra aValores usando AEval(aValores, {|nItem| nSoma += Eval(bDesconto, nItem)}).',
      ],
      starterCode:
        '#include "totvs.ch"\n\nUser Function R3BLK01(aValores)\n  Local nSoma := 0\n  Local nTeste := 0\n  // Crie bDesconto, teste com Eval e some aValores com AEval\nReturn nSoma\n',
      solutionCode:
        '#include "totvs.ch"\n\nUser Function R3BLK01(aValores)\n  Local bDesconto := {|nVal| nVal * 0.90}\n  Local nTeste := Eval(bDesconto, 100)\n  Local nSoma := 0\n\n  AEval(aValores, {|nItem| nSoma += Eval(bDesconto, nItem)})\nReturn nSoma + (nTeste * 0)\n',
      hints: [
        'Declare Local bDesconto := {|nVal| nVal * 0.90}.',
        'Chame Local nTeste := Eval(bDesconto, 100).',
        'Use AEval(aValores, {|nItem| nSoma += Eval(bDesconto, nItem)}).',
      ],
      validationRules: {
        requiredPatterns: [
          {
            id: 'req-codeblock',
            label: 'Declaração de Codeblock {|...| ...}',
            pattern: '\\{\\|[^|]+\\|',
            flags: 'i',
            hint: 'Crie o codeblock usando {|nVal| ...}.',
          },
          {
            id: 'req-eval',
            label: 'Execução via Eval()',
            pattern: '\\bEval\\s*\\(',
            flags: 'i',
            hint: 'Execute o codeblock usando Eval().',
          },
          {
            id: 'req-aeval',
            label: 'Iteração sobre array com AEval()',
            pattern: '\\bAEval\\s*\\(',
            flags: 'i',
            hint: 'Percorra aValores usando AEval().',
          },
        ],
        requireBalancedBlocks: true,
        enforceSonarRules: true,
      },
    },
  },
  {
    id: 27,
    slug: 'r3-arquivos-json-advpl',
    topicOrder: 6,
    title: 'Manipulação de JSON e Arquivos (JsonObject, FWFileReader, FWFileWriter)',
    language: 'ambos',
    estimatedMinutes: 6,
    summary:
      'Leia e gere JSON com JsonObject e manipule arquivos de texto usando classes modernas sem FileIO.ch obsoleto.',
    tags: ['JsonObject', 'FromJson', 'ToJson', 'FWFileReader', 'FWFileWriter', 'FreeObj'],
    readingCards: [
      {
        id: 'r3-t6-c1',
        title: 'Lendo e Montando JSON com JsonObject',
        body: 'JsonObject():New() permite criar ou ler payloads JSON facilmente. FromJson(cTexto) retorna Nil se deu certo (ou uma string com o erro de parse!). ToJson() serializa de volta para string.',
        codeExample:
          'Local oJson := JsonObject():New()\nLocal cErro := oJson:FromJson(cPayload)\nIf Empty(cErro)\n  cNome := oJson["nome"]\nEndIf\nFreeObj(oJson)',
      },
      {
        id: 'r3-t6-c2',
        title: 'Lendo Arquivos Grandes sem Estourar Memória',
        body: 'Esqueça FOpen/FRead com FileIO.ch obsoleto. Use FWFileReader():New(cCaminho) com Open(), HasLine(), GetLine() e Close() para ler linha a linha com segurança.',
      },
      {
        id: 'r3-t6-c3',
        title: 'Gravando Arquivos com FWFileWriter',
        body: 'Para gerar logs ou arquivos de remessa, instancie FWFileWriter():New(cCaminho, .T.), use Create(), Write(cConteudo) e Close(). Sempre libere objetos pesados com FreeObj().',
      },
    ],
    questions: [
      {
        id: 79,
        questionOrder: 1,
        prompt: 'Em JsonObject():FromJson(cTexto), o que indica que o parse do JSON foi bem-sucedido?',
        options: [
          'O método retorna .T.',
          'O método retorna Nil (ou Empty(cErro) é verdadeiro); quando falha, retorna a mensagem de erro',
          'O método retorna 200',
          'O método dispara Break() automaticamente',
        ],
        correctIndex: 1,
        explanation: 'FromJson() devolve Nil em caso de sucesso e uma string descrevendo o erro quando o JSON é inválido.',
      },
      {
        id: 80,
        questionOrder: 2,
        prompt: 'Qual classe moderna substitui FOpen/FRead e aposenta o include obsoleto FileIO.ch para leitura de arquivos texto?',
        options: ['CriaTrab()', 'FWFileReader()', 'FWRest()', 'MSCreate()'],
        correctIndex: 1,
        explanation: 'FWFileReader (e FWFileWriter para escrita) são as classes padrão recomendadas no lugar de FileIO.ch.',
      },
      {
        id: 81,
        questionOrder: 3,
        prompt: 'Como serializamos um objeto JsonObject preenchido para uma string JSON pronta para envio HTTP?',
        options: ['oJson:Stringify()', 'oJson:ToJson()', 'cValToChar(oJson)', 'DToS(oJson)'],
        correctIndex: 1,
        explanation: 'oJson:ToJson() converte a estrutura JsonObject em string JSON válida.',
      },
    ],
    exercise: {
      id: 27,
      title: 'Parseando e Serializando Payload com JsonObject',
      language: 'advpl',
      fileExtension: '.prw',
      instructions: [
        'Instancie oJson := JsonObject():New() (sem usar FileIO.ch).',
        'Faça o parse de cPayload com oJson:FromJson(cPayload) e teste If Empty(cErro).',
        'Adicione o campo oJson["processado"] := .T., serialize com oJson:ToJson() e libere com FreeObj(oJson).',
      ],
      starterCode:
        '#include "totvs.ch"\n\nUser Function R3JSN01(cPayload)\n  Local oJson := Nil\n  Local cErro := ""\n  Local cSaida := ""\n  // Instancie JsonObject, valide FromJson e gere ToJson\nReturn cSaida\n',
      solutionCode:
        '#include "totvs.ch"\n\nUser Function R3JSN01(cPayload)\n  Local oJson := JsonObject():New()\n  Local cErro := oJson:FromJson(cPayload)\n  Local cSaida := ""\n\n  If Empty(cErro)\n    oJson["processado"] := .T.\n    cSaida := oJson:ToJson()\n  EndIf\n  FreeObj(oJson)\nReturn cSaida\n',
      hints: [
        'Crie oJson := JsonObject():New() e cErro := oJson:FromJson(cPayload).',
        'Dentro de If Empty(cErro), defina oJson["processado"] := .T. e cSaida := oJson:ToJson().',
        'Libere a memória ao final com FreeObj(oJson).',
      ],
      validationRules: {
        requiredPatterns: [
          {
            id: 'req-jsonobject',
            label: 'Instanciação de JsonObject():New()',
            pattern: 'JsonObject\\s*\\(\\s*\\)\\s*:\\s*New',
            flags: 'i',
            hint: 'Instancie JsonObject():New().',
          },
          {
            id: 'req-from-to-json',
            label: 'Uso de FromJson() e ToJson()',
            pattern: 'FromJson\\s*\\([\\s\\S]*ToJson\\s*\\(',
            flags: 'i',
            hint: 'Use FromJson(cPayload) e serialize com ToJson().',
          },
          {
            id: 'req-freeobj',
            label: 'Liberação de objeto com FreeObj()',
            pattern: 'FreeObj\\s*\\(',
            flags: 'i',
            hint: 'Chame FreeObj(oJson) ao finalizar.',
          },
        ],
        forbiddenPatterns: [
          {
            id: 'forb-fileio',
            label: 'Sem include obsoleto FileIO.ch',
            pattern: 'FileIO\\.ch',
            flags: 'i',
            hint: 'Remova FileIO.ch.',
          },
        ],
        requireBalancedBlocks: true,
        enforceSonarRules: true,
      },
    },
  },
];
