import {
  RunCodeResponse,
  ValidationResult,
  ValidationRuleResult,
  VirtualFile,
} from '../types/course';

/**
 * Counts single-line `//` comments outside string literals.
 */
export function countLineComments(source: string): number {
  let count = 0;
  let inString = false;
  let inChar = false;
  let inBlockComment = false;

  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    const next = source[i + 1];

    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i++;
      }
      continue;
    }

    if (inString) {
      if (ch === '\\') {
        i++;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (inChar) {
      if (ch === '\\') {
        i++;
      } else if (ch === "'") {
        inChar = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === "'") {
      inChar = true;
    } else if (ch === '/' && next === '*') {
      inBlockComment = true;
      i++;
    } else if (ch === '/' && next === '/') {
      count++;
      while (i < source.length && source[i] !== '\n') {
        i++;
      }
    }
  }

  return count;
}

/**
 * Strips `//` and `/* ... *\/` comments while keeping string literals intact.
 */
export function stripCComments(source: string): string {
  let out = '';
  let inString = false;
  let inChar = false;
  let inLineComment = false;
  let inBlockComment = false;

  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    const next = source[i + 1];

    if (inLineComment) {
      if (ch === '\n') {
        inLineComment = false;
        out += '\n';
      }
      continue;
    }

    if (inBlockComment) {
      if (ch === '*' && next === '/') {
        inBlockComment = false;
        i++;
      } else if (ch === '\n') {
        out += '\n';
      }
      continue;
    }

    if (inString) {
      out += ch;
      if (ch === '\\' && next !== undefined) {
        out += next;
        i++;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (inChar) {
      out += ch;
      if (ch === '\\' && next !== undefined) {
        out += next;
        i++;
      } else if (ch === "'") {
        inChar = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
      out += ch;
    } else if (ch === "'") {
      inChar = true;
      out += ch;
    } else if (ch === '/' && next === '/') {
      inLineComment = true;
      i++;
    } else if (ch === '/' && next === '*') {
      inBlockComment = true;
      i++;
    } else {
      out += ch;
    }
  }

  return out;
}

function normalizeStdout(stdout: string): string {
  return stdout
    .replace(/\r\n/g, '\n')
    .trimEnd()
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n');
}

function combineRawCode(files: VirtualFile[]): string {
  return files.map((f) => f.content).join('\n');
}

function combineStrippedCode(files: VirtualFile[]): string {
  return files.map((f) => stripCComments(f.content)).join('\n');
}

export function validateChapterPractice(
  chapterId: number,
  files: VirtualFile[],
  run: RunCodeResponse
): ValidationResult {
  const execOk = run.compileSuccess && !run.timedOut && run.exitCode === 0;
  const stdout = normalizeStdout(run.stdout ?? '');
  const rawCode = combineRawCode(files);
  const code = combineStrippedCode(files);

  let rules: ValidationRuleResult[] = [];

  switch (chapterId) {
    case 1: {
      const commentCount = countLineComments(rawCode);
      const printfMatches = code.match(/\bprintf\s*\(/g) ?? [];
      const expectedCard = [
        '--- TARJETA DE PROGRAMADOR ---',
        '',
        'Lenguaje: C',
        'Nivel: Principiante',
        'Meta: Dominar la terminal',
      ].join('\n');

      rules = [
        {
          requirementId: 'cap1-comments',
          label: 'Incluir al menos 2 comentarios con //',
          passed: commentCount >= 2,
          detail:
            commentCount >= 2
              ? `Se detectaron ${commentCount} comentarios //.`
              : `Solo se detectaron ${commentCount} comentarios // (se requieren al menos 2).`,
        },
        {
          requirementId: 'cap1-printf-count',
          label: 'Usar mínimo 3 llamadas a printf',
          passed: printfMatches.length >= 3,
          detail:
            printfMatches.length >= 3
              ? `Se utilizaron ${printfMatches.length} llamadas a printf.`
              : `Se encontraron ${printfMatches.length} llamadas a printf (mínimo 3).`,
        },
        {
          requirementId: 'cap1-output',
          label:
            'Imprimir exactamente la TARJETA DE PROGRAMADOR con su línea en blanco',
          passed: execOk && stdout.trim() === expectedCard,
          detail: !execOk
            ? 'El programa debe compilar y terminar con código 0.'
            : stdout.trim() === expectedCard
            ? 'El formato visual y la línea en blanco coinciden exactamente.'
            : 'La salida impresa no coincide exactamente con la TARJETA DE PROGRAMADOR esperada.',
        },
      ];
      break;
    }

    case 2: {
      const hasConst = /\bconst\s+int\s+NOTA_MINIMA\s*=\s*51\s*;/.test(code);
      const hasCharArr = /\bchar\s+[a-zA-Z_]\w*\s*\[\s*\d*\s*\]/.test(code);
      const hasFloat = /\bfloat\s+[a-zA-Z_]\w*/.test(code);
      const hasAprobado = /\bint\s+aprobado\b/.test(code);
      const nonConstInts =
        code
          .replace(/\bconst\s+int\b/g, '')
          .replace(/\bint\s+main\s*\(/g, '')
          .replace(/\bint\s+notas\s*\[/g, '')
          .match(/\bint\s+[a-zA-Z_]\w*/g) ?? [];
      const varsOk =
        hasCharArr && hasFloat && hasAprobado && nonConstInts.length >= 2;

      const hasNotasArray = /\bint\s+notas\s*\[\s*3\s*\]/.test(code);
      const hasNotas0 = /\bnotas\s*\[\s*0\s*\]/.test(code);
      const hasNotas2 = /\bnotas\s*\[\s*2\s*\]/.test(code);
      const arrayOk = hasNotasArray && hasNotas0 && hasNotas2;

      const hasOneDecimalFmt = /%.1f/.test(code);
      const hasOneDecimalOut = /(?:^|[^\d.])\d+\.\d(?!\d)/.test(stdout);
      const has51Out = /\b51\b/.test(stdout);
      const formatOk =
        execOk &&
        hasOneDecimalFmt &&
        hasOneDecimalOut &&
        has51Out &&
        stdout.trim().length > 10;

      rules = [
        {
          requirementId: 'cap2-const',
          label: 'Declarar const int NOTA_MINIMA = 51;',
          passed: hasConst,
          detail: hasConst
            ? 'Constante NOTA_MINIMA declarada correctamente.'
            : 'Falta declarar exactamente const int NOTA_MINIMA = 51;.',
        },
        {
          requirementId: 'cap2-vars',
          label:
            'Declarar char[] nombre, int edad, float promedio e int aprobado',
          passed: varsOk,
          detail: varsOk
            ? 'Variables de nombre (char[]), edad (int), promedio (float) y aprobado (int) detectadas.'
            : 'Verifica haber declarado char[] para nombre, int para edad, float para promedio e int aprobado.',
        },
        {
          requirementId: 'cap2-array',
          label:
            'Declarar arreglo int notas[3] y acceder a notas[0] y notas[2]',
          passed: arrayOk,
          detail: arrayOk
            ? 'Arreglo notas[3] declarado y accedido en índices 0 y 2.'
            : 'Debes declarar int notas[3] y mostrar notas[0] y notas[2].',
        },
        {
          requirementId: 'cap2-format',
          label:
            'Imprimir promedio con %.1f junto a notas, NOTA_MINIMA y estado booleano',
          passed: formatOk,
          detail: formatOk
            ? 'Salida coherente con formato %.1f, notas, nota mínima (51) y estado booleano.'
            : 'Asegúrate de usar %.1f en printf y mostrar promedio, notas[0], notas[2], NOTA_MINIMA y aprobado.',
        },
      ];
      break;
    }

    case 3: {
      const hasFloatDiv = /\/\s*3\.0f?\b/.test(code);
      const requiredVars = [
        'aprobo_nota',
        'buena_asistencia',
        'curso_aprobado',
        'candidato_beca',
        'necesita_refuerzo',
      ];
      const allVarsPresent = requiredVars.every((v) =>
        new RegExp(`\\bint\\s+${v}\\b`).test(code)
      );
      const hasLogicalOps = /&&/.test(code) && /\|\|/.test(code);
      const varsOk = allVarsPresent && hasLogicalOps;

      const hasAvg8167 = /\b81\.67\b/.test(stdout);
      // Strip 81.67 and parenthesized hints like (>= 60) before extracting 1/0 boolean outputs
      const cleanedForBooleans = stdout
        .replace(/81\.67/g, '')
        .replace(/\([^)]*\)/g, '');
      const boolTokens = cleanedForBooleans.match(/\b[01]\b/g) ?? [];
      const expectedBools = ['1', '1', '1', '0', '1'];
      const boolsMatch =
        boolTokens.length === 5 &&
        expectedBools.every((val, i) => boolTokens[i] === val);

      rules = [
        {
          requirementId: 'cap3-div-float',
          label:
            'Calcular promedio dividiendo entre 3.0 para conservar decimales (81.67)',
          passed: hasFloatDiv,
          detail: hasFloatDiv
            ? 'División flotante entre 3.0 detectada.'
            : 'Divide la suma de notas entre 3.0 (no entre 3 entero) para no truncar los decimales.',
        },
        {
          requirementId: 'cap3-vars',
          label:
            'Definir las 5 evaluaciones (aprobo_nota, buena_asistencia, curso_aprobado, candidato_beca, necesita_refuerzo)',
          passed: varsOk,
          detail: varsOk
            ? 'Las 5 variables enteras y los operadores && y || están presentes.'
            : 'Declara las 5 variables int pedidas usando operadores comparativos, && y ||.',
        },
        {
          requirementId: 'cap3-output',
          label:
            'Imprimir promedio 81.67 y los resultados exactos 1/0 de las 5 evaluaciones',
          passed: execOk && hasAvg8167 && boolsMatch,
          detail: !execOk
            ? 'El programa debe compilar y ejecutarse sin errores.'
            : !hasAvg8167
            ? 'La salida debe mostrar el promedio 81.67 con 2 decimales (%.2f).'
            : boolsMatch
            ? 'Promedio 81.67 y evaluaciones booleanas (1, 1, 1, 0, 1) verificadas.'
            : `Los valores booleanos impresos (${boolTokens.join(', ') || 'ninguno'}) no coinciden con 1, 1, 1, 0, 1.`,
        },
      ];
      break;
    }

    case 4: {
      const hasIf = /\bif\s*\(/.test(code);
      const hasElseIf = /\belse\s+if\s*\(/.test(code);
      const hasFinalElse = /\belse\s*\{/.test(code);
      const ifChainOk = hasIf && hasElseIf && hasFinalElse;

      const hasSwitch = /\bswitch\s*\(\s*operacion\s*\)/.test(code);
      const hasCases =
        /\bcase\s+1\s*:/.test(code) &&
        /\bcase\s+2\s*:/.test(code) &&
        /\bcase\s+3\s*:/.test(code) &&
        /\bdefault\s*:/.test(code);
      const breakCount = (code.match(/\bbreak\s*;/g) ?? []).length;
      const switchOk = hasSwitch && hasCases && breakCount >= 3;

      const hasRetiro = stdout.includes('Retiro aprobado');
      const hasOpRetirar = stdout.includes('Operacion: Retirar dinero');
      const noFallthrough =
        !stdout.includes('Operacion: Depositar dinero') &&
        !stdout.includes('Operacion desconocida');
      const outputOk = execOk && hasRetiro && hasOpRetirar && noFallthrough;

      rules = [
        {
          requirementId: 'cap4-if-chain',
          label: 'Usar estructura if / else if / else para validar monto_retiro',
          passed: ifChainOk,
          detail: ifChainOk
            ? 'Estructura condicional múltiple if / else if / else detectada.'
            : 'Usa bloques if, else if y else con llaves {...} para evaluar monto_retiro.',
        },
        {
          requirementId: 'cap4-switch',
          label:
            'Usar switch (operacion) con case 1, case 2, case 3, default y break;',
          passed: switchOk,
          detail: switchOk
            ? 'Bloque switch completo con casos 1..3, default y sentencias break.'
            : 'Verifica incluir switch (operacion) con case 1, case 2, case 3, default y break; en cada caso.',
        },
        {
          requirementId: 'cap4-output',
          label:
            'Obtener la salida "Retiro aprobado" y "Operacion: Retirar dinero"',
          passed: outputOk,
          detail: outputOk
            ? 'Salida exacta verificada sin caída en cascada (fall-through).'
            : 'La salida debe mostrar "Retiro aprobado" y únicamente "Operacion: Retirar dinero".',
        },
      ];
      break;
    }

    case 5: {
      const noTimeoutOk = execOk;
      const hasArrayInit =
        /\bint\s+puntos\s*\[\s*5\s*\]\s*=\s*\{\s*2\s*,\s*4\s*,\s*6\s*,\s*8\s*,\s*10\s*\}/.test(
          code
        );
      const hasForLoop = /\bfor\s*\(/.test(code);

      const batteryStartIdx = stdout.indexOf('Bateria restante:');
      const beforeBattery =
        batteryStartIdx >= 0 ? stdout.slice(0, batteryStartIdx) : stdout;
      const doubledSeqOk = /\b4\b[\s\S]*\b8\b[\s\S]*\b12\b[\s\S]*\b16\b[\s\S]*\b20\b/.test(
        beforeBattery
      );
      const forDoubleOk = execOk && hasArrayInit && hasForLoop && doubledSeqOk;

      const hasWhile = /\bwhile\s*\(/.test(code);
      const batteryLinesOk =
        /Bateria restante:\s*100%[\s\S]*Bateria restante:\s*75%[\s\S]*Bateria restante:\s*50%[\s\S]*Bateria restante:\s*25%[\s\S]*Bateria agotada\./.test(
          stdout
        ) && !/Bateria restante:\s*0%/.test(stdout);
      const whileOk = execOk && hasWhile && batteryLinesOk;

      rules = [
        {
          requirementId: 'cap5-no-timeout',
          label: 'Ejecutar sin caer en ciclo infinito (sin timeout)',
          passed: noTimeoutOk,
          detail: run.timedOut
            ? 'El programa excedió 3 segundos (ciclo infinito detectado).'
            : noTimeoutOk
            ? 'El programa terminó limpiamente sin ciclos infinitos.'
            : 'Compila y ejecuta el programa sin errores.',
        },
        {
          requirementId: 'cap5-for-double',
          label:
            'Recorrer puntos[5] = {2, 4, 6, 8, 10} con for, duplicar e imprimir 4, 8, 12, 16, 20',
          passed: forDoubleOk,
          detail: forDoubleOk
            ? 'Arreglo puntos[5] duplicado e impreso correctamente (4, 8, 12, 16, 20).'
            : 'Declara puntos[5] = {2, 4, 6, 8, 10}, duplícalo en un for e imprime 4, 8, 12, 16 y 20.',
        },
        {
          requirementId: 'cap5-while-battery',
          label:
            'Usar bucle while imprimiendo "Bateria restante: 100%" hasta "25%" y "Bateria agotada."',
          passed: whileOk,
          detail: whileOk
            ? 'Secuencia de descarga de batería de 100% a 25% y mensaje "Bateria agotada." verificados.'
            : 'Verifica imprimir "Bateria restante: %d%%\\n" de 100% a 25% restando 25 y cerrar con "Bateria agotada.\\n".',
        },
      ];
      break;
    }

    case 6: {
      const mainMatch = /\bint\s+main\s*\(/.exec(code);
      const beforeMain = mainMatch ? code.slice(0, mainMatch.index) : '';
      const hasMostrar =
        /\bvoid\s+mostrar_titulo\s*\(\s*char\s+\w+\s*\[\s*\d*\s*\]\s*\)\s*\{/.test(
          beforeMain
        );
      const hasObtener =
        /\bint\s+obtener_mayor\s*\(\s*int\s+\w+\s*\[\s*\d*\s*\]\s*,\s*int\s+\w+\s*\)\s*\{/.test(
          beforeMain
        );
      const hasDuplicar =
        /\bvoid\s+duplicar_elementos\s*\(\s*int\s+\w+\s*\[\s*\d*\s*\]\s*,\s*int\s+\w+\s*\)\s*\{/.test(
          beforeMain
        );
      const funcsAboveOk =
        Boolean(mainMatch) && hasMostrar && hasObtener && hasDuplicar;

      const headerOk = execOk && stdout.includes('=== ANALISIS DE DATOS ===');
      const afterHeader = headerOk
        ? stdout.slice(
            stdout.indexOf('=== ANALISIS DE DATOS ===') +
              '=== ANALISIS DE DATOS ==='.length
          )
        : '';
      const maxValuesOk =
        execOk && /\b15\b[\s\S]*\b30\b/.test(afterHeader);

      rules = [
        {
          requirementId: 'cap6-funcs-above-main',
          label:
            'Definir mostrar_titulo, obtener_mayor y duplicar_elementos arriba de main()',
          passed: funcsAboveOk,
          detail: funcsAboveOk
            ? 'Las 3 funciones están definidas con sus firmas exactas arriba de main().'
            : 'Define void mostrar_titulo(char texto[]), int obtener_mayor(int arr[], int tamano) y void duplicar_elementos(int arr[], int tamano) antes de main().',
        },
        {
          requirementId: 'cap6-header-output',
          label: 'Imprimir el encabezado "=== ANALISIS DE DATOS ==="',
          passed: headerOk,
          detail: headerOk
            ? 'Encabezado "=== ANALISIS DE DATOS ===" impreso correctamente.'
            : 'Llama a mostrar_titulo("ANALISIS DE DATOS") para imprimir "=== ANALISIS DE DATOS ===".',
        },
        {
          requirementId: 'cap6-max-values',
          label:
            'Calcular e imprimir el máximo inicial (15) y el nuevo máximo tras duplicar (30)',
          passed: maxValuesOk,
          detail: maxValuesOk
            ? 'Máximo inicial 15 y nuevo máximo 30 verificados en la salida.'
            : 'Imprime el máximo inicial (15), llama a duplicar_elementos(datos, 4) e imprime el nuevo máximo (30).',
        },
      ];
      break;
    }

    case 7: {
      const headerFile = files.find((f) => f.name === 'producto.h');
      const tiendaFile = files.find((f) => f.name === 'tienda.c');
      const filesExist = Boolean(headerFile && tiendaFile);

      const headerCode = headerFile ? stripCComments(headerFile.content) : '';
      const tiendaCode = tiendaFile ? stripCComments(tiendaFile.content) : '';

      const hasStructProducto =
        /\bstruct\s+Producto\s*\{[\s\S]*?char\s+nombre\s*\[\s*50\s*\][\s\S]*?int\s+stock[\s\S]*?float\s+precio[\s\S]*?\}\s*;/.test(
          headerCode
        );
      const hasImprimirFn =
        /\bvoid\s+imprimir_producto\s*\(\s*struct\s+Producto\s+\w+\s*\)\s*\{[\s\S]*?printf\s*\(\s*"[^"]*%s[^"]*%d[^"]*%.2f[^"]*"/.test(
          headerCode
        );
      const headerOk = hasStructProducto && hasImprimirFn;

      const hasIncludeLocal = /#include\s*"producto\.h"/.test(tiendaCode);
      const callMatches =
        tiendaCode.match(/\bimprimir_producto\s*\(/g) ?? [];
      const includeAndCallsOk = hasIncludeLocal && callMatches.length >= 2;

      const nonEmptyLines = stdout
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l.length > 0);
      const linesWithPrice = nonEmptyLines.filter((l) => /\d+\.\d{2}/.test(l));
      const outputOk =
        execOk && nonEmptyLines.length >= 2 && linesWithPrice.length >= 2;

      rules = [
        {
          requirementId: 'cap7-files',
          label: 'Mantener los dos archivos requeridos: producto.h y tienda.c',
          passed: filesExist,
          detail: filesExist
            ? 'Archivos producto.h y tienda.c presentes en el proyecto.'
            : 'El espacio de trabajo debe contener exactamente producto.h y tienda.c.',
        },
        {
          requirementId: 'cap7-header-struct',
          label:
            'Definir struct Producto e imprimir_producto con %s, %d y %.2f en producto.h',
          passed: headerOk,
          detail: headerOk
            ? 'struct Producto e imprimir_producto con %s, %d y %.2f verificados en producto.h.'
            : 'En producto.h define struct Producto (nombre[50], stock, precio) y void imprimir_producto(struct Producto p) con un printf usando %s, %d y %.2f.',
        },
        {
          requirementId: 'cap7-include-local',
          label: 'Incluir #include "producto.h" en tienda.c',
          passed: includeAndCallsOk,
          detail: includeAndCallsOk
            ? 'tienda.c incluye "producto.h" e invoca imprimir_producto para 2 productos.'
            : 'Incluye #include "producto.h" en tienda.c y llama dos veces a imprimir_producto.',
        },
        {
          requirementId: 'cap7-output',
          label:
            'Crear e imprimir 2 productos distintos usando imprimir_producto',
          passed: outputOk,
          detail: outputOk
            ? 'Salida de 2 productos con precios formateados a 2 decimales verificada.'
            : 'El programa debe compilar ambos archivos y mostrar 2 productos en pantalla.',
        },
      ];
      break;
    }

    case 8: {
      const hasAlertaFn =
        /\bvoid\s+alerta_stock\s*\(\s*(?:void)?\s*\)\s*\{[\s\S]*?->\s*\[ALERTA\]\s*Reponer producto pronto\./.test(
          code
        );
      const hasStructPtr =
        /\bstruct\s+Producto\s*\{[\s\S]*?char\s+nombre\s*\[\s*30\s*\][\s\S]*?int\s+cantidad[\s\S]*?void\s*\(\s*\*\s*avisar\s*\)\s*\(\s*(?:void)?\s*\)[\s\S]*?\}\s*;/.test(
          code
        );
      const hasLimite = /\bconst\s+int\s+LIMITE\s*=\s*5\s*;/.test(code);
      const hasArr3 =
        /\bstruct\s+Producto\s+([a-zA-Z_]\w*)\s*\[\s*3\s*\]/.exec(code);
      const hasFor = /\bfor\s*\(/.test(code);
      const hasAlertaAssigned =
        (code.match(/\balerta_stock\b/g) ?? []).length >= 2;
      const constArrayLoopOk =
        hasLimite && Boolean(hasArr3) && hasFor && hasAlertaAssigned;

      const hasDotInvoke =
        /\b[a-zA-Z_]\w*\s*\[\s*[a-zA-Z_0-9]+\s*\]\s*\.\s*avisar\s*\(\s*\)\s*;/.test(
          code
        );
      const hasAlertStdout = stdout.includes(
        '-> [ALERTA] Reponer producto pronto.'
      );
      const invokeOk = execOk && hasDotInvoke && hasAlertStdout;

      rules = [
        {
          requirementId: 'cap8-func-alerta',
          label:
            'Definir void alerta_stock() con el mensaje de alerta requerido',
          passed: hasAlertaFn,
          detail: hasAlertaFn
            ? 'Función void alerta_stock() definida con el texto de alerta exacto.'
            : 'Crea void alerta_stock() que imprima " -> [ALERTA] Reponer producto pronto.\\n".',
        },
        {
          requirementId: 'cap8-struct-ptr',
          label:
            'Definir struct Producto con char nombre[30], int cantidad y void (*avisar)()',
          passed: hasStructPtr,
          detail: hasStructPtr
            ? 'struct Producto incluye char nombre[30], int cantidad y el puntero void (*avisar)().'
            : 'Verifica los tres campos de struct Producto: char nombre[30]; int cantidad; void (*avisar)();.',
        },
        {
          requirementId: 'cap8-const-array-loop',
          label:
            'Declarar const int LIMITE = 5, arreglo de 3 productos y recorrerlo con for',
          passed: constArrayLoopOk,
          detail: constArrayLoopOk
            ? 'Constante LIMITE = 5, arreglo de 3 structs con alerta_stock y bucle for verificados.'
            : 'En main() declara const int LIMITE = 5;, un arreglo struct Producto de tamaño 3 enlazando alerta_stock y recórrelo con for.',
        },
        {
          requirementId: 'cap8-invoke-dot',
          label:
            'Invocar productos[i].avisar() cuando cantidad <= LIMITE y mostrar la alerta en salida',
          passed: invokeOk,
          detail: invokeOk
            ? 'Invocación por puntero con punto (.) y salida "-> [ALERTA] Reponer producto pronto." verificadas.'
            : 'Asegúrate de invocar productos[i].avisar(); cuando cantidad <= LIMITE y que al menos un producto tenga stock <= 5.',
        },
      ];
      break;
    }

    default:
      break;
  }

  const allRulesPassed = rules.length > 0 && rules.every((r) => r.passed);
  const passed = execOk && allRulesPassed;

  let summary = '';
  if (!run.compileSuccess) {
    summary = 'La compilación con gcc falló. Revisa la pestaña Problemas.';
  } else if (run.timedOut) {
    summary = 'La ejecución excedió el tiempo límite de 3 segundos.';
  } else if (run.exitCode !== 0) {
    summary = `El programa terminó con código de salida distinto de cero (${run.exitCode}).`;
  } else if (passed) {
    summary = '¡Práctica superada! Cumpliste el 100% de los requisitos del capítulo.';
  } else {
    const passedCount = rules.filter((r) => r.passed).length;
    summary = `Compiló correctamente, pero faltan requisitos por cumplir (${passedCount}/${rules.length}).`;
  }

  return {
    passed,
    summary,
    rules,
  };
}

/**
 * Computes real-time static hints while typing in the editor, merging with the last execution result if available.
 */
export function evaluateLiveChecklist(
  chapterId: number,
  files: VirtualFile[],
  lastRun: RunCodeResponse | null
): Record<string, 'passed' | 'pending' | 'failed'> {
  const syntheticRun: RunCodeResponse = lastRun ?? {
    compileSuccess: false,
    exitCode: null,
    stdout: '',
    stderr: '',
    timedOut: false,
    diagnostics: [],
    executionTimeMs: 0,
  };

  const result = validateChapterPractice(chapterId, files, syntheticRun);
  const statusMap: Record<string, 'passed' | 'pending' | 'failed'> = {};

  for (const rule of result.rules) {
    if (rule.passed) {
      statusMap[rule.requirementId] = 'passed';
    } else if (lastRun) {
      statusMap[rule.requirementId] = 'failed';
    } else {
      statusMap[rule.requirementId] = 'pending';
    }
  }

  return statusMap;
}
