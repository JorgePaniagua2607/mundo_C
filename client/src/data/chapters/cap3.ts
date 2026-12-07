import { ChapterData } from '../../types/course';

export const cap3: ChapterData = {
  id: 3,
  slug: 'cap-3',
  numberLabel: 'Cap 3',
  title: 'Operadores',
  theory: [
    {
      type: 'heading',
      level: 2,
      text: 'Operadores aritméticos (`+`, `-`, `*`, `/`)',
    },
    {
      type: 'paragraph',
      text: 'Realizan cálculos matemáticos básicos sobre variables o números.',
    },
    {
      type: 'list',
      items: [
        {
          text: '`+` suma, `-` resta, `*` multiplicación, `/` división.',
        },
        {
          text: '**Detalle clave en C:** Si divides dos enteros (`int`), C trunca los decimales (ej. `5 / 2` da `2`). Para obtener decimales, al menos uno de los números debe ser `float` (ej. `5.0 / 2` da `2.5`).',
          isWarning: true,
        },
      ],
    },
    {
      type: 'heading',
      level: 2,
      text: 'Operadores comparativos (`==`, `!=`, `<`, `>=`)',
    },
    {
      type: 'paragraph',
      text: 'Comparan dos valores y devuelven un resultado booleano: `1` **(verdadero)** o `0` **(falso)**.',
    },
    {
      type: 'list',
      items: [
        {
          text: '`==`: ¿Es igual a? *(No confundir con `=`, que asigna un valor)*.',
          isWarning: true,
        },
        {
          text: '`!=`: ¿Es diferente de?',
        },
        {
          text: '`<`: ¿Es menor que?',
        },
        {
          text: '`>=`: ¿Es mayor o igual que?',
        },
      ],
    },
    {
      type: 'heading',
      level: 2,
      text: 'Operadores lógicos (`&&`, `||`) y lógica binaria',
    },
    {
      type: 'paragraph',
      text: 'Combinan dos condiciones (expresiones que valen `0` o `1`) para tomar decisiones más complejas:',
    },
    {
      type: 'list',
      items: [
        {
          text: '**Y (`&&`):** Devuelve `1` solo si **ambas** condiciones son verdaderas (`1`).',
        },
        {
          text: '**O (`||`):** Devuelve `1` si **al menos una** condición es verdadera (`1`).',
        },
      ],
    },
    {
      type: 'table',
      headers: ['A', 'B', '`A && B` (Y)', '`A || B` (O)'],
      rows: [
        ['`0`', '`0`', '`0`', '`0`'],
        ['`0`', '`1`', '`0`', '`1`'],
        ['`1`', '`0`', '`0`', '`1`'],
        ['`1`', '`1`', '`1`', '`1`'],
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
    int precio = 100;
    int cantidad = 3;
    int es_vip = 1;

    // 1. Operadores aritméticos
    int subtotal = precio * cantidad;
    float descuento = subtotal * 0.10;
    float total = subtotal - descuento;

    // 2. Operadores comparativos (devuelven 1 o 0)
    int compra_grande = (subtotal >= 250);
    int cantidad_exacta = (cantidad == 3);
    int no_es_gratis = (total != 0);

    // 3. Operadores lógicos (Y / O)
    int aplica_envio_gratis = compra_grande && es_vip;
    int aplica_regalo = (cantidad < 2) || es_vip;

    printf("Subtotal: $%d | Total con descuento: $%.2f\\n", subtotal, total);
    printf("Compra grande (>= 250): %d\\n", compra_grande);
    printf("Cantidad exacta (== 3): %d | No es gratis (!= 0): %d\\n", cantidad_exacta, no_es_gratis);
    printf("Envio gratis (&&): %d | Regalo (||): %d\\n", aplica_envio_gratis, aplica_regalo);

    return 0;
}`,
        explanations: [
          {
            lineNumber: 1,
            code: '#include <stdio.h>',
            concept: 'Librería estándar de entrada/salida',
            explanation:
              'Incluye stdio.h para poder mostrar los resultados numéricos y booleanos con printf.',
            effect:
              'Habilita la función printf.',
          },
          {
            lineNumber: 3,
            code: 'int main() {',
            concept: 'Punto de entrada main',
            explanation:
              'Abre la función principal del programa.',
            effect:
              'Inicia la ejecución secuencial de las declaraciones y operaciones.',
          },
          {
            lineNumber: 4,
            code: '    int precio = 100;',
            concept: 'Variable entera base',
            explanation:
              'Declara el precio unitario como entero igual a 100.',
            effect:
              'Reserva memoria para precio con valor 100.',
          },
          {
            lineNumber: 5,
            code: '    int cantidad = 3;',
            concept: 'Variable entera de unidades',
            explanation:
              'Declara la cantidad comprada con valor entero 3.',
            effect:
              'Reserva memoria para cantidad con valor 3.',
          },
          {
            lineNumber: 6,
            code: '    int es_vip = 1;',
            concept: 'Estado booleano entero (1 = verdadero)',
            explanation:
              'Declara una bandera booleana indicando con 1 que el cliente es VIP.',
            effect:
              'Almacena 1 en es_vip para evaluarlo luego con operadores lógicos.',
          },
          {
            lineNumber: 8,
            code: '    // 1. Operadores aritméticos',
            concept: 'Comentario organizativo (//)',
            explanation:
              'Introduce el bloque de cálculos matemáticos.',
            effect:
              'Ignorado por el compilador.',
          },
          {
            lineNumber: 9,
            code: '    int subtotal = precio * cantidad;',
            concept: 'Operador aritmético de multiplicación (*)',
            explanation:
              'Multiplica precio (100) por cantidad (3) y guarda el resultado entero en subtotal.',
            effect:
              'subtotal toma el valor 300.',
          },
          {
            lineNumber: 10,
            code: '    float descuento = subtotal * 0.10;',
            concept: 'Multiplicación con decimal flotante',
            explanation:
              'Multiplica subtotal (300) por el literal decimal 0.10 (10%) y lo guarda en una variable float.',
            effect:
              'descuento almacena 30.0.',
          },
          {
            lineNumber: 11,
            code: '    float total = subtotal - descuento;',
            concept: 'Operador aritmético de resta (-)',
            explanation:
              'Resta descuento (30.0) a subtotal (300) conservando la precisión decimal en float total.',
            effect:
              'total almacena 270.0.',
          },
          {
            lineNumber: 13,
            code: '    // 2. Operadores comparativos (devuelven 1 o 0)',
            concept: 'Comentario de bloque comparativo',
            explanation:
              'Indica que las siguientes expresiones relacionales producirán enteros booleanos 1 o 0.',
            effect:
              'Ignorado por el compilador.',
          },
          {
            lineNumber: 14,
            code: '    int compra_grande = (subtotal >= 250);',
            concept: 'Operador mayor o igual que (>=)',
            explanation:
              'Compara si subtotal (300) es mayor o igual a 250.',
            effect:
              'Como 300 >= 250 es verdadero, compra_grande recibe el valor 1.',
          },
          {
            lineNumber: 15,
            code: '    int cantidad_exacta = (cantidad == 3);',
            concept: 'Operador de igualdad (==)',
            explanation:
              'Verifica si cantidad vale exactamente 3 (sin modificarla, a diferencia de =).',
            effect:
              'Como 3 == 3 es verdadero, cantidad_exacta guarda 1.',
          },
          {
            lineNumber: 16,
            code: '    int no_es_gratis = (total != 0);',
            concept: 'Operador diferente de (!=)',
            explanation:
              'Comprueba si total (270.0) es distinto de 0.',
            effect:
              'Como 270.0 != 0 es verdadero, no_es_gratis guarda 1.',
          },
          {
            lineNumber: 18,
            code: '    // 3. Operadores lógicos (Y / O)',
            concept: 'Comentario de lógica binaria',
            explanation:
              'Señala la combinación de condiciones mediante && y ||.',
            effect:
              'Ignorado por el compilador.',
          },
          {
            lineNumber: 19,
            code: '    int aplica_envio_gratis = compra_grande && es_vip;',
            concept: 'Operador lógico Y (&&)',
            explanation:
              'Evalúa si TANTO compra_grande (1) COMO es_vip (1) son verdaderos.',
            effect:
              'Según la tabla de verdad (1 && 1), aplica_envio_gratis vale 1.',
          },
          {
            lineNumber: 20,
            code: '    int aplica_regalo = (cantidad < 2) || es_vip;',
            concept: 'Operador menor que (<) combinado con O lógico (||)',
            explanation:
              'Evalúa si cantidad < 2 (3 < 2 → 0) O si es_vip es verdadero (1).',
            effect:
              'Aunque la primera condición es 0, como es_vip es 1 (0 || 1), aplica_regalo recibe 1.',
          },
          {
            lineNumber: 22,
            code: '    printf("Subtotal: $%d | Total con descuento: $%.2f\\n", subtotal, total);',
            concept: 'Impresión combinada de entero (%d) y flotante (%.2f)',
            explanation:
              'Muestra en una misma línea el subtotal entero y el total con 2 decimales.',
            effect:
              'Imprime "Subtotal: $300 | Total con descuento: $270.00".',
          },
          {
            lineNumber: 23,
            code: '    printf("Compra grande (>= 250): %d\\n", compra_grande);',
            concept: 'Impresión de evaluación comparativa',
            explanation:
              'Muestra el resultado booleano entero (1 o 0) de compra_grande.',
            effect:
              'Imprime "Compra grande (>= 250): 1".',
          },
          {
            lineNumber: 24,
            code: '    printf("Cantidad exacta (== 3): %d | No es gratis (!= 0): %d\\n", cantidad_exacta, no_es_gratis);',
            concept: 'Impresión de igualdad y desigualdad',
            explanation:
              'Formatea los resultados booleanos de == y != en una sola línea.',
            effect:
              'Imprime "Cantidad exacta (== 3): 1 | No es gratis (!= 0): 1".',
          },
          {
            lineNumber: 25,
            code: '    printf("Envio gratis (&&): %d | Regalo (||): %d\\n", aplica_envio_gratis, aplica_regalo);',
            concept: 'Impresión de resultados lógicos && y ||',
            explanation:
              'Muestra en pantalla el resultado final de las operaciones Y y O.',
            effect:
              'Imprime "Envio gratis (&&): 1 | Regalo (||): 1".',
          },
          {
            lineNumber: 27,
            code: '    return 0;',
            concept: 'Fin exitoso de main',
            explanation:
              'Devuelve 0 al sistema operativo.',
            effect:
              'Concluye el programa correctamente.',
          },
          {
            lineNumber: 28,
            code: '}',
            concept: 'Cierre de main',
            explanation:
              'Cierra el bloque principal del programa.',
            effect:
              'Fin del archivo fuente.',
          },
        ],
      },
    ],
    outputHeader: '// Salida esperada',
    expectedOutput: `Subtotal: $300 | Total con descuento: $270.00
Compra grande (>= 250): 1
Cantidad exacta (== 3): 1 | No es gratis (!= 0): 1
Envio gratis (&&): 1 | Regalo (||): 1`,
  },
  practice: {
    prompt:
      'Escribe el código que evalúe si un estudiante aprueba un curso y si obtiene beca:',
    instructions: [
      {
        type: 'list',
        items: [
          {
            text: 'Declara tres notas decimales (`float`): `n1 = 70.0`, `n2 = 85.0`, `n3 = 90.0`, y un entero `asistencia = 80`.',
          },
          {
            text: 'Calcula el `promedio` usando `+` y `/` (recuerda usar `3.0` para conservar decimales).',
          },
          {
            text: 'Crea las siguientes variables enteras (`int`) usando operadores comparativos y lógicos:',
            subitems: [
              '`aprobo_nota`: verdadero si `promedio` es mayor o igual a `60`.',
              '`buena_asistencia`: verdadero si `asistencia` es mayor o igual a `75`.',
              '`curso_aprobado`: verdadero solo si cumple `aprobo_nota` **Y** (`&&`) `buena_asistencia`.',
              '`candidato_beca`: verdadero si `promedio` es mayor o igual a `85` **O** (`||`) `asistencia` es igual a (`==`) `100`.',
              '`necesita_refuerzo`: verdadero si `n1` es menor que (`<`) `75` **Y** (`&&`) `n2` es diferente de (`!=`) `100`.',
            ],
          },
          {
            text: 'Imprime el `promedio` con 2 decimales y el resultado (`1` o `0`) de cada evaluación.',
          },
        ],
      },
    ],
    requirements: [
      {
        id: 'cap3-div-float',
        label: 'Calcular promedio dividiendo entre 3.0 para conservar decimales (81.67)',
      },
      {
        id: 'cap3-vars',
        label: 'Definir las 5 evaluaciones (aprobo_nota, buena_asistencia, curso_aprobado, candidato_beca, necesita_refuerzo)',
      },
      {
        id: 'cap3-output',
        label: 'Imprimir promedio 81.67 y los resultados exactos 1/0 de las 5 evaluaciones',
      },
    ],
    starterFiles: [
      {
        name: 'main.c',
        content: `#include <stdio.h>

int main() {
    float n1 = 70.0;
    float n2 = 85.0;
    float n3 = 90.0;
    int asistencia = 80;

    // Calcula el promedio y las 5 evaluaciones booleanas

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
    float n1 = 70.0;
    float n2 = 85.0;
    float n3 = 90.0;
    int asistencia = 80;

    float promedio = (n1 + n2 + n3) / 3.0;

    int aprobo_nota = (promedio >= 60);
    int buena_asistencia = (asistencia >= 75);
    int curso_aprobado = aprobo_nota && buena_asistencia;
    int candidato_beca = (promedio >= 85) || (asistencia == 100);
    int necesita_refuerzo = (n1 < 75) && (n2 != 100);

    printf("Promedio: %.2f\\n", promedio);
    printf("Aprobo nota (>= 60): %d\\n", aprobo_nota);
    printf("Buena asistencia (>= 75): %d\\n", buena_asistencia);
    printf("Curso aprobado (&&): %d\\n", curso_aprobado);
    printf("Candidato a beca (||): %d\\n", candidato_beca);
    printf("Necesita refuerzo (< y !=): %d\\n", necesita_refuerzo);

    return 0;
}
`,
      },
    ],
  },
};
