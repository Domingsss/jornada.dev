import type { RankDefinition } from './types.js';

// Rank 1 — Ferro: Fundamentos do Protheus, AppServer, RPO e Compilação
export const rank1: RankDefinition = {
  id: 1,
  slug: 'rank-1-ferro',
  rankOrder: 1,
  title: 'Rank 1 — Ferro',
  badge: 'Iniciante',
  subtitle: 'Ecossistema Protheus, AppServer, RPO e Compilação',
  description:
    'Entenda como o TOTVS Protheus funciona por baixo dos panos antes de escrever suas primeiras rotinas.',
  topics: [
    {
      id: 1,
      slug: 'r1-ecossistema-protheus',
      topicOrder: 1,
      title: 'O Ecossistema Protheus e Tabelas de Negócio',
      language: 'ambos',
      estimatedMinutes: 4,
      summary:
        'Como módulos, rotinas padrão e tabelas de três letras se conectam no ERP TOTVS Protheus.',
      tags: ['MATA010', 'MATA410', 'SA1', 'SB1', 'SC5', 'SE1'],
      readingCards: [
        {
          id: 'r1-t1-c1',
          title: 'ERP Modular e Customizável',
          body: 'O TOTVS Protheus divide o negócio em módulos (Faturamento, Compras, Estoque, Financeiro). Cada tela padrão é uma rotina com nome próprio, como MATA010 (Produtos) ou MATA410 (Pedidos de Venda).',
          tip: 'Quando alguém pedir ajuste numa tela, descubra primeiro o nome da rotina pelo menu ou tecla Shift+F6.',
        },
        {
          id: 'r1-t1-c2',
          title: 'Aliases de Três Letras',
          body: 'As tabelas usam prefixos por domínio: SA (Clientes/Fornecedores), SB (Produtos/Saldos), SC (Pedidos), SD (Itens de Nota), SE (Financeiro) e SF (Cabeçalho de Nota).',
          codeExample:
            '// Exemplos de tabelas muito usadas no dia a dia\n// SA1 -> Clientes        | SB1 -> Produtos\n// SC5 -> Pedido de Venda | SE1 -> Contas a Receber',
          tip: 'Tabelas customizadas da empresa costumam começar com ZZ ou Z0..Z9.',
        },
        {
          id: 'r1-t1-c3',
          title: 'AdvPL vs TLPP no mesmo RPO',
          body: 'AdvPL é a linguagem clássica (extensão .prw) e TLPP é sua evolução moderna (extensão .tlpp) com tipagem, namespaces e Try-Catch. As duas convivem perfeitamente no mesmo ambiente.',
          tip: 'Você pode manter rotinas antigas em .prw enquanto escreve novas integrações em .tlpp.',
        },
      ],
      questions: [
        {
          id: 1,
          questionOrder: 1,
          prompt:
            'Qual tabela padrão do Protheus armazena o cadastro principal de Clientes?',
          options: ['SB1', 'SA1', 'SC5', 'SE1'],
          correctIndex: 1,
          explanation:
            'SA1 é a tabela de Clientes (prefixo SA). SB1 é Produtos, SC5 é Cabeçalho de Pedido de Venda e SE1 é Contas a Receber.',
        },
        {
          id: 2,
          questionOrder: 2,
          prompt:
            'Qual é a extensão obrigatória ao usar recursos exclusivos do TLPP (como #include "tlpp-core.th")?',
          options: ['.prw', '.prx', '.tlpp', '.ini'],
          correctIndex: 2,
          explanation:
            'Fontes que usam recursos exclusivos do TLPP devem ter extensão .tlpp; o compilador AdvPL ignora diretivas TLPP em arquivos .prw/.prx.',
        },
        {
          id: 37,
          questionOrder: 3,
          prompt: 'Qual prefixo de tabela normalmente identifica tabelas customizadas criadas para a empresa no Protheus?',
          options: ['SA1 a SA9', 'SX1 a SX9', 'ZZ1 a ZZZ (ou Z0..Z9)', 'SM0'],
          correctIndex: 2,
          explanation: 'Tabelas específicas do cliente/empresa usam prefixos Z* (como ZZ1, SZ1, ZA1) para não colidir com o padrão TOTVS.',
        },
      ],
      exercise: {
        id: 1,
        title: 'Mapeando um Comentário de Contexto Protheus',
        language: 'advpl',
        fileExtension: '.prw',
        instructions: [
          'Inclua a diretiva #include "totvs.ch" em letras minúsculas no topo.',
          'Crie uma User Function chamada R1ECO01() que retorne .T. ao final.',
          'Declare uma variável Local cTabela com o alias da tabela de Produtos ("SB1").',
        ],
        starterCode:
          '// Complete o fonte de consulta simples\nUser Function R1ECO01()\n  Local cTabela := ""\nReturn .T.\n',
        solutionCode:
          '#include "totvs.ch"\n\nUser Function R1ECO01()\n  Local cTabela := "SB1"\nReturn .T.\n',
        hints: [
          'Adicione #include "totvs.ch" na primeira linha, todo em minúsculo.',
          'Na linha da variável Local cTabela, atribua "SB1" (tabela de Produtos).',
          'Confira se a função começa com User Function R1ECO01() e termina com Return .T.',
        ],
        validationRules: {
          requiredPatterns: [
            {
              id: 'req-include',
              label: 'Include #include "totvs.ch" em minúsculo',
              pattern: '^\\s*#include\\s+"totvs\\.ch"',
              flags: 'm',
              hint: 'Adicione #include "totvs.ch" no topo do arquivo.',
            },
            {
              id: 'req-uf',
              label: 'Declaração de User Function R1ECO01',
              pattern: 'User\\s+Function\\s+R1ECO01\\s*\\(',
              flags: 'i',
              hint: 'Mantenha a assinatura User Function R1ECO01().',
            },
            {
              id: 'req-sb1',
              label: 'Atribuição da tabela de Produtos ("SB1")',
              pattern: 'cTabela\\s*:=\\s*"SB1"',
              flags: 'i',
              hint: 'Defina Local cTabela := "SB1".',
            },
          ],
          requireBalancedBlocks: true,
          enforceSonarRules: true,
        },
      },
    },
    {
      id: 2,
      slug: 'r1-arquitetura-appserver-rpo',
      topicOrder: 2,
      title: 'Arquitetura: SmartClient, AppServer, DBAccess e RPO',
      language: 'ambos',
      estimatedMinutes: 5,
      summary:
        'Entenda os quatro pilares que fazem qualquer tela ou API do Protheus rodar e salvar dados.',
      tags: ['SmartClient', 'AppServer', 'DBAccess', 'RPO', 'appserver.ini', 'FWLogMsg'],
      readingCards: [
        {
          id: 'r1-t2-c1',
          title: 'As 4 Camadas em Execução',
          body: 'O usuário abre o SmartClient (ou WebApp), que conversa com o AppServer. O AppServer executa seu código AdvPL/TLPP e pede os dados ao DBAccess, que por sua vez fala com o banco SQL.',
          tip: 'AdvPL nunca fala direto com o PostgreSQL/SQL Server: quem traduz os comandos de tabela é o DBAccess.',
        },
        {
          id: 'r1-t2-c2',
          title: 'O que é o AppServer e o appserver.ini',
          body: 'O AppServer é o motor de execução do ERP. Suas portas, ambientes (Environment), pasta de RPO e seções REST ficam configurados no arquivo appserver.ini.',
          codeExample:
            '; Trecho ilustrativo de ambiente no appserver.ini\n[P12_DEV]\nSourcePath=C:\\TOTVS\\apo\\dev\nRootPath=C:\\TOTVS\\protheus_data\nRPOCustom=C:\\TOTVS\\apo\\dev\\custom.rpo',
        },
        {
          id: 'r1-t2-c3',
          title: 'O que mora dentro do RPO',
          body: 'RPO (Repository of Programs and Objects) é o arquivo compilado com todas as rotinas padrão da TOTVS e as suas customizações. Código .prw/.tlpp só passa a valer depois de compilado para o RPO.',
          tip: 'Se você editou um fonte e nada mudou no sistema, verifique se compilou no Environment certo.',
        },
      ],
      questions: [
        {
          id: 3,
          questionOrder: 1,
          prompt:
            'Qual serviço faz a ponte entre o AppServer e o banco de dados relacional (SQL Server, PostgreSQL ou Oracle)?',
          options: ['SmartClient', 'DBAccess', 'RPO Custom', 'Printer.exe'],
          correctIndex: 1,
          explanation:
            'O DBAccess é o middleware da TOTVS que gerencia conexões e traduz chamadas do AppServer para o banco SQL.',
        },
        {
          id: 4,
          questionOrder: 2,
          prompt:
            'Onde ficam armazenados os fontes AdvPL/TLPP já compilados para o AppServer executar?',
          options: [
            'Na pasta RootPath em texto puro',
            'Dentro do arquivo RPO (Repository of Programs and Objects)',
            'Diretamente na tabela SX2 do banco',
            'No cache do navegador do SmartClient',
          ],
          correctIndex: 1,
          explanation:
            'O RPO guarda os objetos compilados do Protheus. Sem compilar para o RPO, o AppServer não enxerga alterações no fonte.',
        },
        {
          id: 38,
          questionOrder: 3,
          prompt: 'Em qual arquivo ficam declarados os ambientes (Environment), portas TCP e caminhos de RPO do servidor?',
          options: ['servers.json', 'appserver.ini', 'protheus.ch', 'sx2.dtc'],
          correctIndex: 1,
          explanation: 'O appserver.ini centraliza todas as seções de configuração do AppServer, incluindo SourcePath, RootPath e RPOCustom.',
        },
      ],
      exercise: {
        id: 2,
        title: 'Registrando Log de Inicialização com FWLogMsg',
        language: 'advpl',
        fileExtension: '.prw',
        instructions: [
          'Inclua #include "totvs.ch" em minúsculo.',
          'Crie a User Function R1ARQ01() que registra no log do AppServer qual ambiente está ativo.',
          'Use FWLogMsg("INFO", , "R1ARQ01", , , , "Ambiente ativo: " + GetEnvServer()) — nunca use ConOut().',
        ],
        starterCode:
          '#include "totvs.ch"\n\nUser Function R1ARQ01()\n  Local cEnv := GetEnvServer()\n  // Troque a chamada abaixo pela API recomendada do framework\n  ConOut("Ambiente ativo: " + cEnv)\nReturn .T.\n',
        solutionCode:
          '#include "totvs.ch"\n\nUser Function R1ARQ01()\n  Local cEnv := GetEnvServer()\n  FWLogMsg("INFO", , "R1ARQ01", , , , "Ambiente ativo: " + cEnv)\nReturn .T.\n',
        hints: [
          'O SonarQube (CA1004) proíbe ConOut() no código moderno.',
          'Substitua ConOut(...) por FWLogMsg("INFO", , "R1ARQ01", , , , "Ambiente ativo: " + cEnv).',
          'Mantenha Local cEnv := GetEnvServer() e o Return .T. no final.',
        ],
        validationRules: {
          requiredPatterns: [
            {
              id: 'req-fwlogmsg',
              label: 'Uso de FWLogMsg() para log no AppServer',
              pattern: 'FWLogMsg\\s*\\(',
              flags: 'i',
              hint: 'Substitua ConOut() por FWLogMsg().',
            },
            {
              id: 'req-getenv',
              label: 'Consulta ao ambiente com GetEnvServer()',
              pattern: 'GetEnvServer\\s*\\(',
              flags: 'i',
              hint: 'Mantenha a chamada GetEnvServer() para capturar o ambiente do AppServer.',
            },
          ],
          forbiddenPatterns: [
            {
              id: 'forb-conout',
              label: 'Remover ConOut() legado',
              pattern: '\\bConOut\\s*\\(',
              flags: 'i',
              hint: 'Remova ConOut() e utilize FWLogMsg().',
            },
          ],
          requireBalancedBlocks: true,
          enforceSonarRules: true,
        },
      },
    },
    {
      id: 3,
      slug: 'r1-compilacao-tds-cp1252',
      topicOrder: 3,
      title: 'Compilação no TDS-VSCode, RPO Exclusivo e CP1252',
      language: 'ambos',
      estimatedMinutes: 5,
      summary:
        'Como o VS Code envia fontes para o AppServer e por que o encoding Windows-1252 evita bugs silenciosos.',
      tags: ['TDS-VSCode', 'CP1252', 'Windows-1252', 'servers.json', 'totvs.ch'],
      readingCards: [
        {
          id: 'r1-t3-c1',
          title: 'TDS-VSCode e servers.json',
          body: 'No VS Code, a extensão TOTVS Developer Studio (tds-vscode) guarda os servidores em servers.json e usa a porta TDS/LSP do AppServer para autenticar e compilar seus fontes.',
          tip: 'Senhas nunca devem ficar salvas em código ou arquivos manuais: digite apenas no prompt de conexão.',
        },
        {
          id: 'r1-t3-c2',
          title: 'Acesso Exclusivo ao RPO',
          body: 'Para gravar no RPO em segurança, o compilador pede acesso exclusivo. Se outro usuário ou job estiver preso usando o RPO em produção, a compilação falha com aviso de acesso exclusivo.',
          tip: 'Sempre compile em ambiente de desenvolvimento/homologação separado antes de aplicar patch em produção.',
        },
        {
          id: 'r1-t3-c3',
          title: 'Obrigatório: Windows-1252 (CP1252)',
          body: 'O compilador do Protheus espera arquivos em Windows-1252 (CP1252), e não UTF-8. Fontes salvos em UTF-8 geram acentos quebrados (mojibake) em telas, relatórios e erros de compilação (CA0000).',
          codeExample:
            '// Regra de ouro antes de compilar:\n// Charset do arquivo .prw / .tlpp => Windows-1252 (CP1252)\n// Textos exibidos ao usuario usam acentos corretamente apenas em CP1252.',
        },
      ],
      questions: [
        {
          id: 5,
          questionOrder: 1,
          prompt:
            'Qual codificação de arquivo o compilador do Protheus exige para evitar caracteres corrompidos (mojibake)?',
          options: ['UTF-16 LE', 'ASCII 7-bit puro', 'Windows-1252 (CP1252)', 'UTF-8 com BOM'],
          correctIndex: 2,
          explanation:
            'O compilador Protheus trabalha com Windows-1252 (CP1252). Arquivos em UTF-8 precisam ser convertidos antes da compilação.',
        },
        {
          id: 6,
          questionOrder: 2,
          prompt:
            'O que significa a mensagem "It wasn\'t possible to obtain exclusive access to the objects repository"?',
          options: [
            'Falta a diretiva #include "totvs.ch" no código',
            'Existem usuários ou jobs ativos usando o RPO naquele momento',
            'O banco de dados está sem espaço em disco',
            'A variável Local excedeu 10 caracteres',
          ],
          correctIndex: 1,
          explanation:
            'A escrita no RPO exige que nenhuma outra conexão/job esteja travando o repositório naquele AppServer.',
        },
        {
          id: 39,
          questionOrder: 3,
          prompt: 'Qual include substitui #INCLUDE "PROTHEUS.CH" nas rotinas AdvPL atuais seguindo a regra CA3001?',
          options: ['#INCLUDE "TOTVS.CH"', '#include "totvs.ch"', '#include "rwmake.ch"', '#include "ap5mail.ch"'],
          correctIndex: 1,
          explanation: 'A diretiva #include deve estar em minúsculo (CA3001) e apontar para "totvs.ch", aposentando "protheus.ch" e "rwmake.ch".',
        },
      ],
      exercise: {
        id: 3,
        title: 'Corrigindo Fonte Pronto para Compilação Limpa',
        language: 'advpl',
        fileExtension: '.prw',
        instructions: [
          'Troque #INCLUDE "PROTHEUS.CH" obsoleto e maiúsculo por #include "totvs.ch" em minúsculo.',
          'Adicione o bloco mínimo de documentação /*/{Protheus.doc} R1CMP01 com @type user function, @author e @since.',
          'Retorne .T. no final da User Function R1CMP01().',
        ],
        starterCode:
          '#INCLUDE "PROTHEUS.CH"\n\nUser Function R1CMP01()\n  Local cMsg := "Fonte pronto para CP1252"\nReturn .T.\n',
        solutionCode:
          '#include "totvs.ch"\n\n/*/{Protheus.doc} R1CMP01\nValida estrutura limpa para compilacao no RPO.\n@type user function\n@author Dev Protheus\n@since 03/12/2026\n@return logical, verdadeiro ao finalizar\n/*/\nUser Function R1CMP01()\n  Local cMsg := "Fonte pronto para CP1252"\nReturn .T.\n',
        hints: [
          'Regra CA3001: #include deve ser minúsculo, e protheus.ch deve ser substituído por totvs.ch.',
          'Acima de User Function R1CMP01(), adicione o bloco /*/{Protheus.doc} R1CMP01 ... /*/.',
          'Inclua as tags @type, @author e @since dentro do Protheus.doc.',
        ],
        validationRules: {
          requiredPatterns: [
            {
              id: 'req-totvs-lower',
              label: '#include "totvs.ch" em minúsculo',
              pattern: '^\\s*#include\\s+"totvs\\.ch"',
              flags: 'm',
              hint: 'Use #include "totvs.ch" tudo em minúsculo.',
            },
            {
              id: 'req-protheus-doc',
              label: 'Bloco /*/{Protheus.doc} com @type, @author e @since',
              pattern: '/\\*/\\{Protheus\\.doc\\}[\\s\\S]*@type[\\s\\S]*@author[\\s\\S]*@since',
              flags: 'i',
              hint: 'Adicione o cabeçalho Protheus.doc com @type, @author e @since.',
            },
          ],
          forbiddenPatterns: [
            {
              id: 'forb-protheus-ch',
              label: 'Remover include obsoleto protheus.ch',
              pattern: 'protheus\\.ch',
              flags: 'i',
              hint: 'Substitua protheus.ch por totvs.ch.',
            },
          ],
          requireBalancedBlocks: true,
          enforceSonarRules: true,
        },
      },
    },
  ],
};
