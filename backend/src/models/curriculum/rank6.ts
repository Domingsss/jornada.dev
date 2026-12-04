import type { RankDefinition } from './types.js';

// Rank 6 — Diamante: TLPP Moderno, Orientação a Objetos, Try-Catch e REST
export const rank6: RankDefinition = {
  id: 6,
  slug: 'rank-6-diamante',
  rankOrder: 6,
  title: 'Rank 6 — Diamante',
  badge: 'Especialista',
  subtitle: 'TLPP Moderno, POO, Try-Catch, JSON Inline e APIs REST',
  description:
    'Domine a evolução moderna da linguagem TOTVS: Namespaces, tipagem estrita, classes TLPP, endpoints @Get/@Post e cliente FWRest.',
  topics: [
    {
      id: 16,
      slug: 'r6-migracao-tlpp',
      topicOrder: 1,
      title: 'TLPP Moderno: Namespace, Tipagem Forte e Nomes Longos',
      language: 'tlpp',
      estimatedMinutes: 5,
      summary:
        'Como migrar .prw para .tlpp ganhando tipagem em tempo de compilação, organização por Namespace e parâmetros nomeados.',
      tags: ['TLPP', 'tlpp-core.th', 'Namespace', 'Tipagem Forte', 'as Numeric'],
      readingCards: [
        {
          id: 'r6-t1-c1',
          title: 'Extensão .tlpp e Include Obrigatório',
          body: 'Todo fonte TLPP deve ter extensão .tlpp e começar com #include "tlpp-core.th". Se precisar de funções do ERP, adicione #include "totvs.ch" abaixo (nunca protheus.ch).',
          codeExample:
            '#include "tlpp-core.th"\n\nNamespace empresa.faturamento.servicos',
        },
        {
          id: 'r6-t1-c2',
          title: 'Tipagem Forte e Nomes Expressivos',
          body: 'TLPP elimina o limite de 10 caracteres e permite declarar tipos em variáveis, parâmetros e retornos com "as Character", "as Numeric", "as Logical", "as Array", "as Json" e "as Object".',
          codeExample:
            'User Function calcularDescontoPedido(nValorBruto as Numeric, nPercentual as Numeric) as Numeric\n  Local nValorLiquido := 0 as Numeric\n  nValorLiquido := nValorBruto * (1 - (nPercentual / 100))\nReturn nValorLiquido',
        },
        {
          id: 'r6-t1-c3',
          title: 'Parâmetros Nomeados para Clareza',
          body: 'Em funções com vários parâmetros, TLPP permite informar o nome do parâmetro na chamada, evitando erros de ordem e dispensando comentários explicativos.',
          tip: 'Fontes .tlpp e .prw coexistem no RPO: uma rotina TLPP pode chamar funções AdvPL normalmente.',
        },
      ],
      questions: [
        {
          id: 31,
          questionOrder: 1,
          prompt:
            'Qual é a forma correta de declarar uma função TLPP com nome longo, parâmetro tipado e retorno lógico?',
          options: [
            'User Function validarPedidoCompleto(cCodigo: Character): Logical',
            'User Function validarPedidoCompleto(cCodigo as Character) as Logical',
            'Function validarPedidoCompleto(Character cCodigo) -> Logical',
            'Public Function validarPedidoCompleto(cCodigo) as Bool',
          ],
          correctIndex: 1,
          explanation:
            'Em TLPP usa-se a sintaxe "as <Tipo>" tanto para parâmetros quanto para o tipo de retorno da função.',
        },
        {
          id: 32,
          questionOrder: 2,
          prompt:
            'Para organizar funções e classes evitando conflitos de nomes no RPO em TLPP, qual declaração colocamos no início do fonte?',
          options: [
            'Package empresa.modulo',
            'Namespace empresa.modulo',
            'Module empresa.modulo',
            'StaticCall empresa.modulo',
          ],
          correctIndex: 1,
          explanation:
            'A diretiva Namespace cria um espaço de nomes hierárquico no TLPP e permite chamadas qualificadas ou com Using Namespace.',
        },
        {
          id: 52,
          questionOrder: 3,
          prompt: 'Qual include obrigatório deve ser o primeiro em arquivos .tlpp para habilitar recursos nativos da linguagem?',
          options: ['#include "protheus.ch"', '#include "tlpp-core.th"', '#include "rwmake.ch"', '#include "font.ch"'],
          correctIndex: 1,
          explanation: '#include "tlpp-core.th" habilita os recursos centrais do TLPP e deve estar presente no topo dos arquivos .tlpp.',
        },
      ],
      exercise: {
        id: 16,
        title: 'Migrando Função AdvPL para TLPP Tipado com Namespace',
        language: 'tlpp',
        fileExtension: '.tlpp',
        instructions: [
          'Substitua #include "protheus.ch" por #include "tlpp-core.th".',
          'Declare um Namespace (ex: Namespace empresa.comercial).',
          'Tipifique parâmetros, variáveis Local e retorno da User Function com "as Numeric" / "as Logical" e troque IIF por If/EndIf.',
        ],
        starterCode:
          '#include "protheus.ch"\n\nUser Function R6MIG01(nBruto, nTaxa)\n  Local nLiq := IIF(nBruto > 0, nBruto - nTaxa, 0)\nReturn nLiq\n',
        solutionCode:
          '#include "tlpp-core.th"\n\nNamespace empresa.comercial\n\nUser Function calcularLiquidoPedido(nBruto as Numeric, nTaxa as Numeric) as Numeric\n  Local nLiquido := 0 as Numeric\n\n  If nBruto > 0\n    nLiquido := nBruto - nTaxa\n  EndIf\nReturn nLiquido\n',
        hints: [
          'Troque #include "protheus.ch" por #include "tlpp-core.th" e adicione Namespace empresa.comercial.',
          'Adicione "as Numeric" nos parâmetros, no retorno da User Function e na variável Local.',
          'Substitua IIF(...) por If nBruto > 0 ... EndIf.',
        ],
        validationRules: {
          requiredPatterns: [
            {
              id: 'req-tlpp-core',
              label: 'Include #include "tlpp-core.th"',
              pattern: '^\\s*#include\\s+"tlpp-core\\.th"',
              flags: 'm',
              hint: 'Use #include "tlpp-core.th" no topo.',
            },
            {
              id: 'req-namespace',
              label: 'Declaração de Namespace',
              pattern: '^\\s*Namespace\\s+[a-z0-9_.]+',
              flags: 'im',
              hint: 'Declare um Namespace (ex: Namespace empresa.comercial).',
            },
            {
              id: 'req-typing',
              label: 'Tipagem forte TLPP (as Numeric)',
              pattern: 'as\\s+Numeric',
              flags: 'i',
              hint: 'Tipifique parâmetros, Local e retorno com "as Numeric".',
            },
          ],
          forbiddenPatterns: [
            {
              id: 'forb-protheusch',
              label: 'Remover protheus.ch obsoleto',
              pattern: 'protheus\\.ch',
              flags: 'i',
              hint: 'Remova protheus.ch e use tlpp-core.th.',
            },
            {
              id: 'forb-iif',
              label: 'Sem IIF() inline (CA4000)',
              pattern: '\\bIIF\\s*\\(',
              flags: 'i',
              hint: 'Substitua IIF por If/EndIf.',
            },
          ],
          requireBalancedBlocks: true,
          enforceSonarRules: true,
        },
      },
    },
    {
      id: 17,
      slug: 'r6-poo-try-catch',
      topicOrder: 2,
      title: 'POO em TLPP, LongNameClass, Try-Catch e JSON Inline',
      language: 'tlpp',
      estimatedMinutes: 6,
      summary:
        'Domine classes TLPP com modificadores de acesso, tratamento moderno de erros com Try-Catch e construção enxuta de JSON.',
      tags: ['Class', 'LongNameClass', 'Try-Catch', 'JSON Inline', 'CA3002', 'BG1200'],
      readingCards: [
        {
          id: 'r6-t2-c1',
          title: 'Classes TLPP e Herança de LongNameClass',
          body: 'Em TLPP, declare Public/Private/Protected na definição da classe, mas NUNCA repita "Public Method" na implementação fora da Class — lá escreva apenas "Method ... Class ...". E atenção à CA3002: herde de LongNameClass (não LongClassName).',
          codeExample:
            'Class PedidoService From LongNameClass\n  Public Method new() Constructor\n  Public Method validar(cCodigo as Character) as Logical\nEndClass\n\nMethod new() Class PedidoService\nReturn Self',
        },
        {
          id: 'r6-t2-c2',
          title: 'Try-Catch no Lugar de ErrorBlock',
          body: 'ErrorBlock({|e| ...}) é legado (BG1200). Em TLPP use Try ... Catch oErr ... EndTry para capturar exceções de forma legível, inclusive erros disparados por rotinas AdvPL antigas.',
        },
        {
          id: 'r6-t2-c3',
          title: 'JSON Inline em TLPP',
          body: 'Você pode montar objetos Json diretamente com chaves e ponto-e-vírgula de continuação de linha sem dezenas de chamadas jObj["chave"] := valor.',
          codeExample:
            'Local jPayload := { ; \n  "status": "ok", ; \n  "total": 10 ; \n} as Json',
        },
      ],
      questions: [
        {
          id: 33,
          questionOrder: 1,
          prompt:
            'Qual é um erro clássico de compilação ao implementar um método de classe em TLPP?',
          options: [
            'Colocar Public Method na assinatura dentro de Class ... EndClass',
            'Repetir "Public Method" ou "Static Method" na implementação do método fora da classe',
            'Herdar de LongNameClass',
            'Retornar Self no método New()',
          ],
          correctIndex: 1,
          explanation:
            'Modificadores como Public/Private/Protected só existem dentro da declaração Class ... EndClass; a implementação fora dela usa apenas "Method nome() Class MinhaClasse".',
        },
        {
          id: 34,
          questionOrder: 2,
          prompt:
            'Qual estrutura substitui ErrorBlock({...}) para tratamento moderno de exceções em TLPP (BG1200)?',
          options: [
            'Begin Sequence / Recover',
            'Try / Catch / EndTry',
            'OnError / Resume',
            'StaticCall(Error)',
          ],
          correctIndex: 1,
          explanation:
            'Try ... Catch ... EndTry é o mecanismo nativo estruturado de exceções do TLPP.',
        },
        {
          id: 53,
          questionOrder: 3,
          prompt: 'Para corrigir a regra SonarQube CA3002, de qual classe base uma classe TLPP com nome longo deve herdar?',
          options: ['LongClassName', 'LongNameClass', 'FWFormModel', 'BaseObject'],
          correctIndex: 1,
          explanation: 'O nome correto da classe base no framework TOTVS é LongNameClass (não LongClassName).',
        },
      ],
      exercise: {
        id: 17,
        title: 'Classe TLPP Limpa com Try-Catch e LongNameClass',
        language: 'tlpp',
        fileExtension: '.tlpp',
        instructions: [
          'Corrija a herança incorreta "LongClassName" para "LongNameClass" (CA3002).',
          'Remova o modificador "Public" da implementação do método fora do bloco Class ... EndClass.',
          'Substitua ErrorBlock por Try ... Catch oErro ... EndTry dentro do método executar().',
        ],
        starterCode:
          '#include "tlpp-core.th"\n\nNamespace empresa.servicos\n\nClass ClienteService From LongClassName\n  Public Method new() Constructor\n  Public Method executar() as Logical\nEndClass\n\nPublic Method new() Class ClienteService\nReturn Self\n\nMethod executar() Class ClienteService\n  Local bOld := ErrorBlock({|e| Break(e) })\nReturn .T.\n',
        solutionCode:
          '#include "tlpp-core.th"\n\nNamespace empresa.servicos\n\nClass ClienteService From LongNameClass\n  Public Method new() Constructor\n  Public Method executar() as Logical\nEndClass\n\nMethod new() Class ClienteService\nReturn Self\n\nMethod executar() Class ClienteService\n  Local lOk := .T. as Logical\n  Local oErro as Object\n\n  Try\n    lOk := .T.\n  Catch oErro\n    FWLogMsg("ERROR", , "ClienteService", , , , oErro:Description)\n    lOk := .F.\n  EndTry\nReturn lOk\n',
        hints: [
          'Na linha Class ClienteService From ..., troque LongClassName por LongNameClass.',
          'Na implementação de new(), troque "Public Method new()" por "Method new()".',
          'Troque ErrorBlock(...) por um bloco Try ... Catch oErro ... EndTry.',
        ],
        validationRules: {
          requiredPatterns: [
            {
              id: 'req-longname',
              label: 'Herança correta de LongNameClass (CA3002)',
              pattern: 'From\\s+LongNameClass',
              flags: 'i',
              hint: 'Use From LongNameClass (não LongClassName).',
            },
            {
              id: 'req-trycatch',
              label: 'Tratamento com Try ... Catch ... EndTry',
              pattern: '\\bTry\\b[\\s\\S]*\\bCatch\\b[\\s\\S]*\\bEndTry\\b',
              flags: 'i',
              hint: 'Substitua ErrorBlock por Try ... Catch ... EndTry.',
            },
          ],
          forbiddenPatterns: [
            {
              id: 'forb-longclassname',
              label: 'Remover LongClassName incorreto',
              pattern: '\\bLongClassName\\b',
              flags: 'i',
              hint: 'Substitua LongClassName por LongNameClass.',
            },
            {
              id: 'forb-errorblock',
              label: 'Remover ErrorBlock legado (BG1200)',
              pattern: '\\bErrorBlock\\s*\\(',
              flags: 'i',
              hint: 'Remova ErrorBlock() e use Try-Catch.',
            },
            {
              id: 'forb-public-impl',
              label: 'Sem modificador Public na implementação de Method ... Class',
              pattern: 'Public\\s+Method\\s+\\w+\\s*\\([^)]*\\)\\s+Class\\s+',
              flags: 'i',
              hint: 'Remova "Public" antes de "Method ... Class ...".',
            },
          ],
          requireBalancedBlocks: true,
          enforceSonarRules: true,
        },
      },
    },
    {
      id: 18,
      slug: 'r6-rest-tlpp-fwrest',
      topicOrder: 3,
      title: 'APIs REST em TLPP (@Get/@Post + oRest) e Cliente FWRest',
      language: 'tlpp',
      estimatedMinutes: 6,
      summary:
        'Exponha APIs modernas com anotações REST e consuma serviços externos com FWRest seguindo os padrões TOTVS TTALK.',
      tags: ['@Get', '@Post', 'oRest', 'FWRest', 'BG1000', 'REST'],
      readingCards: [
        {
          id: 'r6-t3-c1',
          title: 'Expondo Endpoints REST com Anotações TLPP',
          body: 'Em vez do antigo WsRESTful, no TLPP você decora a função com @Get("/api/v1/clientes") ou @Post(...) e usa o objeto global oRest para ler path/query/body e devolver status e JSON.',
          codeExample:
            '@Get("/api/v1/clientes/:id")\nUser Function getClientePorId() as Logical\n  Local jPath := oRest:getPathParamsRequest() as Json\n  Local jResp := {"id": jPath["id"]} as Json\n  oRest:setKeyHeaderResponse("Content-Type", "application/json")\nReturn oRest:setStatusResponse(200, jResp:toJson())',
        },
        {
          id: 'r6-t3-c2',
          title: 'Regra Crítica em Serviços REST (BG1000)',
          body: 'Nunca chame RpcSetEnv() ou RpcSetType() dentro de endpoints REST ou SOAP (SonarQube BG1000). A preparação de empresa/filial do serviço é configurada no PrepareIn do appserver.ini.',
        },
        {
          id: 'r6-t3-c3',
          title: 'Consumindo APIs Externas com FWRest',
          body: 'Para chamar APIs externas a partir do Protheus, use FWRest():New(cBaseUrl), configure SetPath(), monte headers {"Content-Type: application/json"}, chame :Get(aHead) ou :Post(aHead) e leia GetResult() / GetHTTPCode().',
          tip: 'Sempre envolva chamadas FWRest em Try-Catch e registre falhas via FWLogMsg() sem jamais logar tokens ou senhas.',
        },
      ],
      questions: [
        {
          id: 35,
          questionOrder: 1,
          prompt:
            'Dentro de um endpoint REST em TLPP anotado com @Get, qual objeto global usamos para ler parâmetros de rota e definir o status HTTP da resposta?',
          options: ['oExec', 'oRest', 'oModel', 'oExcel'],
          correctIndex: 1,
          explanation:
            'O objeto global oRest fornece getPathParamsRequest(), getQueryRequest(), getBodyRequest(), setStatusResponse() e setKeyHeaderResponse().',
        },
        {
          id: 36,
          questionOrder: 2,
          prompt:
            'Por que NÃO devemos chamar RpcSetEnv() dentro de uma função de endpoint REST no Protheus (regra BG1000)?',
          options: [
            'Porque o servidor REST já gerencia o contexto de ambiente via PrepareIn no appserver.ini',
            'Porque RpcSetEnv() apaga registros do RPO',
            'Porque só funciona para endpoints DELETE',
            'Porque o objeto oRest desativa o banco SQL',
          ],
          correctIndex: 0,
          explanation:
            'RpcSetEnv() em serviços REST/SOAP quebra o gerenciamento de pool/threads do servidor; o ambiente deve vir do PrepareIn.',
        },
        {
          id: 54,
          questionOrder: 3,
          prompt: 'Como definimos o cabeçalho HTTP Content-Type na resposta de um endpoint REST em TLPP?',
          options: [
            'oRest:setKeyHeaderResponse("Content-Type", "application/json")',
            'ConOut("Content-Type: application/json")',
            'RpcSetType(3)',
            'DbSelectArea("REST")',
          ],
          correctIndex: 0,
          explanation: 'oRest:setKeyHeaderResponse() adiciona cabeçalhos HTTP na resposta antes de oRest:setStatusResponse().',
        },
      ],
      exercise: {
        id: 18,
        title: 'Endpoint REST TLPP Seguro com @Get e oRest',
        language: 'tlpp',
        fileExtension: '.tlpp',
        instructions: [
          'Inclua #include "tlpp-core.th" e #include "tlpp-rest.th" (ou "tlpp-core.th") e um Namespace.',
          'Anote a função com @Get("/api/v1/saude") e remova qualquer chamada a RpcSetEnv() (BG1000).',
          'Configure o header "Content-Type" com oRest:setKeyHeaderResponse e retorne oRest:setStatusResponse(200, ...).',
        ],
        starterCode:
          '#include "tlpp-core.th"\n\nNamespace empresa.api\n\n@Get("/api/v1/saude")\nUser Function getSaudeApi() as Logical\n  RpcSetEnv("99", "01")\n  // Retorne JSON status 200 usando oRest\nReturn .T.\n',
        solutionCode:
          '#include "tlpp-core.th"\n\nNamespace empresa.api\n\n@Get("/api/v1/saude")\nUser Function getSaudeApi() as Logical\n  Local jBody := {"status": "ativo", "servico": "tlpp-rest"} as Json\n\n  oRest:setKeyHeaderResponse("Content-Type", "application/json")\nReturn oRest:setStatusResponse(200, jBody:toJson())\n',
        hints: [
          'Remova a chamada RpcSetEnv("99", "01") imediatamente (regra BG1000).',
          'Defina o cabeçalho Content-Type via oRest:setKeyHeaderResponse("Content-Type", "application/json").',
          'Retorne oRest:setStatusResponse(200, jBody:toJson()).',
        ],
        validationRules: {
          requiredPatterns: [
            {
              id: 'req-get-anno',
              label: 'Anotação @Get em endpoint TLPP',
              pattern: '@Get\\s*\\(',
              flags: 'i',
              hint: 'Mantenha a anotação @Get("/api/v1/saude").',
            },
            {
              id: 'req-orest-status',
              label: 'Resposta HTTP com oRest:setStatusResponse',
              pattern: 'oRest\\s*:\\s*setStatusResponse\\s*\\(',
              flags: 'i',
              hint: 'Use oRest:setStatusResponse(200, ...).',
            },
          ],
          forbiddenPatterns: [
            {
              id: 'forb-rpcsetenv',
              label: 'Proibido RpcSetEnv em serviço REST (BG1000)',
              pattern: '\\b(RpcSetEnv|RpcSetType)\\s*\\(',
              flags: 'i',
              hint: 'Remova RpcSetEnv/RpcSetType; use PrepareIn no appserver.ini.',
            },
          ],
          requireBalancedBlocks: true,
          enforceSonarRules: true,
        },
      },
    },
  ],
};
