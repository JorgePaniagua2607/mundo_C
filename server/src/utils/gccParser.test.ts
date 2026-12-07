import { describe, expect, it } from 'vitest';
import { parseGccStderr } from './gccParser.js';
import { validateFilesPayload } from '../routes/run.js';

describe('gccParser.ts — parseGccStderr', () => {
  it('parsea errores de sintaxis con archivo, línea, columna y mensaje limpio', () => {
    const stderr = `main.c: In function 'main':
main.c:5:31: error: expected ';' before 'return'
    5 |     printf("Hola")
      |                               ^
      |                               ;
    6 |     return 0;`;

    const diags = parseGccStderr(stderr);
    expect(diags).toEqual([
      {
        file: 'main.c',
        line: 5,
        column: 31,
        severity: 'error',
        message: "expected ';' before 'return'",
      },
    ]);
  });

  it('parsea errores multi-archivo (cabecera .h + .c), warnings, notes y limpia prefijo /workspace/', () => {
    const stderr = `/workspace/producto.h:8:12: warning: unused variable 'tmp' [-Wunused-variable]
./tienda.c:1:10: fatal error: modulo_inexistente.h: No such file or directory
producto.h:12:5: note: declared here`;

    const diags = parseGccStderr(stderr);
    expect(diags).toEqual([
      {
        file: 'producto.h',
        line: 8,
        column: 12,
        severity: 'warning',
        message: "unused variable 'tmp' [-Wunused-variable]",
      },
      {
        file: 'tienda.c',
        line: 1,
        column: 10,
        severity: 'error',
        message: 'modulo_inexistente.h: No such file or directory',
      },
      {
        file: 'producto.h',
        line: 12,
        column: 5,
        severity: 'note',
        message: 'declared here',
      },
    ]);
  });

  it('tolera diagnósticos sin número de columna asignando columna 1', () => {
    const stderr = `tienda.c:14: error: undefined reference to 'imprimir_producto'`;
    const diags = parseGccStderr(stderr);
    expect(diags).toEqual([
      {
        file: 'tienda.c',
        line: 14,
        column: 1,
        severity: 'error',
        message: "undefined reference to 'imprimir_producto'",
      },
    ]);
  });
});

describe('routes/run.ts — validateFilesPayload sanitización de seguridad', () => {
  it('acepta proyectos multi-archivo válidos (.h y .c)', () => {
    const res = validateFilesPayload([
      { name: 'producto.h', content: 'struct Producto { int stock; };' },
      { name: 'tienda.c', content: '#include "producto.h"\nint main(){return 0;}' },
    ]);
    expect(res.ok).toBe(true);
  });

  it('rechaza intentos de path traversal (.. o / o \\) y extensiones prohibidas', () => {
    expect(
      validateFilesPayload([{ name: '../secret.c', content: 'int main(){}' }]).ok
    ).toBe(false);
    expect(
      validateFilesPayload([{ name: 'sub/main.c', content: 'int main(){}' }]).ok
    ).toBe(false);
    expect(
      validateFilesPayload([{ name: 'script.sh', content: 'echo 1' }]).ok
    ).toBe(false);
  });

  it('rechaza workspaces sin ningún archivo .c o con nombres duplicados', () => {
    expect(
      validateFilesPayload([{ name: 'solo_header.h', content: 'int x;' }]).ok
    ).toBe(false);
    expect(
      validateFilesPayload([
        { name: 'main.c', content: 'int main(){}' },
        { name: 'main.c', content: 'int main(){}' },
      ]).ok
    ).toBe(false);
  });
});
