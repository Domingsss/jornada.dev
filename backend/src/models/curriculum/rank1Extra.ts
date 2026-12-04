import type { TopicDefinition } from './types.js';

// Aulas adicionais do Rank 1 — Ferro: Funções Essenciais (Strings, Conversões e Datas)
export const rank1ExtraTopics: TopicDefinition[] = [
  {
    id: 19,
    slug: 'r1-funcoes-texto-strings',
    topicOrder: 4,
    title: 'Funções de Texto e Strings (AllTrim, SubStr, StrTran, At, PadR)',
    language: 'advpl',
    estimatedMinutes: 6,
    summary:
      'Limpe espaços, corte prefixos, substitua caracteres e alinhe campos do tamanho do dicionário.',
    tags: ['AllTrim', 'Upper', 'Lower', 'SubStr', 'StrTran', 'At', 'PadR', 'Len'],
    readingCards: [
      {
        id: 'r1-t4-c1',
        title: 'Limpando e Padronizando Texto',
        body: 'Campos do Protheus vêm com espaços à direita preenchidos até o tamanho do SX3. Use AllTrim() para remover espaços nas pontas e Upper() ou Lower() para padronizar maiúsculas/minúsculas.',
        codeExample:
          'Local cBruto := "  cliente vip  "\nLocal cLimpo := Upper(AllTrim(cBruto)) // "CLIENTE VIP"',
      },
      {
        id: 'r1-t4-c2',
        title: 'Cortando e Substituindo com SubStr e StrTran',
        body: 'SubStr(cTexto, nInicio, nQtd) extrai um pedaço da string (em AdvPL a primeira posição é 1). StrTran(cTexto, cBusca, cNovo) troca trechos, ótimo para limpar máscaras de CNPJ/CPF.',
        codeExample:
          'Local cCnpj := "12.345.678/0001-99"\ncCnpj := StrTran(StrTran(StrTran(cCnpj, ".", ""), "/", ""), "-", "")\nLocal cRaiz := SubStr(cCnpj, 1, 8) // "12345678"',
      },
      {
        id: 'r1-t4-c3',
        title: 'Localizando Posição e Preenchendo Tamanho Fixo',
        body: 'At("@", cEmail) devolve a posição do caractere (ou 0 se não encontrar). Já PadR(cChave, nTam) completa com espaços à direita até o tamanho exato da chave no DbSeek().',
        tip: 'Quando montar chaves compostas para DbSeek(), use PadR(cCodigo, TamSX3("A1_COD")[1]) para evitar falha por tamanho diferente.',
      },
    ],
    questions: [
      {
        id: 55,
        questionOrder: 1,
        prompt: 'Em AdvPL, o que retorna a expressão SubStr("PROTHEUS", 4, 3)?',
        options: ['"PRO"', '"THE"', '"OTH"', '"EUS"'],
        correctIndex: 1,
        explanation: 'A contagem começa em 1 (P=1, R=2, O=3, T=4), então a partir da posição 4 pega 3 letras: "THE".',
      },
      {
        id: 56,
        questionOrder: 2,
        prompt: 'Qual função usamos para remover pontos e traços de uma string de CPF/CNPJ?',
        options: ['AllTrim()', 'StrTran()', 'PadR()', 'At()'],
        correctIndex: 1,
        explanation: 'StrTran(cTexto, cAntigo, cNovo) substitui ocorrências dentro da string; AllTrim() remove apenas espaços nas extremidades.',
      },
      {
        id: 57,
        questionOrder: 3,
        prompt: 'Qual é o valor retornado por At("@", "sem-arroba.com") em AdvPL?',
        options: ['-1', '0', 'Nil', '.F.'],
        correctIndex: 1,
        explanation: 'At() retorna a posição inicial (1-based) quando encontra e 0 quando a substring não existe.',
      },
    ],
    exercise: {
      id: 19,
      title: 'Normalizando Documento e Prefixo com Funções de String',
      language: 'advpl',
      fileExtension: '.prw',
      instructions: [
        'Limpe espaços de cEntrada usando AllTrim() e converta para maiúsculo com Upper().',
        'Remova os traços "-" usando StrTran(..., "-", "").',
        'Extraia os 4 primeiros caracteres com SubStr(..., 1, 4) em Local cPrefixo.',
      ],
      starterCode:
        '#include "totvs.ch"\n\nUser Function R1STR01(cEntrada)\n  Local cLimpo := ""\n  Local cPrefixo := ""\n  // Normalize cEntrada e extraia os 4 primeiros caracteres\nReturn cPrefixo\n',
      solutionCode:
        '#include "totvs.ch"\n\nUser Function R1STR01(cEntrada)\n  Local cLimpo := Upper(AllTrim(cEntrada))\n  Local cPrefixo := ""\n\n  cLimpo := StrTran(cLimpo, "-", "")\n  cPrefixo := SubStr(cLimpo, 1, 4)\nReturn cPrefixo\n',
      hints: [
        'Combine Upper(AllTrim(cEntrada)) para remover espaços e deixar em maiúsculo.',
        'Use StrTran(cLimpo, "-", "") para remover os hifens.',
        'Use SubStr(cLimpo, 1, 4) para extrair os 4 primeiros caracteres.',
      ],
      validationRules: {
        requiredPatterns: [
          {
            id: 'req-alltrim-upper',
            label: 'Limpeza com AllTrim() e Upper()',
            pattern: 'AllTrim\\s*\\([\\s\\S]*Upper\\s*\\(|Upper\\s*\\([\\s\\S]*AllTrim\\s*\\(',
            flags: 'i',
            hint: 'Use Upper(AllTrim(cEntrada)) para limpar e padronizar.',
          },
          {
            id: 'req-strtran',
            label: 'Remoção de caracteres com StrTran()',
            pattern: 'StrTran\\s*\\(',
            flags: 'i',
            hint: 'Use StrTran() para remover "-".',
          },
          {
            id: 'req-substr',
            label: 'Extração com SubStr(..., 1, 4)',
            pattern: 'SubStr\\s*\\(',
            flags: 'i',
            hint: 'Use SubStr(cLimpo, 1, 4) para pegar os 4 primeiros caracteres.',
          },
        ],
        requireBalancedBlocks: true,
        enforceSonarRules: true,
      },
    },
  },
  {
    id: 20,
    slug: 'r1-funcoes-conversao-numeros',
    topicOrder: 5,
    title: 'Conversões, Números e Checagens (cValToChar, Val, StrZero, Round, ValType)',
    language: 'advpl',
    estimatedMinutes: 6,
    summary:
      'Converta entre texto e número sem erro de tipo, preencha zeros à esquerda e valide variáveis com segurança.',
    tags: ['cValToChar', 'Val', 'StrZero', 'Round', 'Transform', 'Empty', 'ValType'],
    readingCards: [
      {
        id: 'r1-t5-c1',
        title: 'Convertendo Texto ↔ Número',
        body: 'AdvPL não concatena string + número com "+": primeiro converta o número com cValToChar(nValor) ou StrZero(nNum, nTam). Para transformar texto em número, use Val(cNumero).',
        codeExample:
          'Local nItem := 7\nLocal cCodigo := StrZero(nItem, 4)    // "0007"\nLocal cTexto  := "Item: " + cValToChar(nItem)\nLocal nTotal  := Val("125.50")        // 125.5',
      },
      {
        id: 'r1-t5-c2',
        title: 'Arredondamento e Máscaras',
        body: 'Round(nValor, 2) arredonda casas decimais em cálculos financeiros (evite NoRound quando precisar de arredondamento padrão). Transform(nValor, "@E 999,999.99") formata valores para exibição.',
      },
      {
        id: 'r1-t5-c3',
        title: 'ValType() e Empty() antes de operar',
        body: 'Antes de somar ou cortar uma variável recebida por parâmetro, confira seu tipo com ValType(xVar) ("C", "N", "L", "D", "A", "O", "U") e se está vazia com Empty(xVar).',
        tip: 'ValType(x) retorna "U" quando o valor é Nil.',
      },
    ],
    questions: [
      {
        id: 58,
        questionOrder: 1,
        prompt: 'Qual expressão gera a string "00012" a partir do número 12?',
        options: ['cValToChar(12, 5)', 'StrZero(12, 5)', 'PadR(12, 5)', 'Val("00012")'],
        correctIndex: 1,
        explanation: 'StrZero(nNumero, nTamanho) converte para string preenchendo zeros à esquerda até completar nTamanho.',
      },
      {
        id: 59,
        questionOrder: 2,
        prompt: 'O que retorna ValType(xParam) quando o parâmetro xParam não foi passado (está Nil)?',
        options: ['"N"', '"U"', '"L"', '""'],
        correctIndex: 1,
        explanation: 'ValType() retorna "U" (Undefined) para Nil, "C" para Caractere, "N" para Numérico, "D" para Data, "L" para Lógico e "A" para Array.',
      },
      {
        id: 60,
        questionOrder: 3,
        prompt: 'Por que "Total: " + 100 gera erro de tipo (type mismatch) em AdvPL se não convertermos 100?',
        options: [
          'Porque o operador + exige os dois lados do mesmo tipo',
          'Porque 100 excede o limite de 10 dígitos',
          'Porque strings só aceitam aspas simples',
          'Porque falta o #include "tlpp-core.th"',
        ],
        correctIndex: 0,
        explanation: 'Em AdvPL é obrigatório converter o número com cValToChar(100) ou AllTrim(Str(100)) antes de concatenar com string.',
      },
    ],
    exercise: {
      id: 20,
      title: 'Formatando Código com StrZero e Calculando com Round',
      language: 'advpl',
      fileExtension: '.prw',
      instructions: [
        'Verifique se cValorTexto é caractere válido usando ValType(cValorTexto) == "C" e !Empty(cValorTexto).',
        'Converta cValorTexto para número usando Val() e arredonde para 2 casas com Round(..., 2).',
        'Gere o código sequencial de 6 dígitos com StrZero(nSeq, 6) e retorne uma mensagem usando cValToChar().',
      ],
      starterCode:
        '#include "totvs.ch"\n\nUser Function R1NUM01(nSeq, cValorTexto)\n  Local cCodigo := ""\n  Local nValor := 0\n  // Valide, converta e formate\nReturn ""\n',
      solutionCode:
        '#include "totvs.ch"\n\nUser Function R1NUM01(nSeq, cValorTexto)\n  Local cCodigo := StrZero(nSeq, 6)\n  Local nValor := 0\n\n  If ValType(cValorTexto) == "C" .And. !Empty(cValorTexto)\n    nValor := Round(Val(cValorTexto), 2)\n  EndIf\nReturn cCodigo + " - " + cValToChar(nValor)\n',
      hints: [
        'Use StrZero(nSeq, 6) para gerar os 6 dígitos com zeros à esquerda.',
        'Valide com If ValType(cValorTexto) == "C" .And. !Empty(cValorTexto).',
        'Converta com Round(Val(cValorTexto), 2) e retorne usando cValToChar(nValor).',
      ],
      validationRules: {
        requiredPatterns: [
          {
            id: 'req-strzero',
            label: 'Formatação com StrZero()',
            pattern: 'StrZero\\s*\\(',
            flags: 'i',
            hint: 'Use StrZero(nSeq, 6).',
          },
          {
            id: 'req-valtype',
            label: 'Checagem segura com ValType() e Empty()',
            pattern: 'ValType\\s*\\([\\s\\S]*Empty\\s*\\(',
            flags: 'i',
            hint: 'Valide com ValType(cValorTexto) == "C" e !Empty(cValorTexto).',
          },
          {
            id: 'req-round-val',
            label: 'Conversão com Val() e arredondamento Round()',
            pattern: 'Round\\s*\\([\\s\\S]*Val\\s*\\(',
            flags: 'i',
            hint: 'Use Round(Val(cValorTexto), 2).',
          },
          {
            id: 'req-cvaltochar',
            label: 'Conversão para exibição com cValToChar()',
            pattern: 'cValToChar\\s*\\(',
            flags: 'i',
            hint: 'Converta o número com cValToChar(nValor) ao concatenar.',
          },
        ],
        requireBalancedBlocks: true,
        enforceSonarRules: true,
      },
    },
  },
  {
    id: 21,
    slug: 'r1-funcoes-datas',
    topicOrder: 6,
    title: 'Funções de Data (Date, DToS, SToD, DToC, DaySum, DateDiffDay)',
    language: 'advpl',
    estimatedMinutes: 5,
    summary:
      'Manipule datas do banco (AAAAMMDD), some dias/meses e calcule vencimentos sem erros de formato.',
    tags: ['Date', 'DToS', 'SToD', 'DToC', 'CToD', 'DaySum', 'MonthSum', 'DateDiffDay'],
    readingCards: [
      {
        id: 'r1-t6-c1',
        title: 'Os Três Formatos de Data no Protheus',
        body: 'No código AdvPL uma variável Date é nativa. Para exibir na tela usamos DToC(dData) ("03/12/2026"); para gravar ou comparar com colunas SQL do Protheus usamos DToS(dData) ("20261203").',
        codeExample:
          'Local dHoje := Date()\nLocal cTela := DToC(dHoje) // Ex: "03/12/2026"\nLocal cSql  := DToS(dHoje) // "20261203"',
      },
      {
        id: 'r1-t6-c2',
        title: 'Convertendo de Volta com SToD e CToD',
        body: 'Quando você lê um campo de data via SQL (query retorna string "20261203"), converta para Date com SToD(cSql). Evite CToD() sempre que possível pois depende do formato regional.',
      },
      {
        id: 'r1-t6-c3',
        title: 'Somando Dias, Meses e Calculando Diferenças',
        body: 'Use DaySum(dBase, nDias) para vencimentos, MonthSum(dBase, nMeses) para parcelas mensais e DateDiffDay(dIni, dFim) para obter quantos dias existem entre duas datas.',
        codeExample:
          'Local dVenc := DaySum(SToD("20261203"), 30)\nLocal nDias := DateDiffDay(Date(), dVenc)',
      },
    ],
    questions: [
      {
        id: 61,
        questionOrder: 1,
        prompt: 'Você fez uma consulta SQL no Protheus e o campo E1_VENCTO veio como "20261215". Qual função converte para Date?',
        options: ['DToS("20261215")', 'SToD("20261215")', 'DToC("20261215")', 'Val("20261215")'],
        correctIndex: 1,
        explanation: 'SToD() (String To Date) lê exatamente o padrão "AAAAMMDD" retornado pelas tabelas do Protheus.',
      },
      {
        id: 62,
        questionOrder: 2,
        prompt: 'Qual função soma 15 dias a uma variável dEmissao de forma idiomática no Protheus?',
        options: ['AddDays(dEmissao, 15)', 'DaySum(dEmissao, 15)', 'DToS(dEmissao, 15)', 'DateDiffDay(dEmissao, 15)'],
        correctIndex: 1,
        explanation: 'DaySum(dData, nDias) soma dias (e DaySub subtrai); MonthSum() soma meses.',
      },
      {
        id: 63,
        questionOrder: 3,
        prompt: 'Qual função devolve a data formatada para leitura humana em tela/relatório (ex.: "03/12/2026")?',
        options: ['DToS()', 'SToD()', 'DToC()', 'Time()'],
        correctIndex: 2,
        explanation: 'DToC() (Date To Character) formata com barras conforme o padrão visual da data.',
      },
    ],
    exercise: {
      id: 21,
      title: 'Calculando Novo Vencimento a Partir de Data SQL',
      language: 'advpl',
      fileExtension: '.prw',
      instructions: [
        'Converta o parâmetro cDataSql (ex: "20261203") para Date usando SToD(cDataSql).',
        'Some 30 dias usando DaySum(dBase, 30) para obter dVencimento.',
        'Retorne dVencimento convertido novamente para o formato do banco com DToS(dVencimento).',
      ],
      starterCode:
        '#include "totvs.ch"\n\nUser Function R1DAT01(cDataSql)\n  Local dBase := Date()\n  Local dVencimento := Date()\n  // Converta cDataSql, some 30 dias e devolva em AAAAMMDD\nReturn ""\n',
      solutionCode:
        '#include "totvs.ch"\n\nUser Function R1DAT01(cDataSql)\n  Local dBase := SToD(cDataSql)\n  Local dVencimento := DaySum(dBase, 30)\nReturn DToS(dVencimento)\n',
      hints: [
        'Substitua Date() por SToD(cDataSql) em dBase.',
        'Atribua DaySum(dBase, 30) para dVencimento.',
        'Finalize com Return DToS(dVencimento).',
      ],
      validationRules: {
        requiredPatterns: [
          {
            id: 'req-stod',
            label: 'Conversão String -> Date com SToD()',
            pattern: 'SToD\\s*\\(',
            flags: 'i',
            hint: 'Use SToD(cDataSql) para transformar "AAAAMMDD" em Date.',
          },
          {
            id: 'req-daysum',
            label: 'Soma de dias com DaySum()',
            pattern: 'DaySum\\s*\\(',
            flags: 'i',
            hint: 'Use DaySum(dBase, 30).',
          },
          {
            id: 'req-dtos',
            label: 'Retorno no padrão SQL com DToS()',
            pattern: 'DToS\\s*\\(',
            flags: 'i',
            hint: 'Retorne DToS(dVencimento).',
          },
        ],
        requireBalancedBlocks: true,
        enforceSonarRules: true,
      },
    },
  },
];
