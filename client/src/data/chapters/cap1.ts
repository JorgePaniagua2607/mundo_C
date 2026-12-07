import { ChapterData } from '../../types/course';

export const cap1: ChapterData = {
  id: 1,
  slug: 'cap-1',
  numberLabel: 'Cap 1',
  title: 'Tu primer programa y uso básico de printf',
  theory: [
    {
      type: 'heading',
      level: 2,
      text: 'Estructura mínima de un programa',
    },
    {
      type: 'paragraph',
      text: 'Todo programa en C necesita tres piezas base para funcionar:',
    },
    {
      type: 'list',
      items: [
        {
          text: '`#include <stdio.h>`: Directiva que importa la librería estándar de entrada y salida (*Standard Input/Output*). Sin ella, el compilador no sabe qué es `printf`.',
        },
        {
          text: '`int main()`: Es el punto de entrada. El programa siempre empieza a ejecutarse desde la llave de apertura `{` de `main`.',
        },
        {
          text: '`return 0;`: Indica al sistema operativo que el programa terminó correctamente (cualquier número distinto de 0 suele señalar un error).',
        },
      ],
    },
    {
      type: 'heading',
      level: 2,
      text: 'Uso básico de `printf`',
    },
    {
      type: 'paragraph',
      text: 'Imprime texto literal en la pantalla. El texto debe ir entre comillas dobles (`"..."`) y la instrucción siempre cierra con punto y coma (`;`).',
    },
    {
      type: 'heading',
      level: 2,
      text: 'Compilación y ejecución desde la terminal',
    },
    {
      type: 'paragraph',
      text: 'C no se ejecuta directamente; primero un compilador (como `gcc`) traduce tu archivo `.c` a código máquina:',
    },
    {
      type: 'list',
      items: [
        {
          text: '**Compilar:** `gcc archivo.c -o mi_programa` (la bandera `-o` define el nombre del ejecutable).',
        },
        {
          text: '**Ejecutar:** `./mi_programa`',
        },
      ],
    },
    {
      type: 'heading',
      level: 2,
      text: 'Saltos de línea (`\\n`) y ejecución encadenada',
    },
    {
      type: 'list',
      items: [
        {
          text: '`printf` no agrega saltos de línea automáticamente; si pones dos `printf` seguidos sin `\\n`, el texto saldrá pegado en la misma línea. Usa `\\n` dentro de las comillas para bajar de línea.',
          isWarning: true,
        },
        {
          text: '**Ejecución encadenada:** En la terminal puedes unir compilación y ejecución con `&&`: `gcc archivo.c -o mi_programa && ./mi_programa` El operador `&&` garantiza que `./mi_programa` solo se ejecute si la compilación no tuvo errores.',
        },
      ],
    },
    {
      type: 'heading',
      level: 2,
      text: 'Comentarios (`//`)',
    },
    {
      type: 'paragraph',
      text: 'Todo lo que escribas después de `//` en esa misma línea será ignorado por el compilador. Sirven para explicar *por qué* hiciste algo o dejar notas rápidas.',
    },
  ],
  solved: {
    files: [
      {
        name: 'main.c',
        language: 'c',
        content: `#include <stdio.h>

int main() {
    // Imprimimos un encabezado usando saltos de línea
    printf("=== ESTADO DEL SISTEMA ===\\n");

    // Dos printf sin \\n al final del primero se unen en la misma línea
    printf("Estado: ");
    printf("Operativo\\n");

    // Doble \\n deja una línea en blanco
    printf("\\nListo para trabajar.\\n");

    return 0; // Fin exitoso del programa
}`,
        explanations: [
          {
            lineNumber: 1,
            code: '#include <stdio.h>',
            concept: 'Directiva de preprocesador (#include)',
            explanation:
              'Importa la librería estándar de entrada y salida (Standard Input/Output) antes de compilar el programa.',
            effect:
              'Habilita el uso de la función printf para que el compilador reconozca su firma y pueda escribir texto en pantalla.',
          },
          {
            lineNumber: 3,
            code: 'int main() {',
            concept: 'Punto de entrada del programa (main)',
            explanation:
              'Define la función principal main que devuelve un entero (int) y abre el bloque principal de instrucciones con {.',
            effect:
              'El sistema operativo comienza a ejecutar el programa exactamente desde esta llave de apertura.',
          },
          {
            lineNumber: 4,
            code: '    // Imprimimos un encabezado usando saltos de línea',
            concept: 'Comentario de una línea (//)',
            explanation:
              'Documenta la intención de la siguiente instrucción para quien lea el código fuente.',
            effect:
              'Es completamente ignorado por gcc durante la compilación y no genera código máquina.',
          },
          {
            lineNumber: 5,
            code: '    printf("=== ESTADO DEL SISTEMA ===\\n");',
            concept: 'Uso básico de printf con salto de línea (\\n)',
            explanation:
              'Envía a la salida estándar el texto literal entre comillas dobles seguido del carácter especial \\n y cierra la sentencia con ;.',
            effect:
              'Muestra "=== ESTADO DEL SISTEMA ===" en la terminal y mueve el cursor al inicio de la siguiente línea.',
          },
          {
            lineNumber: 7,
            code: '    // Dos printf sin \\n al final del primero se unen en la misma línea',
            concept: 'Comentario explicativo (//)',
            explanation:
              'Aclara el comportamiento de concatenación visual cuando se omite el salto de línea \\n.',
            effect:
              'Ignorado por el compilador; sirve como guía pedagógica en el código fuente.',
          },
          {
            lineNumber: 8,
            code: '    printf("Estado: ");',
            concept: 'Llamada a printf sin salto de línea',
            explanation:
              'Imprime el texto literal "Estado: " incluyendo un espacio final, pero sin secuencia \\n.',
            effect:
              'Escribe "Estado: " en pantalla y deja el cursor esperando inmediatamente a la derecha en esa misma línea.',
          },
          {
            lineNumber: 9,
            code: '    printf("Operativo\\n");',
            concept: 'Continuación de línea y salto final',
            explanation:
              'Imprime la palabra "Operativo" seguida de \\n justo donde quedó el cursor anterior.',
            effect:
              'Completa la segunda línea formando "Estado: Operativo" y baja el cursor a la tercera línea.',
          },
          {
            lineNumber: 11,
            code: '    // Doble \\n deja una línea en blanco',
            concept: 'Comentario de formato visual (//)',
            explanation:
              'Explica cómo el salto de línea previo combinado con un nuevo \\n inicial produce un renglón vacío.',
            effect:
              'Sin efecto en tiempo de ejecución; documenta el espaciado vertical.',
          },
          {
            lineNumber: 12,
            code: '    printf("\\nListo para trabajar.\\n");',
            concept: 'Saltos de línea múltiples (\\n)',
            explanation:
              'Inicia la cadena con \\n para saltar un renglón adicional, imprime "Listo para trabajar." y finaliza con otro \\n.',
            effect:
              'Deja una línea vacía después de "Estado: Operativo", imprime "Listo para trabajar." y termina con salto de línea.',
          },
          {
            lineNumber: 14,
            code: '    return 0; // Fin exitoso del programa',
            concept: 'Código de salida del proceso (return 0) + comentario',
            explanation:
              'Finaliza la ejecución de main devolviendo el valor entero 0 al sistema operativo, acompañado de un comentario al final de la línea.',
            effect:
              'Notifica a la terminal (por ejemplo para un encadenamiento con &&) que el programa concluyó sin errores.',
          },
          {
            lineNumber: 15,
            code: '}',
            concept: 'Cierre de bloque de main',
            explanation:
              'Cierra el ámbito de la función principal int main() abierto en la línea 3.',
            effect:
              'Delimita sintácticamente el final del cuerpo de la función principal.',
          },
        ],
      },
    ],
    outputHeader: '// Resultado al ejecutar programa:',
    expectedOutput: `=== ESTADO DEL SISTEMA ===
Estado: Operativo

Listo para trabajar.`,
  },
  practice: {
    prompt: 'Escribe el código que cumpla con los requisitos:',
    instructions: [
      {
        type: 'list',
        items: [
          {
            text: 'Incluye al menos **dos comentarios** (`//`) explicando qué hace tu código.',
          },
          {
            text: 'Usa **mínimo tres llamadas a** `printf`.',
          },
          {
            text: 'Logra exactamente este formato visual (respetando la línea en blanco entre el título y los datos):',
          },
        ],
      },
      {
        type: 'code',
        language: 'text',
        code: `--- TARJETA DE PROGRAMADOR ---

Lenguaje: C
Nivel: Principiante
Meta: Dominar la terminal`,
      },
    ],
    requirements: [
      {
        id: 'cap1-comments',
        label: 'Incluir al menos 2 comentarios con //',
      },
      {
        id: 'cap1-printf-count',
        label: 'Usar mínimo 3 llamadas a printf',
      },
      {
        id: 'cap1-output',
        label: 'Imprimir exactamente la TARJETA DE PROGRAMADOR con su línea en blanco',
      },
    ],
    starterFiles: [
      {
        name: 'main.c',
        content: `#include <stdio.h>

int main() {
    // Escribe aquí tu tarjeta de programador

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
    // Imprimimos el título de la tarjeta y dejamos una línea en blanco con doble \\n
    printf("--- TARJETA DE PROGRAMADOR ---\\n\\n");

    // Imprimimos cada dato del programador usando llamadas a printf y saltos de línea
    printf("Lenguaje: C\\n");
    printf("Nivel: Principiante\\n");
    printf("Meta: Dominar la terminal\\n");

    return 0;
}
`,
      },
    ],
  },
};
