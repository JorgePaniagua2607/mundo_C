import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { describe, expect, it } from 'vitest';
import { chapters } from '../data/chapters';
import { RunCodeResponse, VirtualFile } from '../types/course';
import {
  countLineComments,
  stripCComments,
  validateChapterPractice,
} from './validator';

function runRealGcc(files: VirtualFile[]): RunCodeResponse {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vitest-gcc-'));
  try {
    const cFiles: string[] = [];
    for (const file of files) {
      fs.writeFileSync(path.join(dir, file.name), file.content, 'utf8');
      if (file.name.endsWith('.c')) {
        cFiles.push(file.name);
      }
    }
    const bin = path.join(dir, 'app');
    execFileSync('gcc', ['-Wall', ...cFiles, '-o', bin], {
      cwd: dir,
      stdio: 'pipe',
    });
    const stdout = execFileSync(bin, [], {
      cwd: dir,
      encoding: 'utf8',
      stdio: 'pipe',
    });
    return {
      compileSuccess: true,
      exitCode: 0,
      stdout,
      stderr: '',
      timedOut: false,
      diagnostics: [],
      executionTimeMs: 25,
    };
  } catch (err) {
    return {
      compileSuccess: false,
      exitCode: 1,
      stdout: '',
      stderr: err instanceof Error ? err.message : String(err),
      timedOut: false,
      diagnostics: [],
      executionTimeMs: 25,
    };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

describe('validator.ts — Utilidades léxicas de C', () => {
  it('cuenta comentarios // reales ignorando "//" dentro de cadenas literales', () => {
    const code = `
      // Comentario real 1
      printf("URL: http://ejemplo.com // no es comentario\\n");
      return 0; // Comentario real 2
    `;
    expect(countLineComments(code)).toBe(2);
  });

  it('elimina comentarios de línea y bloque sin alterar cadenas literales', () => {
    const code = `
      // printf("falso");
      /* if (x) { switch (y) {} } */
      printf("texto // conservado");
    `;
    const stripped = stripCComments(code);
    expect(stripped).not.toContain('falso');
    expect(stripped).not.toContain('switch');
    expect(stripped).toContain('printf("texto // conservado");');
  });
});

describe('validator.ts — Las 8 soluciones oficiales aprueban el 100% de sus reglas', () => {
  for (const chapter of chapters) {
    it(`aprueba al 100% la solución oficial de ${chapter.numberLabel}: ${chapter.title}`, () => {
      const run = runRealGcc(chapter.practice.solutionFiles);
      expect(run.compileSuccess).toBe(true);
      expect(run.exitCode).toBe(0);

      const validation = validateChapterPractice(
        chapter.id,
        chapter.practice.solutionFiles,
        run
      );

      expect(validation.passed).toBe(true);
      expect(validation.rules.length).toBeGreaterThan(0);
      for (const rule of validation.rules) {
        expect(rule.passed, `Falló regla ${rule.requirementId}: ${rule.detail}`).toBe(
          true
        );
      }
    });
  }
});

describe('validator.ts — Soluciones incompletas o erróneas fallan correctamente', () => {
  it('Cap 1: falla si falta la línea en blanco o usa un solo printf o menos de 2 comentarios', () => {
    const files: VirtualFile[] = [
      {
        name: 'main.c',
        content: `#include <stdio.h>
int main() {
    // Solo un comentario
    printf("--- TARJETA DE PROGRAMADOR ---\\nLenguaje: C\\nNivel: Principiante\\nMeta: Dominar la terminal\\n");
    return 0;
}`,
      },
    ];
    const run = runRealGcc(files);
    const res = validateChapterPractice(1, files, run);
    expect(res.passed).toBe(false);
    expect(res.rules.find((r) => r.requirementId === 'cap1-comments')?.passed).toBe(
      false
    );
    expect(
      res.rules.find((r) => r.requirementId === 'cap1-printf-count')?.passed
    ).toBe(false);
    expect(res.rules.find((r) => r.requirementId === 'cap1-output')?.passed).toBe(
      false
    );
  });

  it('Cap 2: falla si no usa %.1f o no declara const int NOTA_MINIMA = 51', () => {
    const files: VirtualFile[] = [
      {
        name: 'main.c',
        content: `#include <stdio.h>
int main() {
    int NOTA_MINIMA = 51;
    char nombre[] = "Luis";
    int edad = 19;
    float promedio = 87.456;
    int aprobado = 1;
    int notas[3] = {80, 85, 90};
    printf("%s %d %f %d %d %d %d\\n", nombre, edad, promedio, notas[0], notas[2], NOTA_MINIMA, aprobado);
    return 0;
}`,
      },
    ];
    const run = runRealGcc(files);
    const res = validateChapterPractice(2, files, run);
    expect(res.passed).toBe(false);
    expect(res.rules.find((r) => r.requirementId === 'cap2-const')?.passed).toBe(
      false
    );
    expect(res.rules.find((r) => r.requirementId === 'cap2-format')?.passed).toBe(
      false
    );
  });

  it('Cap 3: falla cuando divide entre 3 entero en vez de 3.0 truncando el promedio a 81.00', () => {
    const files: VirtualFile[] = [
      {
        name: 'main.c',
        content: `#include <stdio.h>
int main() {
    int s = 70 + 85 + 90;
    float promedio = s / 3;
    int asistencia = 80;
    int aprobo_nota = promedio >= 60;
    int buena_asistencia = asistencia >= 75;
    int curso_aprobado = aprobo_nota && buena_asistencia;
    int candidato_beca = (promedio >= 85) || (asistencia == 100);
    int necesita_refuerzo = (70 < 75) && (85 != 100);
    printf("%.2f %d %d %d %d %d\\n", promedio, aprobo_nota, buena_asistencia, curso_aprobado, candidato_beca, necesita_refuerzo);
    return 0;
}`,
      },
    ];
    const run = runRealGcc(files);
    const res = validateChapterPractice(3, files, run);
    expect(res.passed).toBe(false);
    expect(res.rules.find((r) => r.requirementId === 'cap3-div-float')?.passed).toBe(
      false
    );
    expect(res.rules.find((r) => r.requirementId === 'cap3-output')?.passed).toBe(
      false
    );
  });

  it('Cap 4: falla si olvida break; provocando fall-through en el switch', () => {
    const files: VirtualFile[] = [
      {
        name: 'main.c',
        content: `#include <stdio.h>
int main() {
    int saldo = 500, monto_retiro = 200, operacion = 2;
    if (monto_retiro <= 0) {
        printf("Error: monto invalido\\n");
    } else if (monto_retiro > saldo) {
        printf("Fondos insuficientes\\n");
    } else {
        printf("Retiro aprobado\\n");
    }
    switch (operacion) {
        case 1: printf("Operacion: Consultar saldo\\n");
        case 2: printf("Operacion: Retirar dinero\\n");
        case 3: printf("Operacion: Depositar dinero\\n");
        default: printf("Operacion desconocida\\n");
    }
    return 0;
}`,
      },
    ];
    const run = runRealGcc(files);
    const res = validateChapterPractice(4, files, run);
    expect(res.passed).toBe(false);
    expect(res.rules.find((r) => r.requirementId === 'cap4-switch')?.passed).toBe(
      false
    );
    expect(res.rules.find((r) => r.requirementId === 'cap4-output')?.passed).toBe(
      false
    );
  });

  it('Cap 5: falla cuando ocurre timeout por ciclo infinito en while', () => {
    const files: VirtualFile[] = [
      {
        name: 'main.c',
        content: `#include <stdio.h>
int main() {
    int bateria = 100;
    while (bateria > 0) {
        printf("Bateria restante: %d%%\\n", bateria);
    }
    return 0;
}`,
      },
    ];
    const timedOutRun: RunCodeResponse = {
      compileSuccess: true,
      exitCode: null,
      stdout: 'Bateria restante: 100%\n',
      stderr: 'Killed',
      timedOut: true,
      diagnostics: [],
      executionTimeMs: 3005,
    };
    const res = validateChapterPractice(5, files, timedOutRun);
    expect(res.passed).toBe(false);
    expect(
      res.rules.find((r) => r.requirementId === 'cap5-no-timeout')?.passed
    ).toBe(false);
  });

  it('Cap 6: falla si las funciones se definen debajo de main()', () => {
    const files: VirtualFile[] = [
      {
        name: 'main.c',
        content: `#include <stdio.h>
void mostrar_titulo(char texto[]);
int obtener_mayor(int arr[], int tamano);
void duplicar_elementos(int arr[], int tamano);

int main() {
    int datos[4] = {4, 15, 8, 2};
    mostrar_titulo("ANALISIS DE DATOS");
    printf("%d\\n", obtener_mayor(datos, 4));
    duplicar_elementos(datos, 4);
    printf("%d\\n", obtener_mayor(datos, 4));
    return 0;
}

void mostrar_titulo(char texto[]) { printf("=== %s ===\\n", texto); }
int obtener_mayor(int arr[], int tamano) {
    int m = arr[0];
    for (int i = 1; i < tamano; i++) if (arr[i] > m) m = arr[i];
    return m;
}
void duplicar_elementos(int arr[], int tamano) {
    for (int i = 0; i < tamano; i++) arr[i] *= 2;
}`,
      },
    ];
    const run = runRealGcc(files);
    const res = validateChapterPractice(6, files, run);
    expect(res.passed).toBe(false);
    expect(
      res.rules.find((r) => r.requirementId === 'cap6-funcs-above-main')?.passed
    ).toBe(false);
  });

  it('Cap 7: falla si todo está en un único archivo sin producto.h ni tienda.c', () => {
    const files: VirtualFile[] = [
      {
        name: 'main.c',
        content: `#include <stdio.h>
int main() {
    printf("Producto: A | Stock: 1 | Precio: $10.00\\n");
    printf("Producto: B | Stock: 2 | Precio: $20.00\\n");
    return 0;
}`,
      },
    ];
    const run = runRealGcc(files);
    const res = validateChapterPractice(7, files, run);
    expect(res.passed).toBe(false);
    expect(res.rules.find((r) => r.requirementId === 'cap7-files')?.passed).toBe(
      false
    );
  });

  it('Cap 8: falla si llama alerta_stock() directo en lugar de usar el puntero productos[i].avisar()', () => {
    const files: VirtualFile[] = [
      {
        name: 'main.c',
        content: `#include <stdio.h>
void alerta_stock() {
    printf("  -> [ALERTA] Reponer producto pronto.\\n");
}
struct Producto {
    char nombre[30];
    int cantidad;
    void (*avisar)();
};
int main() {
    const int LIMITE = 5;
    struct Producto productos[3] = {
        {"A", 10, alerta_stock},
        {"B", 2, alerta_stock},
        {"C", 8, alerta_stock}
    };
    for (int i = 0; i < 3; i++) {
        printf("%s: %d\\n", productos[i].nombre, productos[i].cantidad);
        if (productos[i].cantidad <= LIMITE) {
            alerta_stock();
        }
    }
    return 0;
}`,
      },
    ];
    const run = runRealGcc(files);
    const res = validateChapterPractice(8, files, run);
    expect(res.passed).toBe(false);
    expect(
      res.rules.find((r) => r.requirementId === 'cap8-invoke-dot')?.passed
    ).toBe(false);
  });
});
