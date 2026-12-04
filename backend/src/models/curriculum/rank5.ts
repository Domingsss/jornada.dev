import type { RankDefinition } from './types.js';

// Rank 5 — Platina: Arquitetura MVC Protheus, Código Limpo e Planilhas
export const rank5: RankDefinition = {
  id: 5,
  slug: 'rank-5-platina',
  rankOrder: 5,
  title: 'Rank 5 — Platina',
  badge: 'Sênior',
  subtitle: 'Arquitetura MVC Protheus, Padrões SonarQube e Excel .xlsx',
  description:
    'Construa telas no padrão MVC da TOTVS, substitua APIs legadas e gere planilhas modernas com FwMsExcelXlsx.',
  topics: [
    {
      id: 13,
      slug: 'r5-mvc-estrutura',
      topicOrder: 1,
      title: 'Arquitetura MVC no Protheus (MenuDef, ModelDef e ViewDef)',
      language: 'advpl',
      estimatedMinutes: 6,
      summary:
        'Como o framework MVC separa regras de negócio (FWFormModel), interface (FWFormView) e ações (MenuDef).',
      tags: ['MVC', 'ModelDef', 'ViewDef', 'MenuDef', 'FWFormStruct', 'MPFormModel'],
      readingCards: [
        {
          id: 'r5-t1-c1',
          title: 'As 4 Funções do Padrão MVC TOTVS',
          body: 'Uma rotina MVC moderna é composta pela função principal (que abre o FWMBrowse), MenuDef() (botões de ação), ModelDef() (regras de negócio e tabelas) e ViewDef() (layout visual).',
          tip: 'Telas antigas usavam AxCadastro/MBrowse; hoje toda nova tela CRUD deve seguir MVC.',
        },
        {
          id: 'r5-t1-c2',
          title: 'ModelDef com MPFormModel e FWFormStruct',
          body: 'FWFormStruct(1, "ZZ1") carrega a estrutura do dicionário para o Model (tipo 1). Já na ViewDef usamos FWFormStruct(2, "ZZ1") (tipo 2).',
          codeExample:
            'Static Function ModelDef()\n  Local oStru := FWFormStruct(1, "ZZ1")\n  Local oModel := MPFormModel():New("MYMOD01M")\n  oModel:AddFields("ZZ1MASTER", /*cOwner*/, oStru)\n  oModel:SetPrimaryKey({})\nReturn oModel',
        },
        {
          id: 'r5-t1-c3',
          title: 'Por que o Model pode rodar sem View',
          body: 'Como a regra de negócio fica isolada no ModelDef(), o mesmo Model pode ser reaproveitado em WebServices, ExecAuto (FWLoadModel) e testes automáticos sem precisar desenhar tela.',
        },
      ],
      questions: [
        {
          id: 25,
          questionOrder: 1,
          prompt:
            'Em uma rotina MVC do Protheus, qual é a diferença entre FWFormStruct(1, "ZZ1") e FWFormStruct(2, "ZZ1")?',
          options: [
            '1 cria índices no banco; 2 cria triggers',
            '1 carrega a estrutura para o Model (ModelDef); 2 carrega a estrutura para a View (ViewDef)',
            '1 é para AdvPL (.prw); 2 é para TLPP (.tlpp)',
            '1 abre modo leitura; 2 abre modo edição',
          ],
          correctIndex: 1,
          explanation:
            'O primeiro parâmetro de FWFormStruct indica o contexto: 1 = Model (dados e validações) e 2 = View (camada visual).',
        },
        {
          id: 26,
          questionOrder: 2,
          prompt:
            'Em qual função MVC definimos as ações do menu (Incluir, Alterar, Excluir, Visualizar)?',
          options: ['ModelDef()', 'ViewDef()', 'MenuDef()', 'BrowseDef()'],
          correctIndex: 2,
          explanation:
            'MenuDef() retorna o array de opções/ações disponíveis no browse da rotina MVC.',
        },
        {
          id: 49,
          questionOrder: 3,
          prompt: 'Como carregamos o modelo de uma rotina MVC para reutilizar sua regra de negócio em outra rotina sem usar StaticCall?',
          options: ['StaticCall(MYMOD01, ModelDef)', 'FWLoadModel("MYMOD01")', 'DbSelectArea("MYMOD01")', 'ExecBlock("ModelDef")'],
          correctIndex: 1,
          explanation: 'FWLoadModel() carrega o ModelDef de forma oficial e compatível com SonarQube (evitando CA2022).',
        },
      ],
      exercise: {
        id: 13,
        title: 'Construindo ModelDef e ViewDef Básicos em MVC',
        language: 'advpl',
        fileExtension: '.prw',
        instructions: [
          'Crie Static Function ModelDef() usando FWFormStruct(1, "ZZ1"), MPFormModel():New("R5MVC01M"), AddFields e SetPrimaryKey({}).',
          'Crie Static Function ViewDef() usando FWLoadModel("R5MVC01"), FWFormStruct(2, "ZZ1"), FWFormView():New() e SetModel(oModel).',
          'Nunca use StaticCall() para carregar ModelDef ou MenuDef.',
        ],
        starterCode:
          '#include "totvs.ch"\n#include "fwmvcdef.ch"\n\nUser Function R5MVC01()\n  Local oBrowse := FWMBrowse():New()\n  oBrowse:SetAlias("ZZ1")\n  oBrowse:Activate()\nReturn Nil\n\nStatic Function ModelDef()\n  Local oStru := Nil\n  Local oModel := Nil\nReturn oModel\n',
        solutionCode:
          '#include "totvs.ch"\n#include "fwmvcdef.ch"\n\nUser Function R5MVC01()\n  Local oBrowse := FWMBrowse():New()\n  oBrowse:SetAlias("ZZ1")\n  oBrowse:Activate()\nReturn Nil\n\nStatic Function ModelDef()\n  Local oStru := FWFormStruct(1, "ZZ1")\n  Local oModel := MPFormModel():New("R5MVC01M")\n  oModel:AddFields("ZZ1MASTER", Nil, oStru)\n  oModel:SetPrimaryKey({})\nReturn oModel\n\nStatic Function ViewDef()\n  Local oModel := FWLoadModel("R5MVC01")\n  Local oStru := FWFormStruct(2, "ZZ1")\n  Local oView := FWFormView():New()\n  oView:SetModel(oModel)\n  oView:AddField("VIEW_ZZ1", oStru, "ZZ1MASTER")\nReturn oView\n',
        hints: [
          'Em ModelDef(), use FWFormStruct(1, "ZZ1"), MPFormModel():New("R5MVC01M"), oModel:AddFields(...) e oModel:SetPrimaryKey({}).',
          'Adicione Static Function ViewDef() carregando oModel com FWLoadModel("R5MVC01") e oStru com FWFormStruct(2, "ZZ1").',
          'Instancie oView := FWFormView():New() e chame oView:SetModel(oModel) e oView:AddField(...).',
        ],
        validationRules: {
          requiredPatterns: [
            {
              id: 'req-modeldef',
              label: 'ModelDef com FWFormStruct(1, ...) e MPFormModel',
              pattern: 'Static\\s+Function\\s+ModelDef[\\s\\S]*FWFormStruct\\s*\\(\\s*1[\\s\\S]*MPFormModel\\s*\\(\\s*\\)\\s*:\\s*New',
              flags: 'i',
              hint: 'Implemente ModelDef() com FWFormStruct(1, "ZZ1") e MPFormModel():New().',
            },
            {
              id: 'req-viewdef',
              label: 'ViewDef com FWLoadModel, FWFormStruct(2, ...) e FWFormView',
              pattern: 'Static\\s+Function\\s+ViewDef[\\s\\S]*FWLoadModel[\\s\\S]*FWFormStruct\\s*\\(\\s*2[\\s\\S]*FWFormView\\s*\\(\\s*\\)\\s*:\\s*New',
              flags: 'i',
              hint: 'Implemente ViewDef() com FWLoadModel(), FWFormStruct(2, "ZZ1") e FWFormView():New().',
            },
          ],
          forbiddenPatterns: [
            {
              id: 'forb-staticcall',
              label: 'Proibido StaticCall (CA2022)',
              pattern: 'StaticCall\\s*\\(',
              flags: 'i',
              hint: 'Nunca use StaticCall(); use FWLoadModel() ou FWLoadMenuDef().',
            },
          ],
          requireBalancedBlocks: true,
          enforceSonarRules: true,
        },
      },
    },
    {
      id: 14,
      slug: 'r5-boas-praticas-sonarqube',
      topicOrder: 2,
      title: 'Modernização SonarQube: FWTemporaryTable, LockByName e FWModelEvent',
      language: 'advpl',
      estimatedMinutes: 6,
      summary:
        'Substitua padrões antigos que travam ambiente Cloud/SmartERP pelas APIs modernas do framework TOTVS.',
      tags: ['FWTemporaryTable', 'LockByName', 'FWModelEvent', 'CA1000', 'CA1001'],
      readingCards: [
        {
          id: 'r5-t2-c1',
          title: 'Adeus CriaTrab / DBCreate (CA1000)',
          body: 'Criar arquivos temporários em disco via CriaTrab(.T.) ou DBCreate() viola a regra CA1000 (driver ISAM) e falha em ambientes distribuídos. Use FWTemporaryTable() em modo relacional.',
          codeExample:
            'oTemp := FWTemporaryTable():New(cAliasTmp)\noTemp:SetFields(aCampos)\noTemp:AddIndex("01", {"CODIGO"})\noTemp:Create()',
        },
        {
          id: 'r5-t2-c2',
          title: 'Semáforos de Concorrência com LockByName (CA1001)',
          body: 'Em vez de travar arquivos físicos em pasta compartilhada para evitar execução duplicada, use LockByName() e UnlockByName(), que funcionam em rede e múltiplos AppServers.',
        },
        {
          id: 'r5-t2-c3',
          title: 'Interceptação Limpa em MVC com FWModelEvent (CA2015)',
          body: 'Não sobrescreva métodos internos como FormCommit diretamente. Utilize FWModelEvent (com oModel:InstallEvent()) para interceptar validações/gravações ou FWFormCommit(oModel).',
        },
      ],
      questions: [
        {
          id: 27,
          questionOrder: 1,
          prompt:
            'Qual classe substitui CriaTrab(.T.) e DBCreate() para criar tabelas temporárias compatíveis com Cloud/SmartERP (CA1000)?',
          options: ['FWExecStatement', 'FWTemporaryTable', 'FWRest', 'FWSX3Util'],
          correctIndex: 1,
          explanation:
            'FWTemporaryTable cria tabelas temporárias relacionais gerenciadas pelo DBAccess, substituindo os drivers ISAM legados.',
        },
        {
          id: 28,
          questionOrder: 2,
          prompt:
            'Qual API deve substituir semáforos em arquivos físicos de disco (CA1001) para controlar concorrência entre rotinas?',
          options: ['RecLock()', 'LockByName() / UnlockByName()', 'ConOut()', 'MsCreate()'],
          correctIndex: 1,
          explanation:
            'LockByName() cria um semáforo seguro via servidor de licenças/memória distribuída entre instâncias do AppServer.',
        },
        {
          id: 50,
          questionOrder: 3,
          prompt: 'Para interceptar o commit de um modelo MVC seguindo a regra CA2015 do SonarQube, qual mecanismo devemos usar?',
          options: [
            'Sobrescrever FormCommit diretamente',
            'Instalar um observador herdado de FWModelEvent (InstallEvent)',
            'Chamar ConOut() no MenuDef',
            'Usar CriaTrab(.T.) no ModelDef',
          ],
          correctIndex: 1,
          explanation: 'FWModelEvent é o padrão extensível recomendado para interceptar eventos de validação e commit em MVC.',
        },
      ],
      exercise: {
        id: 14,
        title: 'Migrando Tabela Temporária Legada para FWTemporaryTable',
        language: 'advpl',
        fileExtension: '.prw',
        instructions: [
          'Remova CriaTrab(.T.) / DBCreate() do código inicial.',
          'Instancie FWTemporaryTable():New(cAliasTmp), configure SetFields(aCampos), AddIndex("01", {"CODIGO"}) e chame Create().',
          'Adicione um bloqueio seguro de concorrência usando LockByName("R5TMP01") e libere com UnlockByName("R5TMP01"), além de oTemp:Delete() ao final.',
        ],
        starterCode:
          '#include "totvs.ch"\n\nUser Function R5TMP01()\n  Local cAliasTmp := GetNextAlias()\n  Local aCampos := {{"CODIGO", "C", 6, 0}}\n  Local cArq := CriaTrab(aCampos, .T.)\nReturn .T.\n',
        solutionCode:
          '#include "totvs.ch"\n\nUser Function R5TMP01()\n  Local cAliasTmp := GetNextAlias()\n  Local aCampos := {{"CODIGO", "C", 6, 0}}\n  Local oTemp := Nil\n\n  If LockByName("R5TMP01", .F., .F.)\n    oTemp := FWTemporaryTable():New(cAliasTmp)\n    oTemp:SetFields(aCampos)\n    oTemp:AddIndex("01", {"CODIGO"})\n    oTemp:Create()\n    oTemp:Delete()\n    UnlockByName("R5TMP01", .F., .F.)\n  EndIf\nReturn .T.\n',
        hints: [
          'Apague CriaTrab(aCampos, .T.) e declare Local oTemp := Nil.',
          'Crie oTemp := FWTemporaryTable():New(cAliasTmp) com SetFields, AddIndex, Create e Delete.',
          'Envolva a execução em If LockByName("R5TMP01", .F., .F.) ... UnlockByName(...) ... EndIf.',
        ],
        validationRules: {
          requiredPatterns: [
            {
              id: 'req-fwtemp',
              label: 'Tabela temporária com FWTemporaryTable',
              pattern: 'FWTemporaryTable\\s*\\(\\s*\\)\\s*:\\s*New[\\s\\S]*SetFields[\\s\\S]*Create\\s*\\(',
              flags: 'i',
              hint: 'Use FWTemporaryTable():New(), SetFields() e Create().',
            },
            {
              id: 'req-lockbyname',
              label: 'Semáforo seguro com LockByName e UnlockByName',
              pattern: 'LockByName\\s*\\([\\s\\S]*UnlockByName\\s*\\(',
              flags: 'i',
              hint: 'Proteja com LockByName() e libere com UnlockByName().',
            },
          ],
          forbiddenPatterns: [
            {
              id: 'forb-criatrab',
              label: 'Remover CriaTrab legado (CA1000)',
              pattern: '\\b(CriaTrab|DBCreate|MSCreate)\\s*\\(',
              flags: 'i',
              hint: 'Remova CriaTrab/DBCreate/MSCreate.',
            },
          ],
          requireBalancedBlocks: true,
          enforceSonarRules: true,
        },
      },
    },
    {
      id: 15,
      slug: 'r5-exportacao-excel',
      topicOrder: 3,
      title: 'Exportação Nativa para Excel (.xlsx) com FwMsExcelXlsx',
      language: 'advpl',
      estimatedMinutes: 5,
      summary:
        'Como gerar planilhas .xlsx nativas sem alertas no Excel usando FwMsExcelXlsx e checando a printer.exe.',
      tags: ['FwMsExcelXlsx', 'PrinterVersion', 'AddWorkSheet', 'AddColumn', 'Excel'],
      readingCards: [
        {
          id: 'r5-t3-c1',
          title: 'FwMsExcelXlsx vs FWMsExcelEx Legada',
          body: 'FWMsExcelEx gera um XML antigo de 2003 que dispara aviso ao abrir no Excel. O padrão recomendado hoje é FwMsExcelXlsx, que cria arquivos .xlsx nativos usando a printer.exe do AppServer.',
          tip: 'Antes de montar a planilha, cheque PrinterVersion():fromServer() >= "2.1.0" para evitar exceções.',
        },
        {
          id: 'r5-t3-c2',
          title: 'Ciclo de Vida da Planilha',
          body: 'Instancie New() → AddWorkSheet(cAba) → AddTable(cAba, cTab) → AddColumn(...) → AddRow(...) → Activate() → GetXMLFile(cArq) → DeActivate() e FreeObj(oExcel).',
          codeExample:
            'oExcel := FwMsExcelXlsx():New()\noExcel:AddWorkSheet("Clientes")\noExcel:AddTable("Clientes", "Lista")\noExcel:AddColumn("Clientes", "Lista", "Codigo", 1, 1, .F.)\noExcel:AddRow("Clientes", "Lista", {"000001"})\noExcel:Activate()\noExcel:GetXMLFile("\\spool\\clientes.xlsx")',
        },
        {
          id: 'r5-t3-c3',
          title: 'Grandes Volumes de Dados',
          body: 'Para relatórios enormes, chame oExcel:SetWriteinFile(.T.) (ou SetWriteinDB(.T.) com DBAccess ≥ 22.1.1.0) logo após New() e antes do primeiro AddRow() para não estourar memória do AppServer.',
        },
      ],
      questions: [
        {
          id: 29,
          questionOrder: 1,
          prompt:
            'Qual verificação recomendada deve ocorrer antes de gerar planilhas com FwMsExcelXlsx?',
          options: [
            'Chamar ExistBlock("EXCEL")',
            'Validar PrinterVersion():fromServer() para garantir suporte à versão mínima da printer.exe',
            'Converter o arquivo .xlsx para CP1252',
            'Executar CriaTrab(.T.) no spool',
          ],
          correctIndex: 1,
          explanation:
            'A classe FwMsExcelXlsx depende da printer.exe (versão ≥ 2.1.0); validar PrinterVersion():fromServer() evita erro inesperado em runtime.',
        },
        {
          id: 30,
          questionOrder: 2,
          prompt:
            'Na chamada AddColumn(cAba, cTab, cTitulo, nAlign, nFormat, lTotal), para que serve o parâmetro lTotal := .T.?',
          options: [
            'Deixa a linha inteira em negrito',
            'Adiciona totalizador automático ao final da coluna numérica',
            'Oculta colunas vazias',
            'Salva o arquivo direto no banco',
          ],
          correctIndex: 1,
          explanation:
            'Definir lTotal como .T. em colunas numéricas/monetárias faz o FwMsExcelXlsx gerar o totalizador automático da tabela.',
        },
        {
          id: 51,
          questionOrder: 3,
          prompt: 'Qual método deve ser chamado logo após New() e antes de AddRow() para exportar grandes volumes sem estourar memória?',
          options: ['SetWriteinFile(.T.)', 'CriaTrab(.T.)', 'RpcSetEnv()', 'SetLegacySuccess(.F.)'],
          correctIndex: 0,
          explanation: 'SetWriteinFile(.T.) (ou SetWriteinDB(.T.) no DBAccess >= 22.1.1.0) evita manter toda a planilha em RAM.',
        },
      ],
      exercise: {
        id: 15,
        title: 'Gerando Planilha .xlsx com FwMsExcelXlsx',
        language: 'advpl',
        fileExtension: '.prw',
        instructions: [
          'Instancie FwMsExcelXlsx():New() (não use a legada FWMsExcelEx).',
          'Adicione uma aba ("Resumo"), uma tabela ("Vendas"), pelo menos uma AddColumn e uma AddRow.',
          'Finalize o ciclo com Activate(), GetXMLFile(), DeActivate() e FreeObj(oExcel).',
        ],
        starterCode:
          '#include "totvs.ch"\n\nUser Function R5XLS01()\n  Local oExcel := Nil\n  // Monte o ciclo completo de FwMsExcelXlsx\nReturn .T.\n',
        solutionCode:
          '#include "totvs.ch"\n\nUser Function R5XLS01()\n  Local oExcel := FwMsExcelXlsx():New()\n\n  oExcel:AddWorkSheet("Resumo")\n  oExcel:AddTable("Resumo", "Vendas")\n  oExcel:AddColumn("Resumo", "Vendas", "Pedido", 1, 1, .F.)\n  oExcel:AddColumn("Resumo", "Vendas", "Valor", 3, 3, .T.)\n  oExcel:AddRow("Resumo", "Vendas", {"000100", 1250.50})\n\n  oExcel:Activate()\n  oExcel:GetXMLFile("\\spool\\resumo.xlsx")\n  oExcel:DeActivate()\n  FreeObj(oExcel)\nReturn .T.\n',
        hints: [
          'Crie oExcel := FwMsExcelXlsx():New() e chame AddWorkSheet e AddTable.',
          'Adicione colunas com AddColumn(...) e uma linha com AddRow(...).',
          'Feche o ciclo com Activate(), GetXMLFile(), DeActivate() e FreeObj(oExcel).',
        ],
        validationRules: {
          requiredPatterns: [
            {
              id: 'req-xlsx',
              label: 'Instanciação de FwMsExcelXlsx():New()',
              pattern: 'FwMsExcelXlsx\\s*\\(\\s*\\)\\s*:\\s*New',
              flags: 'i',
              hint: 'Use FwMsExcelXlsx():New().',
            },
            {
              id: 'req-lifecycle',
              label: 'Estrutura de aba, coluna, linha e Activate/GetXMLFile',
              pattern: 'AddWorkSheet[\\s\\S]*AddTable[\\s\\S]*AddColumn[\\s\\S]*AddRow[\\s\\S]*Activate[\\s\\S]*GetXMLFile',
              flags: 'i',
              hint: 'Siga o ciclo: AddWorkSheet -> AddTable -> AddColumn -> AddRow -> Activate -> GetXMLFile.',
            },
            {
              id: 'req-cleanup',
              label: 'Limpeza com DeActivate() e FreeObj()',
              pattern: 'DeActivate\\s*\\([\\s\\S]*FreeObj\\s*\\(',
              flags: 'i',
              hint: 'Chame DeActivate() e FreeObj(oExcel) para liberar memória.',
            },
          ],
          forbiddenPatterns: [
            {
              id: 'forb-legacy-excel',
              label: 'Evitar classe legada FWMsExcelEx',
              pattern: '\\bFWMsExcelEx\\b',
              flags: 'i',
              hint: 'Use FwMsExcelXlsx em vez da classe legada FWMsExcelEx.',
            },
          ],
          requireBalancedBlocks: true,
          enforceSonarRules: true,
        },
      },
    },
  ],
};
