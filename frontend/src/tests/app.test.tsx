import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from '../App';
import { CodeBlock } from '../components/Common/CodeBlock';
import { RankMap } from '../components/RankMap/RankMap';
import { ReadingDeck } from '../components/ReadingDeck/ReadingDeck';
import { QuizFlow } from '../components/QuizFlow/QuizFlow';
import { CodePractice } from '../components/CodePractice/CodePractice';
import type { RankOverview, ReadingCard, TopicExercise, TopicQuestion } from '../types/api';

const sampleRanks: RankOverview[] = [
  {
    slug: 'rank-1-ferro',
    rankOrder: 1,
    title: 'Rank 1 — Ferro',
    badge: 'Iniciante',
    subtitle: 'Ecossistema Protheus',
    description: 'Base inicial',
    completedTopics: 0,
    totalTopics: 1,
    topics: [
      {
        slug: 'r1-ecossistema-protheus',
        topicOrder: 1,
        title: 'O Ecossistema Protheus',
        language: 'ambos',
        estimatedMinutes: 4,
        summary: 'Tabelas e módulos.',
        tags: ['SA1', 'SB1'],
        readingDone: false,
        questionsDone: false,
        practiceDone: false,
        completed: false,
      },
    ],
  },
  {
    slug: 'rank-6-diamante',
    rankOrder: 6,
    title: 'Rank 6 — Diamante',
    badge: 'Especialista',
    subtitle: 'TLPP Moderno',
    description: 'TLPP e REST',
    completedTopics: 0,
    totalTopics: 1,
    topics: [
      {
        slug: 'r6-migracao-tlpp',
        topicOrder: 1,
        title: 'TLPP Moderno: Namespace e Tipos',
        language: 'tlpp',
        estimatedMinutes: 5,
        summary: 'Namespace e tipagem.',
        tags: ['Namespace', 'tlpp-core.th'],
        readingDone: false,
        questionsDone: false,
        practiceDone: false,
        completed: false,
      },
    ],
  },
];

describe('Componentes Acessíveis Jornadas.dev', () => {
  it('RankMap destaca próximo passo único e permite acessar qualquer rank livremente', () => {
    const onSelectTopic = vi.fn();

    render(
      <RankMap
        ranks={sampleRanks}
        recommendedNextTopic={{
          rankSlug: 'rank-1-ferro',
          rankTitle: 'Rank 1 — Ferro',
          topicSlug: 'r1-ecossistema-protheus',
          topicTitle: 'O Ecossistema Protheus',
          estimatedMinutes: 4,
        }}
        onSelectTopic={onSelectTopic}
      />,
    );

    expect(screen.getByText(/Próximo passo recomendado/i)).toBeInTheDocument();

    // Rank 6 começa recolhido, mas pode ser aberto livremente sem cadeado
    const diamondBtn = screen.getByRole('button', { name: /Rank 6 — Diamante/i });
    expect(diamondBtn).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(diamondBtn);
    expect(diamondBtn).toHaveAttribute('aria-expanded', 'true');

    fireEvent.click(screen.getByRole('button', { name: /TLPP Moderno: Namespace e Tipos/i }));
    expect(onSelectTopic).toHaveBeenCalledWith('r6-migracao-tlpp');
  });

  it('RankMap filtra aulas por tags/funções e por linguagem e limpa filtros', () => {
    render(
      <RankMap
        ranks={sampleRanks}
        recommendedNextTopic={{
          rankSlug: 'rank-1-ferro',
          rankTitle: 'Rank 1 — Ferro',
          topicSlug: 'r1-ecossistema-protheus',
          topicTitle: 'O Ecossistema Protheus',
          estimatedMinutes: 4,
        }}
        onSelectTopic={vi.fn()}
      />,
    );

    const searchInput = screen.getByRole('searchbox', {
      name: /Buscar aula ou função AdvPL e TLPP/i,
    });
    fireEvent.change(searchInput, { target: { value: 'tlpp-core.th' } });

    expect(screen.getByText('1 aula(s) encontrada(s).')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /1\. TLPP Moderno: Namespace e Tipos/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /1\. O Ecossistema Protheus/i }),
    ).not.toBeInTheDocument();

    // Limpa busca e testa filtro por linguagem AdvPL (ambos continua visível, tlpp puro oculto)
    fireEvent.click(screen.getByRole('button', { name: /Limpar filtros/i }));
    fireEvent.click(screen.getByRole('button', { name: 'AdvPL' }));

    expect(
      screen.getByRole('button', { name: /1\. O Ecossistema Protheus/i }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /1\. TLPP Moderno: Namespace e Tipos/i }),
    ).not.toBeInTheDocument();
  });

  it('CodeBlock aplica realce sintático em AdvPL/TLPP e mantém código legível', () => {
    render(
      <CodeBlock
        code={'#include "totvs.ch"\nLocal cNome := "Protheus"'}
        language="advpl"
        title="exemplo.prw"
      />,
    );

    expect(screen.getByText('exemplo.prw')).toBeInTheDocument();
    expect(screen.getByText('#include')).toHaveStyle({ color: 'var(--syn-directive)' });
    expect(screen.getByText('Local')).toHaveStyle({ color: 'var(--syn-keyword)' });
    expect(screen.getByText('"Protheus"')).toHaveStyle({ color: 'var(--syn-string)' });
  });

  it('ReadingDeck mostra um cartão por vez e conclui a leitura no último', async () => {
    const cards: ReadingCard[] = [
      { id: 'c1', title: 'Cartão 1', body: 'Conteúdo curto 1', codeExample: 'Local nX := 1' },
      { id: 'c2', title: 'Cartão 2', body: 'Conteúdo curto 2' },
    ];
    const onCompleteReading = vi.fn().mockResolvedValue(undefined);
    const onGoToQuestions = vi.fn();

    render(
      <ReadingDeck
        cards={cards}
        readingDone={false}
        onCompleteReading={onCompleteReading}
        onGoToQuestions={onGoToQuestions}
      />,
    );

    expect(screen.getByText('Cartão 1')).toBeInTheDocument();
    expect(screen.queryByText('Cartão 2')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Próximo cartão/i }));
    expect(screen.getByText('Cartão 2')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Ir para as questões/i }));
    await waitFor(() => {
      expect(onCompleteReading).toHaveBeenCalledTimes(1);
      expect(onGoToQuestions).toHaveBeenCalledTimes(1);
    });
  });

  it('QuizFlow exibe 1 questão por vez e mostra feedback acolhedor via aria-live', async () => {
    const questions: TopicQuestion[] = [
      {
        id: 1,
        questionOrder: 1,
        prompt: 'Qual tabela guarda Clientes?',
        options: ['SB1', 'SA1', 'SC5', 'SE1'],
      },
    ];
    const onSubmitAnswer = vi.fn().mockResolvedValue({
      questionId: 1,
      isCorrect: true,
      explanation: 'SA1 guarda Clientes.',
      questionsDone: true,
    });

    render(
      <QuizFlow
        questions={questions}
        answeredQuestionIds={[]}
        questionsDone={false}
        onSubmitAnswer={onSubmitAnswer}
        onGoToPractice={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByLabelText('SA1'));
    fireEvent.click(screen.getByRole('button', { name: /Confirmar resposta/i }));

    expect(await screen.findByText(/Resposta certa!/i)).toBeInTheDocument();
    expect(screen.getByText('SA1 guarda Clientes.')).toBeInTheDocument();
  });

  it('CodePractice exibe dicas graduais e resultado da validação estática', async () => {
    const exercise: TopicExercise = {
      id: 1,
      title: 'Exercício 1',
      language: 'advpl',
      fileExtension: '.prw',
      instructions: ['Use #include "totvs.ch"'],
      starterCode: 'User Function R1()\nReturn .T.',
      hints: ['Dica 1', 'Dica 2', 'Dica 3'],
      solutionCode: '#include "totvs.ch"\nUser Function R1()\nReturn .T.',
    };
    const onValidateCode = vi.fn().mockResolvedValue({
      passed: false,
      summary: 'Quase lá — ajuste apenas o ponto destacado abaixo.',
      checks: [{ id: 'inc', label: 'Include totvs.ch', passed: false, hint: 'Adicione #include' }],
      sonarAlerts: [],
      gentleTip: 'Adicione #include "totvs.ch".',
      practiceDone: false,
    });

    render(
      <CodePractice
        exercise={exercise}
        savedCode={null}
        practiceDone={false}
        theme="dark"
        onValidateCode={onValidateCode}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /Pedir dica/i }));
    expect(screen.getByText('Dica 1')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Validar código/i }));
    expect(await screen.findByText(/Quase lá/i)).toBeInTheDocument();
  });
});

describe('Montagem completa de <App />', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  it('inicia em tema escuro por padrão, carrega /api/ranks e /api/health e exibe o mapa', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.endsWith('/api/ranks')) {
        return new Response(
          JSON.stringify({
            totalTopics: 2,
            completedTopics: 0,
            recommendedNextTopic: {
              rankSlug: 'rank-1-ferro',
              rankTitle: 'Rank 1 — Ferro',
              topicSlug: 'r1-ecossistema-protheus',
              topicTitle: 'O Ecossistema Protheus',
              estimatedMinutes: 4,
            },
            ranks: sampleRanks,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      if (url.endsWith('/api/health')) {
        return new Response(
          JSON.stringify({
            status: 'ok',
            persistenceMode: 'supabase',
            ranksCount: 6,
            topicsCount: 36,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response(JSON.stringify({ error: 'Não encontrado' }), { status: 404 });
    });

    render(<App />);

    expect(await screen.findByText(/Trilha de AdvPL & TLPP por Ranks/i)).toBeInTheDocument();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(screen.getByText(/Próximo passo recomendado/i)).toBeInTheDocument();
    expect(screen.getByText('Supabase PostgreSQL')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
