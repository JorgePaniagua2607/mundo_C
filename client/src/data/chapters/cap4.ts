import { ChapterData } from '../../types/course';

export const cap4: ChapterData = {
  id: 4,
  slug: 'cap-4',
  numberLabel: 'Cap 4',
  title: 'Estructuras condicionales',
  theory: [
    {
      type: 'heading',
      level: 2,
      text: 'Condicional `if` / `else`',
    },
    {
      type: 'paragraph',
      text: 'Permite ejecutar un bloque de código solo si una condición es verdadera (distinta de `0`). Si es falsa (`0`), se ejecuta el bloque `else` (opcional).',
    },
    {
      type: 'list',
      items: [
        {
          text: 'La condición siempre va entre paréntesis `(...)` y el bloque de instrucciones entre llaves `{...}`.',
        },
      ],
    },
    {
      type: 'heading',
      level: 2,
      text: 'Condicionales múltiples con `else if`',
    },
    {
      type: 'paragraph',
      text: 'Se usa cuando hay más de dos caminos posibles. C evalúa las condiciones **de arriba hacia abajo** y ejecuta únicamente el primer bloque que resulte verdadero; los demás se ignoran. El `else` final atrapa cualquier caso que no cumplió ninguna condición anterior.',
    },
    {
      type: 'heading',
      level: 2,
      text: 'Condicional `switch` (`case`, `break`, `default`)',
    },
    {
      type: 'paragraph',
      text: 'Evalúa una sola variable de tipo **entero (`int`) o carácter (`char`)** contra varios valores exactos. Es más limpio que encadenar muchos `else if` con `==`.',
    },
    {
      type: 'list',
      items: [
        {
          text: '`case valor:`: Define el bloque a ejecutar si la variable coincide con `valor`. Para caracteres se usan comillas simples (ej. `\'A\'`).',
        },
        {
          text: '`break;`: Detiene el `switch` y sale de él. **Si olvidas el `break`, C seguirá ejecutando los casos de abajo en cascada (*fall-through*).**',
          isWarning: true,
        },
        {
          text: '`default:`: Se ejecuta si ningún `case` coincidió (equivale al `else`).',
        },
      ],
    },
  ],
  solved: {
    files: [
      {
        name: 'main.c',
        language: 'c',
        content: `#include <stdio.h>

int main() {
    int temperatura = 28;
    char opcion_menu = 'B';

    // 1. Condicional múltiple (if / else if / else)
    if (temperatura >= 30) {
        printf("Clima: Caluroso\\n");
    } else if (temperatura >= 18) {
        printf("Clima: Templado\\n");
    } else {
        printf("Clima: Frio\\n");
    }

    // 2. Condicional switch con caracteres
    switch (opcion_menu) {
        case 'A':
            printf("Menu: Iniciar juego\\n");
            break;
        case 'B':
            printf("Menu: Cargar partida\\n");
            break;
        case 'C':
            printf("Menu: Salir\\n");
            break;
        default:
            printf("Menu: Opcion no valida\\n");
            break;
    }

    return 0;
}`,
        explanations: [
          {
            lineNumber: 1,
            code: '#include <stdio.h>',
            concept: 'Librería estándar de entrada/salida',
            explanation:
              'Importa stdio.h para utilizar printf en cada rama condicional.',
            effect:
              'Habilita la salida de texto en pantalla.',
          },
          {
            lineNumber: 3,
            code: 'int main() {',
            concept: 'Punto de entrada main',
            explanation:
              'Inicia la función principal del programa.',
            effect:
              'Abre el bloque donde se evaluarán las estructuras condicionales.',
          },
          {
            lineNumber: 4,
            code: '    int temperatura = 28;',
            concept: 'Variable entera a evaluar',
            explanation:
              'Declara temperatura con el valor entero 28.',
            effect:
              'Almacena 28 en memoria para probarlo en la cadena if / else if / else.',
          },
          {
            lineNumber: 5,
            code: "    char opcion_menu = 'B';",
            concept: 'Variable de carácter (char) con comillas simples',
            explanation:
              "Declara un carácter individual 'B' usando comillas simples, apto para evaluarse en un switch.",
            effect:
              "Guarda el código del carácter 'B' en opcion_menu.",
          },
          {
            lineNumber: 7,
            code: '    // 1. Condicional múltiple (if / else if / else)',
            concept: 'Comentario de sección condicional',
            explanation:
              'Documenta el inicio de una evaluación secuencial de rangos.',
            effect:
              'Ignorado por el compilador.',
          },
          {
            lineNumber: 8,
            code: '    if (temperatura >= 30) {',
            concept: 'Condición inicial (if)',
            explanation:
              'Evalúa primero si temperatura (28) es mayor o igual a 30.',
            effect:
              'Resulta falsa (0), por lo que C salta su bloque interno y pasa al siguiente else if.',
          },
          {
            lineNumber: 9,
            code: '        printf("Clima: Caluroso\\n");',
            concept: 'Rama verdadera del primer if',
            explanation:
              'Imprimiría "Clima: Caluroso" únicamente si temperatura fuera >= 30.',
            effect:
              'No se ejecuta porque temperatura vale 28.',
          },
          {
            lineNumber: 10,
            code: '    } else if (temperatura >= 18) {',
            concept: 'Condición intermedia (else if)',
            explanation:
              'Como el primer if fue falso, evalúa si temperatura (28) es mayor o igual a 18.',
            effect:
              'Resulta verdadera (1); C entra en este bloque e ignorará el else restante.',
          },
          {
            lineNumber: 11,
            code: '        printf("Clima: Templado\\n");',
            concept: 'Ejecución del primer camino verdadero',
            explanation:
              'Ejecuta printf dentro del bloque que cumplió la condición >= 18.',
            effect:
              'Imprime "Clima: Templado" en la terminal.',
          },
          {
            lineNumber: 12,
            code: '    } else {',
            concept: 'Rama por defecto (else)',
            explanation:
              'Define el camino alternativo cuando ninguna condición anterior se cumple.',
            effect:
              'Se omite porque la rama else if anterior ya resultó verdadera.',
          },
          {
            lineNumber: 13,
            code: '        printf("Clima: Frio\\n");',
            concept: 'Cuerpo del bloque else',
            explanation:
              'Imprimiría "Clima: Frio" para temperaturas menores a 18.',
            effect:
              'No se ejecuta en esta corrida.',
          },
          {
            lineNumber: 14,
            code: '    }',
            concept: 'Cierre de estructura if / else if / else',
            explanation:
              'Finaliza la estructura condicional múltiple.',
            effect:
              'El flujo del programa continúa hacia el bloque switch.',
          },
          {
            lineNumber: 16,
            code: '    // 2. Condicional switch con caracteres',
            concept: 'Comentario del bloque switch',
            explanation:
              'Introduce la selección de menú mediante coincidencias exactas de carácter.',
            effect:
              'Ignorado por el compilador.',
          },
          {
            lineNumber: 17,
            code: '    switch (opcion_menu) {',
            concept: 'Encabezado switch',
            explanation:
              "Toma el valor de opcion_menu ('B') para compararlo contra cada etiqueta case.",
            effect:
              "Salta directamente a la etiqueta case que coincida con 'B'.",
          },
          {
            lineNumber: 18,
            code: "        case 'A':",
            concept: "Etiqueta case 'A'",
            explanation:
              "Verifica si opcion_menu coincide con el carácter 'A'.",
            effect:
              "No coincide con 'B', por lo que no entra aquí.",
          },
          {
            lineNumber: 19,
            code: '            printf("Menu: Iniciar juego\\n");',
            concept: "Acción del caso 'A'",
            explanation:
              'Imprimiría la opción de iniciar juego.',
            effect:
              'No se ejecuta.',
          },
          {
            lineNumber: 20,
            code: '            break;',
            concept: 'Sentencia break',
            explanation:
              "Cortaría la ejecución del switch al terminar el caso 'A'.",
            effect:
              'No se alcanza en esta ejecución.',
          },
          {
            lineNumber: 21,
            code: "        case 'B':",
            concept: "Etiqueta case 'B' coincidente",
            explanation:
              "Compara opcion_menu con 'B', encontrando una coincidencia exacta.",
            effect:
              'Activa la ejecución de las instrucciones a partir de este punto.',
          },
          {
            lineNumber: 22,
            code: '            printf("Menu: Cargar partida\\n");',
            concept: "Acción del caso 'B'",
            explanation:
              'Imprime en pantalla el mensaje correspondiente a la opción B del menú.',
            effect:
              'Imprime "Menu: Cargar partida" en la segunda línea de salida.',
          },
          {
            lineNumber: 23,
            code: '            break;',
            concept: 'Prevención de cascada (fall-through) con break',
            explanation:
              "Detiene inmediatamente el switch tras ejecutar el caso 'B'.",
            effect:
              "Sale del switch hacia la línea 33 evitando ejecutar por error 'C' y default.",
          },
          {
            lineNumber: 24,
            code: "        case 'C':",
            concept: "Etiqueta case 'C'",
            explanation:
              "Caso previsto cuando la opción elegida es 'C'.",
            effect:
              'Omitido gracias al break anterior.',
          },
          {
            lineNumber: 25,
            code: '            printf("Menu: Salir\\n");',
            concept: "Acción del caso 'C'",
            explanation:
              'Mostraría el mensaje para salir del juego.',
            effect:
              'No se ejecuta.',
          },
          {
            lineNumber: 26,
            code: '            break;',
            concept: "Salida del caso 'C'",
            explanation:
              'Evita caer en el bloque default.',
            effect:
              'No se ejecuta.',
          },
          {
            lineNumber: 27,
            code: '        default:',
            concept: 'Caso por defecto (default)',
            explanation:
              'Captura cualquier carácter que no sea A, B ni C.',
            effect:
              'Omitido porque ya coincidió el caso B.',
          },
          {
            lineNumber: 28,
            code: '            printf("Menu: Opcion no valida\\n");',
            concept: 'Mensaje de respaldo en default',
            explanation:
              'Informa al usuario cuando ingresa una opción inexistente.',
            effect:
              'No se ejecuta.',
          },
          {
            lineNumber: 29,
            code: '            break;',
            concept: 'Cierre explícito de default',
            explanation:
              'Buena práctica para mantener consistencia al final del switch.',
            effect:
              'No se ejecuta.',
          },
          {
            lineNumber: 30,
            code: '    }',
            concept: 'Fin del bloque switch',
            explanation:
              'Cierra las llaves del switch (opcion_menu).',
            effect:
              'Punto al que salta el break de la línea 23.',
          },
          {
            lineNumber: 32,
            code: '    return 0;',
            concept: 'Fin exitoso del programa',
            explanation:
              'Retorna 0 indicando ejecución sin errores.',
            effect:
              'Termina el proceso main.',
          },
          {
            lineNumber: 33,
            code: '}',
            concept: 'Cierre de main',
            explanation:
              'Cierra el cuerpo de la función principal.',
            effect:
              'Fin del programa.',
          },
        ],
      },
    ],
    outputHeader: '//Salida esperada',
    expectedOutput: `Clima: Templado
Menu: Cargar partida`,
  },
  practice: {
    prompt:
      'Escribe el código que simule la validación de un retiro bancario y un menú de operaciones:',
    instructions: [
      {
        type: 'list',
        items: [
          {
            text: 'Declara `int saldo = 500;`, `int monto_retiro = 200;` y `int operacion = 2;`.',
          },
          {
            text: 'Usa un `if` / `else if` / `else` para evaluar `monto_retiro`:',
            subitems: [
              'Si `monto_retiro` es menor o igual a `0`, imprime `"Error: monto invalido\\n"`.',
              'Si `monto_retiro` es mayor que `saldo`, imprime `"Fondos insuficientes\\n"`.',
              'En caso contrario, imprime `"Retiro aprobado\\n"`.',
            ],
          },
          {
            text: 'Usa un `switch` sobre la variable entera `operacion`:',
            subitems: [
              '`case 1`: imprime `"Operacion: Consultar saldo\\n"`.',
              '`case 2`: imprime `"Operacion: Retirar dinero\\n"`.',
              '`case 3`: imprime `"Operacion: Depositar dinero\\n"`.',
              '`default`: imprime `"Operacion desconocida\\n"`.',
              'No olvides el `break;` en cada caso.',
            ],
          },
        ],
      },
    ],
    requirements: [
      {
        id: 'cap4-if-chain',
        label: 'Usar estructura if / else if / else para validar monto_retiro',
      },
      {
        id: 'cap4-switch',
        label: 'Usar switch (operacion) con case 1, case 2, case 3, default y break;',
      },
      {
        id: 'cap4-output',
        label: 'Obtener la salida "Retiro aprobado" y "Operacion: Retirar dinero"',
      },
    ],
    starterFiles: [
      {
        name: 'main.c',
        content: `#include <stdio.h>

int main() {
    int saldo = 500;
    int monto_retiro = 200;
    int operacion = 2;

    // 1. Valida monto_retiro con if / else if / else

    // 2. Evalúa operacion con switch (case 1, 2, 3 y default)

    return 0;
}
`,
      },
    ],
    solutionFiles: [
      {
        name: 'main.c',
        content: `#include <stdio.h>

int main() {
    int saldo = 500;
    int monto_retiro = 200;
    int operacion = 2;

    if (monto_retiro <= 0) {
        printf("Error: monto invalido\\n");
    } else if (monto_retiro > saldo) {
        printf("Fondos insuficientes\\n");
    } else {
        printf("Retiro aprobado\\n");
    }

    switch (operacion) {
        case 1:
            printf("Operacion: Consultar saldo\\n");
            break;
        case 2:
            printf("Operacion: Retirar dinero\\n");
            break;
        case 3:
            printf("Operacion: Depositar dinero\\n");
            break;
        default:
            printf("Operacion desconocida\\n");
            break;
    }

    return 0;
}
`,
      },
    ],
  },
};
