import type { TopicDefinition } from './types.js';

// Aulas adicionais do Rank 6 — Diamante: Recursos Modernos TLPP, REST TTALK e FWRest Autenticado
export const rank6ExtraTopics: TopicDefinition[] = [
  {
    id: 34,
    slug: 'r6-tlpp-parametros-json',
    topicOrder: 4,
    title: 'Recursos Avançados TLPP: JSON Inline, Parâmetros Nomeados e Using',
    language: 'tlpp',
    estimatedMinutes: 6,
    summary:
      'Escreva código TLPP expressivo com objetos JSON literais, Using Namespace e chamadas por parâmetros nomeados.',
    tags: ['JSON Inline', 'Parâmetros Nomeados', 'Using Namespace', 'as Json', 'as Array'],
    readingCards: [
      {
        id: 'r6-t4-c1',
        title: 'Using Namespace para Chamadas Limpas',
        body: 'Para não repetir caminhos longos como empresa.faturamento.servicos.U_... toda hora, importe no topo com Using Namespace empresa.faturamento.servicos.',
      },
      {
        id: 'r6-t4-c2',
        title: 'JSON Inline com Continuação de Linha (;)',
        body: 'No TLPP você declara objetos Json diretamente entre chaves. Atenção à regra sintática: quando quebrar um JSON inline em várias linhas, toda linha intermediária exige ";" no final!',
        codeExample:
          'Local jResposta := { ; \n  "sucesso": .T., ; \n  "itens": {"A", "B"} ; \n} as Json',
      },
      {
        id: 'r6-t4-c3',
        title: 'Parâmetros Nomeados em Funções Longas',
        body: 'Funções com 3+ parâmetros ficam muito mais seguras quando chamadas informando o nome de cada parâmetro — reduzindo chance de inverter argumentos.',
        tip: 'Sempre declare variáveis de retorno e parâmetros usando "as Json", "as Array", "as Numeric", "as Character" ou "as Logical".',
      },
    ],
    questions: [
      {
        id: 100,
        questionOrder: 1,
        prompt: 'Ao quebrar um bloco de JSON inline em múltiplas linhas no TLPP, o que é obrigatório ao final de cada linha intermediária?',
        options: ['Vírgula dupla ,,', 'Ponto e vírgula ";" para continuação de linha', 'Barra invertida \\', 'Dois pontos :'],
        correctIndex: 1,
        explanation: 'Sem o caractere ";" de continuação no final das linhas intermediárias, o compilador TLPP gera erro de sintaxe no JSON inline.',
      },
      {
        id: 101,
        questionOrder: 2,
        prompt: 'Qual diretiva importamos no topo de um arquivo .tlpp para chamar funções/classes de outro Namespace sem digitar o caminho completo?',
        options: ['Import Namespace', 'Using Namespace', 'Include Namespace', 'Require Namespace'],
        correctIndex: 1,
        explanation: 'Using Namespace <caminho> traz os símbolos do namespace para o escopo atual.',
      },
      {
        id: 102,
        questionOrder: 3,
        prompt: 'Por que parâmetros nomeados em TLPP são recomendados em funções com 3 ou mais argumentos?',
        options: [
          'Porque eliminam o #include "tlpp-core.th"',
          'Porque deixam explícito o significado de cada argumento na chamada e evitam inversão acidental',
          'Porque aumentam a velocidade do DBAccess',
          'Porque permitem usar StaticCall()',
        ],
        correctIndex: 1,
        explanation: 'Parâmetros nomeados aumentam legibilidade e evitam passar valores em posições trocadas.',
      },
    ],
    exercise: {
      id: 34,
      title: 'Montando Resposta JSON Inline Tipada em TLPP',
      language: 'tlpp',
      fileExtension: '.tlpp',
      instructions: [
        'Mantenha #include "tlpp-core.th" e declare Namespace empresa.comum.',
        'Crie User Function montarResumoJson(cCodigo as Character, nTotal as Numeric) as Json.',
        'Monte Local jSaida como JSON inline (entre { ; ... } as Json) contendo as chaves "codigo" e "total", retornando jSaida.',
      ],
      starterCode:
        '#include "tlpp-core.th"\n\nNamespace empresa.comum\n\nUser Function montarResumoJson(cCodigo as Character, nTotal as Numeric) as Json\n  Local jSaida := JsonObject():New() as Json\n  // Substitua por JSON inline { ; ... } as Json\nReturn jSaida\n',
      solutionCode:
        '#include "tlpp-core.th"\n\nNamespace empresa.comum\n\nUser Function montarResumoJson(cCodigo as Character, nTotal as Numeric) as Json\n  Local jSaida := { ; \n    "codigo": cCodigo, ; \n    "total": nTotal ; \n  } as Json\nReturn jSaida\n',
      hints: [
        'Substitua JsonObject():New() por { ; "codigo": cCodigo, ; "total": nTotal ; } as Json.',
        'Não esqueça do ";" ao final de cada linha quebrada dentro do JSON inline.',
        'Mantenha a tipagem "as Character", "as Numeric" e "as Json".',
      ],
      validationRules: {
        requiredPatterns: [
          {
            id: 'req-tlpp-core',
            label: 'Include #include "tlpp-core.th"',
            pattern: '^\\s*#include\\s+"tlpp-core\\.th"',
            flags: 'm',
            hint: 'Mantenha #include "tlpp-core.th".',
          },
          {
            id: 'req-json-inline',
            label: 'Construção com JSON inline ({ ... } as Json)',
            pattern: 'jSaida\\s*:=\\s*\\{[\\s\\S]*"codigo"[\\s\\S]*"total"[\\s\\S]*\\}\\s*as\\s+Json',
            flags: 'i',
            hint: 'Monte jSaida := { ; "codigo": cCodigo, ; "total": nTotal ; } as Json.',
          },
        ],
        requireBalancedBlocks: true,
        enforceSonarRules: true,
      },
    },
  },
  {
    id: 35,
    slug: 'r6-rest-ttalk-paginacao',
    topicOrder: 5,
    title: 'Padrão TOTVS TTALK em APIs REST (Paginação, Query Params e Erros)',
    language: 'tlpp',
    estimatedMinutes: 6,
    summary:
      'Construa endpoints REST aderentes ao padrão corporativo TOTVS TTALK com page, pageSize, hasNext e corpo de erro HTTP.',
    tags: ['TTALK', 'getQueryRequest', 'hasNext', 'items', 'pageSize', 'oRest'],
    readingCards: [
      {
        id: 'r6-t5-c1',
        title: 'Formato de Coleção Paginada TTALK',
        body: 'Coleções GET no padrão TOTVS TTALK retornam sempre um JSON com o array "items" e o booleano "hasNext" indicando se existe próxima página — evitando devolver todas as linhas do banco de uma vez.',
        codeExample:
          'Local jResp := { ; \n  "items": aRegistros, ; \n  "hasNext": lTemProxima ; \n} as Json',
      },
      {
        id: 'r6-t5-c2',
        title: 'Lendo Query String (page e pageSize)',
        body: 'Leia parâmetros ?page=1&pageSize=20 com jQuery := oRest:getQueryRequest(). Como query params chegam como texto no JSON, converta com Val() aplicando limites seguros (ex.: máximo 100 por página).',
      },
      {
        id: 'r6-t5-c3',
        title: 'Modelo de Erro Padrão TTALK',
        body: 'Em falhas (400, 404, 500), devolva JSON com "code", "message" e "detailedMessage", definindo Content-Type "application/json" e chamando oRest:setStatusResponse(nStatus, jErro:toJson()).',
      },
    ],
    questions: [
      {
        id: 103,
        questionOrder: 1,
        prompt: 'Quais duas propriedades são padrão em respostas de listagem paginada TOTVS TTALK?',
        options: ['data e totalPages', 'items e hasNext', 'rows e eof', 'list e nextUrl'],
        correctIndex: 1,
        explanation: 'O contrato TTALK padroniza coleções com "items" (array de registros) e "hasNext" (booleano).',
      },
      {
        id: 104,
        questionOrder: 2,
        prompt: 'Qual método de oRest lê os parâmetros de query string como ?page=2&pageSize=20?',
        options: [
          'oRest:getPathParamsRequest()',
          'oRest:getQueryRequest()',
          'oRest:getBodyRequest()',
          'oRest:getHeaderRequest()',
        ],
        correctIndex: 1,
        explanation: 'getQueryRequest() retorna um objeto Json com os parâmetros após "?" na URL.',
      },
      {
        id: 105,
        questionOrder: 3,
        prompt: 'Por que devemos limitar pageSize no endpoint REST mesmo quando o consumidor pede ?pageSize=99999?',
        options: [
          'Porque oRest só aceita 10 itens',
          'Para proteger o AppServer/DBAccess contra sobrecarga de memória e lentidão',
          'Porque JSON inline não aceita mais de 50 chaves',
          'Porque o SmartClient fecha automaticamente',
        ],
        correctIndex: 1,
        explanation: 'Sem teto máximo de página, uma requisição mal dimensionada pode derrubar o servidor REST.',
      },
    ],
    exercise: {
      id: 35,
      title: 'Endpoint @Get com Paginação no Padrão TTALK',
      language: 'tlpp',
      fileExtension: '.tlpp',
      instructions: [
        'Anote a função com @Get("/api/v1/produtos") e leia oRest:getQueryRequest() em Local jQuery as Json.',
        'Monte o payload TTALK contendo "items" (array) e "hasNext" (logical) em Local jResp as Json.',
        'Configure o header "Content-Type" e retorne oRest:setStatusResponse(200, jResp:toJson()).',
      ],
      starterCode:
        '#include "tlpp-core.th"\n\nNamespace empresa.api\n\n@Get("/api/v1/produtos")\nUser Function listarProdutosTtalk() as Logical\n  Local aItens := {} as Array\n  // Leia jQuery, monte jResp com items/hasNext e retorne 200 via oRest\nReturn .T.\n',
      solutionCode:
        '#include "tlpp-core.th"\n\nNamespace empresa.api\n\n@Get("/api/v1/produtos")\nUser Function listarProdutosTtalk() as Logical\n  Local jQuery := oRest:getQueryRequest() as Json\n  Local aItens := {} as Array\n  Local lHasNext := .F. as Logical\n  Local jResp := { ; \n    "items": aItens, ; \n    "hasNext": lHasNext ; \n  } as Json\n\n  oRest:setKeyHeaderResponse("Content-Type", "application/json")\nReturn oRest:setStatusResponse(200, jResp:toJson())\n',
      hints: [
        'Leia os query params com Local jQuery := oRest:getQueryRequest() as Json.',
        'Monte jResp := { ; "items": aItens, ; "hasNext": .F. ; } as Json.',
        'Defina Content-Type com oRest:setKeyHeaderResponse e retorne oRest:setStatusResponse(200, jResp:toJson()).',
      ],
      validationRules: {
        requiredPatterns: [
          {
            id: 'req-query-req',
            label: 'Leitura de query string via oRest:getQueryRequest()',
            pattern: 'oRest\\s*:\\s*getQueryRequest\\s*\\(',
            flags: 'i',
            hint: 'Chame oRest:getQueryRequest().',
          },
          {
            id: 'req-ttalk-shape',
            label: 'Estrutura TTALK com "items" e "hasNext"',
            pattern: '"items"[\\s\\S]*"hasNext"',
            flags: 'i',
            hint: 'Inclua as chaves "items" e "hasNext" no JSON de resposta.',
          },
          {
            id: 'req-orest-resp',
            label: 'Resposta HTTP via oRest:setStatusResponse(200, ...)',
            pattern: 'oRest\\s*:\\s*setStatusResponse\\s*\\(\\s*200',
            flags: 'i',
            hint: 'Retorne oRest:setStatusResponse(200, jResp:toJson()).',
          },
        ],
        requireBalancedBlocks: true,
        enforceSonarRules: true,
      },
    },
  },
  {
    id: 36,
    slug: 'r6-fwrest-consumo-auth',
    topicOrder: 6,
    title: 'Consumindo APIs Externas com FWRest (Headers, Auth, Timeout e Try-Catch)',
    language: 'tlpp',
    estimatedMinutes: 6,
    summary:
      'Integre o Protheus com APIs terceiras usando FWRest():New(), controle de status HTTP e tratamento seguro de falhas.',
    tags: ['FWRest', 'SetPath', 'SetTimeOut', 'SetChkStatus', 'GetHTTPCode', 'Bearer'],
    readingCards: [
      {
        id: 'r6-t6-c1',
        title: 'Ciclo de 5 Passos da Classe FWRest',
        body: '1) Instancie FWRest():New(cBaseUrl) só com protocolo+host; 2) Configure SetPath(), SetTimeOut() e SetChkStatus(); 3) Monte array aHeaders {"Content-Type: application/json"}; 4) Chame :Get(aHeaders) / :Post(aHeaders); 5) Leia GetResult() e GetHTTPCode().',
        codeExample:
          'oClient := FWRest():New("https://api.exemplo.com")\noClient:SetPath("/v1/pedidos")\noClient:SetTimeOut(15)\nIf oClient:Get(aHeaders)\n  cBody := oClient:GetResult()\nEndIf',
      },
      {
        id: 'r6-t6-c2',
        title: 'SetChkStatus(.F.) e Limitação do Verbo PATCH',
        body: 'Por padrão FWRest considera sucesso apenas 200/201. Se a API retornar 204 ou se você precisar ler o JSON de erro 4xx, chame oClient:SetChkStatus(.F.) e inspecione oClient:GetHTTPCode(). Atenção: FWRest não suporta PATCH (use HTTPQuote() para PATCH).',
      },
      {
        id: 'r6-t6-c3',
        title: 'Segurança e Try-Catch em Integrações',
        body: 'Sempre envolva FWRest em Try-Catch. Nunca fixe tokens/senhas no código (CA2052): leia de parâmetros/cofre seguro e jamais grave o header Authorization nos logs de FWLogMsg().',
      },
    ],
    questions: [
      {
        id: 106,
        questionOrder: 1,
        prompt: 'Por que devemos chamar oClient:SetChkStatus(.F.) ao consumir uma API que retorna detalhes de erro no corpo de respostas 400/422?',
        options: [
          'Para desabilitar SSL',
          'Para que :Get()/:Post() retorne .T. quando houver resposta de rede e permita ler o body via GetResult() + GetHTTPCode()',
          'Para habilitar o verbo PATCH no FWRest',
          'Para enviar o token automaticamente',
        ],
        correctIndex: 1,
        explanation: 'Com SetChkStatus(.F.), você mesmo decide o sucesso avaliando GetHTTPCode() e ainda consegue ler a mensagem de erro devolvida pela API.',
      },
      {
        id: 107,
        questionOrder: 2,
        prompt: 'Qual verbo HTTP NÃO é suportado nativamente pela classe FWRest?',
        options: ['GET', 'POST', 'PUT', 'PATCH'],
        correctIndex: 3,
        explanation: 'FWRest suporta GET, POST, PUT e DELETE; para PATCH recorre-se a HTTPQuote().',
      },
      {
        id: 108,
        questionOrder: 3,
        prompt: 'Ao registrar uma falha de integração FWRest usando FWLogMsg(), o que NUNCA deve ser incluído no texto do log?',
        options: [
          'O código HTTP (GetHTTPCode)',
          'O caminho da rota (SetPath)',
          'Tokens Bearer, chaves de API ou senhas',
          'A descrição resumida da exceção',
        ],
        correctIndex: 2,
        explanation: 'Credenciais e tokens nunca devem vazar para logs do AppServer nem ficar hardcoded no fonte (CA2052).',
      },
    ],
    exercise: {
      id: 36,
      title: 'Cliente HTTP FWRest Seguro com Try-Catch e Timeout',
      language: 'tlpp',
      fileExtension: '.tlpp',
      instructions: [
        'Instancie FWRest():New(cBaseUrl), configure SetPath("/v1/status"), SetTimeOut(10) e SetChkStatus(.F.).',
        'Envolva a chamada :Get(aHeaders) dentro de Try ... Catch oErro ... EndTry.',
        'Verifique GetHTTPCode() e libere oClient com FreeObj(oClient).',
      ],
      starterCode:
        '#include "tlpp-core.th"\n\nNamespace empresa.integracoes\n\nUser Function consultarApiExterna(cBaseUrl as Character, cToken as Character) as Logical\n  Local oClient := Nil as Object\n  Local aHeaders := {} as Array\n  Local lOk := .F. as Logical\n  // Configure FWRest dentro de Try-Catch e libere com FreeObj\nReturn lOk\n',
      solutionCode:
        '#include "tlpp-core.th"\n\nNamespace empresa.integracoes\n\nUser Function consultarApiExterna(cBaseUrl as Character, cToken as Character) as Logical\n  Local oClient := FWRest():New(cBaseUrl) as Object\n  Local aHeaders := {"Content-Type: application/json", "Authorization: Bearer " + cToken} as Array\n  Local lOk := .F. as Logical\n  Local oErro as Object\n\n  Try\n    oClient:SetPath("/v1/status")\n    oClient:SetTimeOut(10)\n    oClient:SetChkStatus(.F.)\n    If oClient:Get(aHeaders)\n      lOk := (oClient:GetHTTPCode() >= 200 .And. oClient:GetHTTPCode() < 300)\n    EndIf\n  Catch oErro\n    FWLogMsg("ERROR", , "consultarApiExterna", , , , oErro:Description)\n    lOk := .F.\n  EndTry\n  FreeObj(oClient)\nReturn lOk\n',
      hints: [
        'Crie oClient := FWRest():New(cBaseUrl) e monte aHeaders com Authorization Bearer usando cToken (sem fixar senha!).',
        'Configure SetPath("/v1/status"), SetTimeOut(10) e SetChkStatus(.F.) dentro de Try ... Catch ... EndTry.',
        'Chame oClient:Get(aHeaders), cheque oClient:GetHTTPCode() e finalize com FreeObj(oClient).',
      ],
      validationRules: {
        requiredPatterns: [
          {
            id: 'req-fwrest-new',
            label: 'Instanciação de FWRest():New()',
            pattern: 'FWRest\\s*\\(\\s*\\)\\s*:\\s*New',
            flags: 'i',
            hint: 'Use FWRest():New(cBaseUrl).',
          },
          {
            id: 'req-fwrest-cfg',
            label: 'Configuração de SetPath, SetTimeOut e GetHTTPCode',
            pattern: 'SetPath\\s*\\([\\s\\S]*SetTimeOut\\s*\\([\\s\\S]*GetHTTPCode\\s*\\(',
            flags: 'i',
            hint: 'Configure SetPath(), SetTimeOut() e valide GetHTTPCode().',
          },
          {
            id: 'req-try-free',
            label: 'Try-Catch e liberação com FreeObj()',
            pattern: '\\bTry\\b[\\s\\S]*\\bCatch\\b[\\s\\S]*\\bEndTry\\b[\\s\\S]*FreeObj\\s*\\(',
            flags: 'i',
            hint: 'Envolva em Try-Catch e chame FreeObj(oClient).',
          },
        ],
        requireBalancedBlocks: true,
        enforceSonarRules: true,
      },
    },
  },
];
