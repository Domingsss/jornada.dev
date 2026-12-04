import { describe, expect, it } from 'vitest';
import { MAX_CODE_LENGTH, validateExerciseCode } from '../models/advplValidator.js';
import { CurriculumRepository } from '../models/curriculum/curriculumRepository.js';

const curriculum = new CurriculumRepository();

describe('advplValidator', () => {
  it('reprova código vazio com dica gentil', () => {
    const exercise = curriculum.findExerciseById(1)?.exercise;
    expect(exercise).toBeDefined();

    const result = validateExerciseCode(exercise!, '   \n  ');
    expect(result.passed).toBe(false);
    expect(result.checks[0]?.id).toBe('non-empty');
  });

  it('rejeita código acima do limite máximo de 20KB', () => {
    const exercise = curriculum.findExerciseById(1)?.exercise;
    const oversized = 'A'.repeat(MAX_CODE_LENGTH + 1);
    const result = validateExerciseCode(exercise!, oversized);

    expect(result.passed).toBe(false);
    expect(result.summary).toContain('20.000');
  });

  it('detecta regras globais do SonarQube TOTVS (CA2022, CA1004, CA3001, CA2004)', () => {
    const exercise = curriculum.findExerciseById(1)?.exercise;
    const badCode = `
#INCLUDE "totvs.ch"
User Function R1ECO01()
  Local cTabela := "SB1"
  DbSelectArea("SX3")
  ConOut("teste")
  StaticCall(OUTRO, Func)
Return .T.
`;
    const result = validateExerciseCode(exercise!, badCode);
    expect(result.passed).toBe(false);

    const ruleIds = result.sonarAlerts.map((alert) => alert.ruleId);
    expect(ruleIds).toContain('CA3001');
    expect(ruleIds).toContain('CA2004');
    expect(ruleIds).toContain('CA1004');
    expect(ruleIds).toContain('CA2022');
  });

  it('detecta chamada de tela dentro de transação (CA1002) e GetMV em loop (CA1003)', () => {
    const exercise = curriculum.findExerciseById(6)?.exercise;
    const badCode = `
#include "totvs.ch"
User Function R2WRK01(cCodigo, cLoja)
  Local aAreaSA1 := SA1->(FWGetArea())
  Local cParam := ""
  Begin Transaction
    MsgAlert("Erro")
  End Transaction
  While !Eof()
    cParam := SuperGetMV("MV_ESTADO", .F., "SP")
  EndDo
  If SA1->(DbSeek(xFilial("SA1") + cCodigo + cLoja))
    If RecLock("SA1", .F.)
      SA1->(MsUnlock())
    EndIf
  EndIf
  FWRestArea(aAreaSA1)
Return .T.
`;
    const result = validateExerciseCode(exercise!, badCode);
    const ruleIds = result.sonarAlerts.map((alert) => alert.ruleId);

    expect(result.passed).toBe(false);
    expect(ruleIds).toContain('CA1002');
    expect(ruleIds).toContain('CA1003');
  });

  it('detecta blocos desbalanceados (If sem EndIf)', () => {
    const exercise = curriculum.findExerciseById(9)?.exercise;
    const unbalanced = `
#include "totvs.ch"
User Function R3FLX01(aValores)
  Local nX := 0
  Local nTotal := 0
  If Len(aValores) > 0
    For nX := 1 To Len(aValores)
      nTotal += aValores[nX]
    Next nX
Return nTotal
`;
    const result = validateExerciseCode(exercise!, unbalanced);
    expect(result.passed).toBe(false);
    expect(result.checks.find((c) => c.id === 'balanced-blocks')?.passed).toBe(false);
  });

  it('aprova todas as soluções oficiais do currículo de 36 exercícios', () => {
    const exercises = curriculum.getOrderedTopics().map((item) => item.topic.exercise);
    expect(exercises).toHaveLength(36);

    for (const exercise of exercises) {
      const result = validateExerciseCode(exercise, exercise.solutionCode);
      expect(result.passed, `Solução falhou no exercício ${exercise.id}: ${exercise.title}`).toBe(
        true,
      );
      expect(result.sonarAlerts.filter((a) => a.severity === 'CRITICAL' || a.severity === 'MAJOR')).toHaveLength(0);
    }
  });
});
