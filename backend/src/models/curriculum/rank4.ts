import type { RankDefinition } from './types.js';

// Rank 4 — Ouro: SQL Otimizado, Segurança e Pontos de Entrada
export const rank4: RankDefinition = {
  id: 4,
  slug: 'rank-4-ouro',
  rankOrder: 4,
  title: 'Rank 4 — Ouro',
  badge: 'Pleno',
  subtitle: 'SQL Otimizado no Protheus, Segurança e Pontos de Entrada',
  description:
    'Consultas seguras com FWExecStatement, prevenção de gargalos em loops e customização limpa com Pontos de Entrada.',
  topics: [
    {
      id: 10,
      slug: 'r4-sql-protheus',
      topicOrder: 1,
      title: 'Regras de Ouro de SQL no Protheus (D_E_L_E_T_, Filial e ChangeQuery)',
      language: 'ambos',
      estimatedMinutes: 6,
      summary:
        'Como escrever queries compatíveis com SQL Server, PostgreSQL e Oracle sem trazer registros excluídos ou de outras filiais.',
      tags: ['D_E_L_E_T_', 'xFilial', 'RetSqlName', 'ChangeQuery', 'SQL'],
      readingCards: [
        {
          id: 'r4-t1-c1',
          title: 'Filtros Obrigatórios em Toda Tabela',
          body: 'O Protheus faz exclusão lógica com D_E_L_E_T_ = " " (espaço) e separa dados por filial (ex: A1_FILIAL). Esquecer qualquer um dos dois traz registros apagados ou vaza dados entre filiais.',
          codeExample:
            "SELECT A1_COD, A1_NOME\nFROM SA1010 SA1\nWHERE SA1.D_E_L_E_T_ = ' '\n  AND SA1.A1_FILIAL = ?",
        },
        {
          id: 'r4-t1-c2',
          title: 'RetSqlName e xFilial Dinâmicos',
          body: 'Nunca escreva o nome físico "SA1010" nem filial "01" direto na query. Use RetSqlName("SA1") para o nome da tabela e xFilial("SA1") para respeitar o compartilhamento do grupo/filial.',
          tip: 'Em JOINs com múltiplas tabelas, todas precisam de D_E_L_E_T_ = \' \' e filtro de filial.',
        },
        {
          id: 'r4-t1-c3',
          title: 'Compatibilidade Multi-Banco com ChangeQuery()',
          body: 'O Protheus roda em SQL Server, PostgreSQL e Oracle. Passar a string SQL por ChangeQuery() ajuda o DBAccess a adaptar funções e sintaxe entre esses dialetos antes da execução.',
        },
      ],
      questions: [
        {
          id: 19,
          questionOrder: 1,
          prompt:
            'No Protheus, quando um registro é excluído pelo usuário, como ele fica marcado no banco de dados SQL?',
          options: [
            'É apagado fisicamente imediatamente',
            'A coluna D_E_L_E_T_ recebe "*" (asterisco)',
            'A coluna D_E_L_E_T_ recebe "0"',
            'O campo R_E_C_N_O_ vira negativo',
          ],
          correctIndex: 1,
          explanation:
            'Registros ativos possuem D_E_L_E_T_ = \' \' (um espaço); registros excluídos recebem \'*\'.',
        },
        {
          id: 20,
          questionOrder: 2,
          prompt:
            'Qual par de funções garante que uma query funcione corretamente independente da empresa/filial logada?',
          options: [
            'GetEnvServer() e Upper()',
            'RetSqlName() e xFilial()',
            'DbSelectArea() e RecLock()',
            'ConOut() e StrZero()',
          ],
          correctIndex: 1,
          explanation:
            'RetSqlName() resolve o nome físico da tabela na empresa atual e xFilial() resolve a filial conforme o compartilhamento da SX2.',
        },
        {
          id: 46,
          questionOrder: 3,
          prompt: 'Para que serve passar a string SQL pela função ChangeQuery(cQuery) antes de abrir a consulta?',
          options: [
            'Para gravar automaticamente a tabela no RPO',
            'Para o DBAccess adaptar diferenças de dialeto entre SQL Server, PostgreSQL e Oracle',
            'Para remover o filtro D_E_L_E_T_ automaticamente',
            'Para criptografar a senha do banco',
          ],
          correctIndex: 1,
          explanation: 'ChangeQuery() traduz construções e funções para manter compatibilidade entre os bancos homologados pelo Protheus.',
        },
      ],
      exercise: {
        id: 10,
        title: 'Montando Query SQL Protheus com Filtros Obrigatórios',
        language: 'advpl',
        fileExtension: '.prw',
        instructions: [
          'Monte cQuery usando RetSqlName("SA1") em vez de nome fixo.',
          'Inclua obrigatoriamente A1_FILIAL = ? (ou xFilial("SA1")) e D_E_L_E_T_ = \' \'.',
          'Aplique ChangeQuery(cQuery) antes de usar na consulta.',
        ],
        starterCode:
          '#include "totvs.ch"\n\nUser Function R4SQL01()\n  Local cQuery := ""\n  cQuery := "SELECT A1_COD, A1_NOME FROM SA1010 "\nReturn cQuery\n',
        solutionCode:
          '#include "totvs.ch"\n\nUser Function R4SQL01()\n  Local cQuery := ""\n\n  cQuery := "SELECT A1_COD, A1_NOME "\n  cQuery += "FROM " + RetSqlName("SA1") + " SA1 "\n  cQuery += "WHERE SA1.A1_FILIAL = ? "\n  cQuery += "  AND SA1.D_E_L_E_T_ = \' \' "\n  cQuery := ChangeQuery(cQuery)\nReturn cQuery\n',
        hints: [
          'Troque "SA1010" por " + RetSqlName("SA1") + " SA1.',
          'Adicione WHERE SA1.A1_FILIAL = ? AND SA1.D_E_L_E_T_ = \' \'.',
          'Finalize passando cQuery por ChangeQuery(cQuery).',
        ],
        validationRules: {
          requiredPatterns: [
            {
              id: 'req-retsqlname',
              label: 'Nome dinâmico via RetSqlName("SA1")',
              pattern: 'RetSqlName\\s*\\(\\s*"SA1"\\s*\\)',
              flags: 'i',
              hint: 'Use RetSqlName("SA1") no FROM.',
            },
            {
              id: 'req-delete',
              label: 'Filtro obrigatório D_E_L_E_T_ = \' \'',
              pattern: "D_E_L_E_T_\\s*=\\s*'\\s'",
              flags: 'i',
              hint: "Adicione o filtro AND SA1.D_E_L_E_T_ = ' '.",
            },
            {
              id: 'req-filial',
              label: 'Filtro de filial A1_FILIAL',
              pattern: 'A1_FILIAL\\s*=',
              flags: 'i',
              hint: 'Adicione o filtro de filial A1_FILIAL.',
            },
            {
              id: 'req-changequery',
              label: 'Normalização multi-banco com ChangeQuery()',
              pattern: 'ChangeQuery\\s*\\(',
              flags: 'i',
              hint: 'Passe cQuery por ChangeQuery(cQuery).',
            },
          ],
          requireBalancedBlocks: true,
          enforceSonarRules: true,
        },
      },
    },
    {
      id: 11,
      slug: 'r4-seguranca-performance',
      topicOrder: 2,
      title: 'FWExecStatement, Prevenção de SQL Injection e Loops Rápidos',
      language: 'ambos',
      estimatedMinutes: 6,
      summary:
        'Evite vulnerabilidades críticas de SQL Injection (CA2050) e gargalos de performance dentro de loops e transações.',
      tags: ['FWExecStatement', 'SetString', 'SQL Injection', 'CA2050', 'CA1003', 'CA1002'],
      readingCards: [
        {
          id: 'r4-t2-c1',
          title: 'Parametrização com FWExecStatement',
          body: 'Concatenar variáveis de entrada direto no SQL abre brecha para SQL Injection (CA2050/CA2051). Use placeholders ? com FWExecStatement():New(cQuery) e SetString() / SetNumeric() / SetDate().',
          codeExample:
            'oExec := FWExecStatement():New(cQuery)\noExec:SetString(1, xFilial("SA1"))\noExec:SetString(2, cCodCliente)\ncAlias := oExec:OpenAlias()',
          tip: 'Ao finalizar, sempre feche (cAlias)->(DbCloseArea()) e chame oExec:Destroy().',
        },
        {
          id: 'r4-t2-c2',
          title: 'Nunca Chame APIs Pesadas Dentro de Loops (CA1003)',
          body: 'Chamar SuperGetMV(), GetMV(), ExistBlock(), AllUsers() ou Pergunte() dentro de While/For multiplica consultas desnecessárias ao banco/RPO. Leia uma única vez antes do laço.',
        },
        {
          id: 'r4-t2-c3',
          title: 'Transação Sem Tela (CA1002)',
          body: 'Nunca exiba MsgAlert(), MsgInfo(), MsgYesNo() ou Pergunte() dentro de Begin Transaction ... End Transaction. Enquanto o usuário não clica em OK, o banco mantém locks abertos travando outras telas.',
        },
      ],
      questions: [
        {
          id: 21,
          questionOrder: 1,
          prompt:
            'Qual classe do framework deve ser usada para executar SQL parametrizado prevenindo SQL Injection (CA2050)?',
          options: [
            'TCQuery com concatenação de +',
            'FWExecStatement():New() com ? e SetString()',
            'ConOut() com filtro SQL',
            'DbSelectArea() com filtro texto',
          ],
          correctIndex: 1,
          explanation:
            'FWExecStatement separa a estrutura SQL dos parâmetros (?) via SetString/SetNumeric/SetDate, bloqueando SQL Injection.',
        },
        {
          id: 22,
          questionOrder: 2,
          prompt:
            'Por que o SonarQube (CA1002) proíbe MsgAlert() ou MsgYesNo() dentro de Begin Transaction ... End Transaction?',
          options: [
            'Porque MsgAlert() só funciona em TLPP',
            'Porque uma interação humana pausa a execução mantendo locks abertos no banco de dados',
            'Porque transações não suportam variáveis Local',
            'Porque quebra o encoding CP1252',
          ],
          correctIndex: 1,
          explanation:
            'Aguardar resposta do usuário dentro de uma transação prende registros/tabelas no banco e causa deadlocks/lentidão.',
        },
        {
          id: 47,
          questionOrder: 3,
          prompt: 'O que deve ser feito ao terminar de ler o alias retornado por oExec:OpenAlias()?',
          options: [
            'Deixar o alias aberto para o Garbage Collector',
            'Fechar com (cAlias)->(DbCloseArea()) e liberar o objeto com oExec:Destroy()',
            'Chamar RecLock(cAlias, .F.)',
            'Reiniciar o AppServer',
          ],
          correctIndex: 1,
          explanation: 'Fechar a workarea temporária e destruir a instância FWExecStatement evita vazamento de cursores e memória.',
        },
      ],
      exercise: {
        id: 11,
        title: 'Corrigindo SQL Injection e SuperGetMV em Loop',
        language: 'advpl',
        fileExtension: '.prw',
        instructions: [
          'Substitua a concatenação de cCodCli na query por placeholder ? usando FWExecStatement():New(cQuery) e oExec:SetString(...).',
          'Mova a chamada SuperGetMV("MV_ESTADO", .F., "SP") para fora do laço While.',
          'Garanta (cAlias)->(DbCloseArea()) e oExec:Destroy() após o uso.',
        ],
        starterCode:
          '#include "totvs.ch"\n\nUser Function R4SEG01(cCodCli)\n  Local cQuery := "SELECT A1_NOME FROM " + RetSqlName("SA1") + " WHERE A1_COD = \'" + cCodCli + "\' AND D_E_L_E_T_ = \' \'"\n  Local cUf := ""\n  Local aRegs := {"001", "002"}\n  Local nI := 1\n  While nI <= Len(aRegs)\n    cUf := SuperGetMV("MV_ESTADO", .F., "SP")\n    nI++\n  EndDo\nReturn cUf\n',
        solutionCode:
          '#include "totvs.ch"\n\nUser Function R4SEG01(cCodCli)\n  Local cQuery := ""\n  Local cUf := SuperGetMV("MV_ESTADO", .F., "SP")\n  Local oExec := Nil\n  Local cAlias := ""\n\n  cQuery := "SELECT A1_NOME FROM " + RetSqlName("SA1") + " "\n  cQuery += "WHERE A1_FILIAL = ? AND A1_COD = ? AND D_E_L_E_T_ = \' \'"\n  cQuery := ChangeQuery(cQuery)\n\n  oExec := FWExecStatement():New(cQuery)\n  oExec:SetString(1, xFilial("SA1"))\n  oExec:SetString(2, cCodCli)\n  cAlias := oExec:OpenAlias()\n  (cAlias)->(DbCloseArea())\n  oExec:Destroy()\nReturn cUf\n',
        hints: [
          'Tire SuperGetMV("MV_ESTADO", .F., "SP") de dentro do While e inicialize Local cUf antes.',
          'Troque \'" + cCodCli + "\' por ? e use oExec := FWExecStatement():New(cQuery) + oExec:SetString(...).',
          'Lembre de fechar cAlias com (cAlias)->(DbCloseArea()) e chamar oExec:Destroy().',
        ],
        validationRules: {
          requiredPatterns: [
            {
              id: 'req-fwexec',
              label: 'Uso de FWExecStatement parametrizado',
              pattern: 'FWExecStatement\\s*\\(\\s*\\)\\s*:\\s*New\\s*\\([\\s\\S]*SetString\\s*\\(',
              flags: 'i',
              hint: 'Instancie FWExecStatement():New(cQuery) e passe parâmetros via SetString().',
            },
            {
              id: 'req-cleanup',
              label: 'Liberação de recursos (DbCloseArea e Destroy)',
              pattern: 'DbCloseArea\\s*\\([\\s\\S]*Destroy\\s*\\(',
              flags: 'i',
              hint: 'Feche o alias com DbCloseArea() e destrua oExec:Destroy().',
            },
          ],
          forbiddenPatterns: [
            {
              id: 'forb-concat-sql',
              label: 'Sem concatenação direta de variável na string SQL',
              pattern: "A1_COD\\s*=\\s*'\"\\s*\\+",
              flags: 'i',
              hint: 'Não concatene cCodCli no SQL; use placeholder ?.',
            },
          ],
          requireBalancedBlocks: true,
          enforceSonarRules: true,
        },
      },
    },
    {
      id: 12,
      slug: 'r4-pontos-de-entrada',
      topicOrder: 3,
      title: 'Pontos de Entrada: PARAMIXB, Nomeação e Programação Defensiva',
      language: 'tlpp',
      estimatedMinutes: 6,
      summary:
        'Como estender rotinas padrão TOTVS sem alterar o fonte original — seguindo as regras obrigatórias da skill de Entry Points.',
      tags: ['Ponto de Entrada', 'PARAMIXB', 'ExistBlock', 'Try-Catch', 'A010TOK'],
      readingCards: [
        {
          id: 'r4-t3-c1',
          title: 'Como o Protheus Dispara um Ponto de Entrada',
          body: 'Rotinas padrão (como MATA410 ou MATA010) verificam ExistBlock("NOME_PE") em momentos estratégicos. Se você compilou User Function NOME_PE() no RPO, o ERP executa sua customização.',
        },
        {
          id: 'r4-t3-c2',
          title: 'Regra Crítica de Nomeação (Sem U_ e Sem Namespace)',
          body: 'Na declaração do Ponto de Entrada, NUNCA coloque o prefixo U_ (o compilador adiciona sozinho; escrever User Function U_MT410INC() faz o PE nunca disparar) e o arquivo deve ter o nome exato do PE (ex: MT410INC.tlpp).',
          codeExample:
            '// CORRETO (arquivo MT410INC.tlpp):\nUser Function MT410INC() as Logical\n// ERRADO — nunca faca isso:\n// User Function U_MT410INC()',
        },
        {
          id: 'r4-t3-c3',
          title: 'Defesa ao Ler PARAMIXB e Try-Catch',
          body: 'Parâmetros chegam no array Private PARAMIXB. Sempre cheque Type("PARAMIXB") == "A" e o tamanho Len(PARAMIXB) antes de ler posições, envolva em Try-Catch (em TLPP) e devolva um retorno seguro.',
        },
      ],
      questions: [
        {
          id: 23,
          questionOrder: 1,
          prompt:
            'Qual erro faz um Ponto de Entrada compilado no RPO simplesmente nunca ser executado pelo Protheus?',
          options: [
            'Usar #include "tlpp-core.th" no arquivo .tlpp',
            'Declarar User Function U_MT410INC() com o prefixo U_ na assinatura',
            'Validar Type("PARAMIXB") == "A"',
            'Usar Try-Catch no corpo da função',
          ],
          correctIndex: 1,
          explanation:
            'Nunca se deve incluir U_ na declaração de User Function; o Protheus resolve U_ automaticamente ao chamar ExistBlock("MT410INC").',
        },
        {
          id: 24,
          questionOrder: 2,
          prompt:
            'Qual verificação defensiva deve vir antes de acessar PARAMIXB[1] em um Ponto de Entrada?',
          options: [
            'SuperGetMV("PARAMIXB")',
            'Type("PARAMIXB") == "A" .And. Len(PARAMIXB) >= 1',
            'RecLock("PARAMIXB", .F.)',
            'DbSeek("PARAMIXB")',
          ],
          correctIndex: 1,
          explanation:
            'Validar Type("PARAMIXB") == "A" e Len(PARAMIXB) evita erro de runtime caso a rotina padrão dispare o PE sem parâmetros em algum cenário.',
        },
        {
          id: 48,
          questionOrder: 3,
          prompt: 'Qual deve ser o nome do arquivo de um Ponto de Entrada chamado MT410INC escrito em TLPP?',
          options: ['U_MT410INC.tlpp', 'MT410INC.tlpp', 'pe_mt410inc.prw', 'custom_mt410.tlpp'],
          correctIndex: 1,
          explanation: 'O arquivo deve seguir exatamente o nome do Ponto de Entrada em maiúsculo com extensão .tlpp (ou .prw), sem prefixos.',
        },
      ],
      exercise: {
        id: 12,
        title: 'Ponto de Entrada Defensivo em TLPP (A010TOK)',
        language: 'tlpp',
        fileExtension: '.tlpp',
        instructions: [
          'Inclua #include "tlpp-core.th" no topo do arquivo .tlpp.',
          'Declare User Function A010TOK() as Logical (sem prefixo U_).',
          'Valide Type("PARAMIXB") == "A" e envolva a regra em Try ... Catch ... EndTry retornando lRetorno.',
        ],
        starterCode:
          '#include "tlpp-core.th"\n\nUser Function U_A010TOK() as Logical\n  Local lRetorno := .T. as Logical\n  Local nOpc := PARAMIXB[1]\nReturn lRetorno\n',
        solutionCode:
          '#include "tlpp-core.th"\n\n/*/{Protheus.doc} A010TOK\nPonto de entrada de validacao na confirmacao do produto.\n@type user function\n@author Dev Protheus\n@since 03/12/2026\n@return logical, permite ou bloqueia a confirmacao\n/*/\nUser Function A010TOK() as Logical\n  Local lRetorno := .T. as Logical\n  Local oErro as Object\n\n  Try\n    If Type("PARAMIXB") == "A" .And. Len(PARAMIXB) >= 1\n      lRetorno := (PARAMIXB[1] > 0)\n    EndIf\n  Catch oErro\n    FWLogMsg("ERROR", , "A010TOK", , , , oErro:Description)\n    lRetorno := .T.\n  EndTry\nReturn lRetorno\n',
        hints: [
          'Remova o U_ de User Function U_A010TOK() para User Function A010TOK() as Logical.',
          'Proteja o acesso a PARAMIXB com If Type("PARAMIXB") == "A" .And. Len(PARAMIXB) >= 1.',
          'Envolva a lógica em Try ... Catch oErro ... EndTry.',
        ],
        validationRules: {
          requiredPatterns: [
            {
              id: 'req-tlpp-inc',
              label: 'Include #include "tlpp-core.th"',
              pattern: '^\\s*#include\\s+"tlpp-core\\.th"',
              flags: 'm',
              hint: 'Inclua #include "tlpp-core.th".',
            },
            {
              id: 'req-a010tok',
              label: 'Assinatura User Function A010TOK() sem U_',
              pattern: 'User\\s+Function\\s+A010TOK\\s*\\(',
              flags: 'i',
              hint: 'Declare User Function A010TOK() sem U_.',
            },
            {
              id: 'req-paramixb',
              label: 'Validação defensiva de PARAMIXB',
              pattern: 'Type\\s*\\(\\s*"PARAMIXB"\\s*\\)\\s*==\\s*"A"',
              flags: 'i',
              hint: 'Verifique Type("PARAMIXB") == "A".',
            },
            {
              id: 'req-trycatch',
              label: 'Tratamento de exceção com Try ... Catch ... EndTry',
              pattern: '\\bTry\\b[\\s\\S]*\\bCatch\\b[\\s\\S]*\\bEndTry\\b',
              flags: 'i',
              hint: 'Use Try ... Catch ... EndTry para tratar falhas.',
            },
          ],
          forbiddenPatterns: [
            {
              id: 'forb-uprefix',
              label: 'Proibido prefixo U_ na declaração da User Function',
              pattern: 'User\\s+Function\\s+U_',
              flags: 'i',
              hint: 'Remova o prefixo U_ da declaração da User Function.',
            },
          ],
          requireBalancedBlocks: true,
          enforceSonarRules: true,
        },
      },
    },
  ],
};
