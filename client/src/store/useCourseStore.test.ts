import { beforeEach, describe, expect, it } from 'vitest';
import { useCourseStore } from './useCourseStore';
import { RunCodeResponse, ValidationResult } from '../types/course';

const FAILED_RUN: RunCodeResponse = {
  compileSuccess: false,
  exitCode: 1,
  stdout: '',
  stderr: 'main.c:4:5: error: syntax error',
  timedOut: false,
  diagnostics: [
    {
      file: 'main.c',
      line: 4,
      column: 5,
      severity: 'error',
      message: 'syntax error',
    },
  ],
  executionTimeMs: 120,
};

const FAILED_VALIDATION: ValidationResult = {
  passed: false,
  summary: 'Fallo de compilación',
  rules: [],
};

const PASSED_RUN: RunCodeResponse = {
  compileSuccess: true,
  exitCode: 0,
  stdout: 'OK\n',
  stderr: '',
  timedOut: false,
  diagnostics: [],
  executionTimeMs: 120,
};

const PASSED_VALIDATION: ValidationResult = {
  passed: true,
  summary: 'Superado',
  rules: [
    {
      requirementId: 'r1',
      label: 'Regla 1',
      passed: true,
      detail: 'OK',
    },
  ],
};

describe('useCourseStore — Regla de 3 intentos fallidos + hash anti-spam', () => {
  beforeEach(() => {
    const store = useCourseStore.getState();
    store.resetWorkspace(1);
    useCourseStore.setState((s) => ({
      chapterStates: {
        ...s.chapterStates,
        1: {
          ...s.chapterStates[1],
          failedAttempts: 0,
          lastFailedHash: null,
          practiceCompleted: false,
        },
      },
    }));
  });

  it('incrementa failedAttempts solo cuando el contenido cambia entre fallos y desbloquea al 3er intento', () => {
    const store = useCourseStore.getState();

    // Intento fallido #1
    store.updateFileContent(1, 'main.c', 'int main() { error1 }');
    store.recordExecutionOutcome(1, FAILED_RUN, FAILED_VALIDATION);
    expect(useCourseStore.getState().chapterStates[1].failedAttempts).toBe(1);

    // Spam con el mismo código (o espacios al final): NO incrementa
    store.updateFileContent(1, 'main.c', 'int main() { error1 }   \n');
    store.recordExecutionOutcome(1, FAILED_RUN, FAILED_VALIDATION);
    expect(useCourseStore.getState().chapterStates[1].failedAttempts).toBe(1);

    // Intento fallido #2 con código distinto
    store.updateFileContent(1, 'main.c', 'int main() { error2 }');
    store.recordExecutionOutcome(1, FAILED_RUN, FAILED_VALIDATION);
    expect(useCourseStore.getState().chapterStates[1].failedAttempts).toBe(2);

    // Intento fallido #3 con código distinto -> desbloquea (>= 3)
    store.updateFileContent(1, 'main.c', 'int main() { error3 }');
    store.recordExecutionOutcome(1, FAILED_RUN, FAILED_VALIDATION);
    expect(useCourseStore.getState().chapterStates[1].failedAttempts).toBe(3);
  });

  it('carga la solución oficial multi-archivo en el editor (Cap. 7: producto.h y tienda.c)', () => {
    const store = useCourseStore.getState();
    store.deleteFile(7, 'producto.h');
    expect(useCourseStore.getState().chapterStates[7].files).toHaveLength(1);

    store.loadOfficialSolution(7);
    const ch7 = useCourseStore.getState().chapterStates[7];
    expect(ch7.files.map((f) => f.name)).toEqual(['producto.h', 'tienda.c']);
    expect(ch7.files[0].content).toContain('struct Producto');
    expect(ch7.files[1].content).toContain('#include "producto.h"');
  });

  it('marca practiceCompleted=true cuando compilación y validación aprueban', () => {
    const store = useCourseStore.getState();
    store.recordExecutionOutcome(1, PASSED_RUN, PASSED_VALIDATION);
    expect(useCourseStore.getState().chapterStates[1].practiceCompleted).toBe(
      true
    );
    expect(useCourseStore.getState().chapterStates[1].failedAttempts).toBe(0);
  });
});
