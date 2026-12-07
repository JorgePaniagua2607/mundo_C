import { ChapterData } from '../../types/course';

export const cap2: ChapterData = {
  id: 2,
  slug: 'cap-2',
  numberLabel: 'Cap 2',
  title: 'Variables, tipos de datos y formateo con printf (%)',
  theory: [
    {
      type: 'heading',
      level: 2,
      text: 'Concepto de tipos de datos y variables',
    },
    {
      type: 'paragraph',
      text: 'Una variable es un espacio reservado en memoria con un nombre y un tipo. En C debes declarar el tipo antes de usarla (`tipo nombre = valor;`), porque el compilador necesita saber cuántos bytes reservar.',
    },
    {
      type: 'heading',
      level: 2,
      text: 'Cómo funciona el `%` en `printf`',
    },
    {
      type: 'paragraph',
      text: 'El símbolo `%` actúa como un **marcador de posición** (especificador de formato) dentro de las comillas. Le dice a `printf`: *"aquí va el valor de la variable que te paso después de la coma"*. El orden de los `%` debe coincidir con el orden de las variables.',
    },
    {
      type: 'heading',
      level: 2,
      text: 'Tipos básicos y sus especificadores',
    },
    {
      type: 'table',
      headers: ['Tipo en C', 'Qué guarda', 'Especificador', 'Ejemplo'],
      rows: [
        ['`char[]`', 'Cadena de texto', '`%s`', '`char nombre[] = "Ana";`'],
        ['`int`', 'Números enteros', '`%d`', '`int edad = 25;`'],
        ['`float`', 'Números decimales', '`%f`', '`float precio = 19.99;`'],
      ],
    },
    {
      type: 'heading',
      level: 2,
      text: 'Valores booleanos en C',
    },
    {
      type: 'paragraph',
      text: 'En C clásico no existe un tipo booleano nativo por defecto; se usan enteros (`int`): `0` **representa falso** y `1` (o cualquier número distinto de cero) **representa verdadero**. Se imprimen con `%d`.',
    },
    {
      type: 'heading',
      level: 2,
      text: 'Arreglos (listas), índices y límite de memoria',
    },
    {
      type: 'paragraph',
      text: 'Un arreglo guarda múltiples valores del mismo tipo en memoria contigua: `int notas[3] = {80, 90, 100};`.',
    },
    {
      type: 'list',
      items: [
        {
          text: '**Índices:** Empiezan siempre en `0`. El primer elemento es `notas[0]` y el último de un arreglo de tamaño 3 es `notas[2]`.',
        },
        {
          text: '**Límite de memoria:** C no te detiene si accedes a `notas[5]`; leerá basura de la memoria o provocará un fallo (*segmentation fault*). Respetar el tamaño es tu responsabilidad.',
          isWarning: true,
        },
        {
          text: 'Un arreglo de texto (`char texto[] = "Hola";`) es en realidad una lista de caracteres terminada automáticamente en `\'\\0\'`.',
        },
      ],
    },
    {
      type: 'heading',
      level: 2,
      text: 'Constantes (`const`) y precisión de flotantes',
    },
    {
      type: 'list',
      items: [
        {
          text: '`const`: Impide que una variable cambie de valor después de declararla (ej. `const float PI = 3.1416;`). Si intentas modificarla, el compilador lanza error.',
        },
        {
          text: '**Precisión en `%f`:** Por defecto, `%f` muestra 6 decimales (`19.990000`). Para limitar la cantidad de decimales, coloca `.N` entre el `%` y la `f`: `%.2f` muestra solo 2 decimales (`19.99`).',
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
    // Constante que no cambiará
    const float IVA = 0.13;

    // Variables básicas y booleano (1 = verdadero)
    char producto[] = "Teclado mecanico";
    int stock = 12;
    float precio = 45.5;
    int disponible = 1;

    // Arreglo de 3 precios históricos (índices 0, 1 y 2)
    float historial[3] = {42.0, 44.5, 45.5};

    printf("=== FICHA DE PRODUCTO ===\\n");
    printf("Nombre: %s\\n", producto);
    printf("Stock actual: %d unidades\\n", stock);
    printf("Precio: $%.2f (IVA: %.2f)\\n", precio, IVA);
    printf("Disponible (1=Si, 0=No): %d\\n", disponible);
    printf("Primer precio registrado: $%.2f\\n", historial[0]);

    return 0;
}`,
        explanations: [
          {
            lineNumber: 1,
            code: '#include <stdio.h>',
            concept: 'Inclusión de librería estándar',
            explanation:
              'Importa las declaraciones de entrada y salida estándar necesarias para formatear texto con printf.',
            effect:
              'Permite emplear printf y sus especificadores de formato (%s, %d, %.2f).',
          },
          {
            lineNumber: 3,
            code: 'int main() {',
            concept: 'Función principal main',
            explanation:
              'Inicia el bloque de ejecución principal del programa en C.',
            effect:
              'Crea el ámbito local donde vivirán en memoria las constantes, variables y el arreglo.',
          },
          {
            lineNumber: 4,
            code: '    // Constante que no cambiará',
            concept: 'Comentario descriptivo (//)',
            explanation:
              'Indica que el siguiente identificador será de solo lectura durante todo el programa.',
            effect:
              'Ignorado por el compilador.',
          },
          {
            lineNumber: 5,
            code: '    const float IVA = 0.13;',
            concept: 'Constante decimal (const float)',
            explanation:
              'Reserva espacio para un número flotante llamado IVA con valor 0.13 bloqueado contra escritura gracias a const.',
            effect:
              'Almacena 0.13 en memoria y hace que el compilador rechace cualquier intento posterior de reasignar IVA.',
          },
          {
            lineNumber: 7,
            code: '    // Variables básicas y booleano (1 = verdadero)',
            concept: 'Comentario de sección (//)',
            explanation:
              'Agrupa visualmente las declaraciones de variables de distintos tipos primitivos.',
            effect:
              'Ignorado por el compilador.',
          },
          {
            lineNumber: 8,
            code: '    char producto[] = "Teclado mecanico";',
            concept: 'Arreglo de caracteres / Cadena (char[])',
            explanation:
              'Declara un arreglo de caracteres dimensionado automáticamente para guardar el texto "Teclado mecanico" más el carácter nulo \'\\0\'.',
            effect:
              'Reserva 17 bytes contiguos en memoria con los caracteres del nombre del producto terminados en \'\\0\'.',
          },
          {
            lineNumber: 9,
            code: '    int stock = 12;',
            concept: 'Variable entera (int)',
            explanation:
              'Declara una variable de tipo entero llamada stock e inicializa su valor en 12.',
            effect:
              'Reserva bytes en memoria para un entero con el número 12.',
          },
          {
            lineNumber: 10,
            code: '    float precio = 45.5;',
            concept: 'Variable decimal de punto flotante (float)',
            explanation:
              'Declara una variable float llamada precio inicializada con el valor decimal 45.5.',
            effect:
              'Guarda en memoria el precio actual con parte fraccionaria.',
          },
          {
            lineNumber: 11,
            code: '    int disponible = 1;',
            concept: 'Valor booleano representado con int',
            explanation:
              'Usa un entero con valor 1 para representar el estado lógico verdadero en C clásico.',
            effect:
              'Guarda 1 en memoria indicando que el producto sí está disponible.',
          },
          {
            lineNumber: 13,
            code: '    // Arreglo de 3 precios históricos (índices 0, 1 y 2)',
            concept: 'Comentario sobre índices de arreglos',
            explanation:
              'Recuerda que un arreglo de tamaño 3 utiliza índices basados en cero: 0, 1 y 2.',
            effect:
              'Ignorado por el compilador.',
          },
          {
            lineNumber: 14,
            code: '    float historial[3] = {42.0, 44.5, 45.5};',
            concept: 'Declaración e inicialización de arreglo (float[3])',
            explanation:
              'Reserva memoria contigua para exactamente 3 valores float e inicializa las posiciones 0, 1 y 2.',
            effect:
              'historial[0] vale 42.0, historial[1] vale 44.5 e historial[2] vale 45.5.',
          },
          {
            lineNumber: 16,
            code: '    printf("=== FICHA DE PRODUCTO ===\\n");',
            concept: 'Impresión de encabezado literal',
            explanation:
              'Muestra el título de la ficha seguido de un salto de línea.',
            effect:
              'Imprime "=== FICHA DE PRODUCTO ===" en la primera línea de salida.',
          },
          {
            lineNumber: 17,
            code: '    printf("Nombre: %s\\n", producto);',
            concept: 'Especificador %s para cadenas char[]',
            explanation:
              'Sustituye el marcador %s por los caracteres almacenados en el arreglo producto hasta encontrar \'\\0\'.',
            effect:
              'Imprime "Nombre: Teclado mecanico" y salta de línea.',
          },
          {
            lineNumber: 18,
            code: '    printf("Stock actual: %d unidades\\n", stock);',
            concept: 'Especificador %d para enteros int',
            explanation:
              'Inserta el valor entero de la variable stock en la posición del marcador %d.',
            effect:
              'Imprime "Stock actual: 12 unidades" y baja a la siguiente línea.',
          },
          {
            lineNumber: 19,
            code: '    printf("Precio: $%.2f (IVA: %.2f)\\n", precio, IVA);',
            concept: 'Múltiples especificadores y precisión %.2f',
            explanation:
              'Formatea en orden las variables precio e IVA limitando cada flotante a exactamente 2 decimales.',
            effect:
              'Imprime "Precio: $45.50 (IVA: 0.13)" respetando el orden después de la coma.',
          },
          {
            lineNumber: 20,
            code: '    printf("Disponible (1=Si, 0=No): %d\\n", disponible);',
            concept: 'Impresión de booleano entero con %d',
            explanation:
              'Muestra el estado booleano guardado en el entero disponible usando el especificador %d.',
            effect:
              'Imprime "Disponible (1=Si, 0=No): 1".',
          },
          {
            lineNumber: 21,
            code: '    printf("Primer precio registrado: $%.2f\\n", historial[0]);',
            concept: 'Acceso a arreglo por índice cero (historial[0])',
            explanation:
              'Lee el primer elemento del arreglo historial en el índice 0 y lo formatea con 2 decimales.',
            effect:
              'Imprime "Primer precio registrado: $42.00".',
          },
          {
            lineNumber: 23,
            code: '    return 0;',
            concept: 'Retorno exitoso al sistema operativo',
            explanation:
              'Termina main devolviendo 0.',
            effect:
              'Libera las variables locales de la pila y finaliza el proceso con código de éxito 0.',
          },
          {
            lineNumber: 24,
            code: '}',
            concept: 'Fin de main',
            explanation:
              'Llave de cierre de la función principal.',
            effect:
              'Marca el término del bloque de código de main.',
          },
        ],
      },
    ],
    outputHeader: '// Resultado al ejecutar el programa:',
    expectedOutput: `=== FICHA DE PRODUCTO ===
Nombre: Teclado mecanico
Stock actual: 12 unidades
Precio: $45.50 (IVA: 0.13)
Disponible (1=Si, 0=No): 1
Primer precio registrado: $42.00`,
  },
  practice: {
    prompt:
      'Escribe el código para que muestre el resumen de un estudiante usando variables, una constante y un arreglo:',
    instructions: [
      {
        type: 'list',
        ordered: true,
        items: [
          {
            text: 'Declara una **constante** `const int NOTA_MINIMA = 51;`.',
          },
          {
            text: 'Declara una cadena `char[]` con el nombre del estudiante, un `int` con su edad, un `float` con su promedio (por ejemplo `87.456`) y un `int` booleano `aprobado` (`1` o `0`).',
          },
          {
            text: 'Declara un **arreglo** `int notas[3]` con tres calificaciones enteras.',
          },
          {
            text: 'Imprime toda la información con `printf` cumpliendo esto:',
            subitems: [
              'El promedio debe mostrarse con **exactamente 1 decimal** (ej. `87.5`).',
              'Muestra la **primera** y la **última** nota del arreglo usando sus índices (`notas[0]` y `notas[2]`).',
              'Muestra la nota mínima de aprobación y el estado booleano.',
            ],
          },
        ],
      },
    ],
    requirements: [
      {
        id: 'cap2-const',
        label: 'Declarar const int NOTA_MINIMA = 51;',
      },
      {
        id: 'cap2-vars',
        label: 'Declarar char[] nombre, int edad, float promedio e int aprobado',
      },
      {
        id: 'cap2-array',
        label: 'Declarar arreglo int notas[3] y acceder a notas[0] y notas[2]',
      },
      {
        id: 'cap2-format',
        label: 'Imprimir promedio con %.1f junto a notas, NOTA_MINIMA y estado booleano',
      },
    ],
    starterFiles: [
      {
        name: 'main.c',
        content: `#include <stdio.h>

int main() {
    // 1. Declara la constante NOTA_MINIMA = 51

    // 2. Declara las variables del estudiante (nombre, edad, promedio, aprobado)

    // 3. Declara el arreglo notas[3]

    // 4. Imprime el resumen completo con printf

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
    const int NOTA_MINIMA = 51;

    char nombre[] = "Ana";
    int edad = 20;
    float promedio = 87.456;
    int aprobado = 1;

    int notas[3] = {82, 88, 92};

    printf("=== RESUMEN DEL ESTUDIANTE ===\\n");
    printf("Estudiante: %s | Edad: %d\\n", nombre, edad);
    printf("Promedio: %.1f\\n", promedio);
    printf("Primera nota: %d | Ultima nota: %d\\n", notas[0], notas[2]);
    printf("Nota minima: %d | Aprobado (1=Si, 0=No): %d\\n", NOTA_MINIMA, aprobado);

    return 0;
}
`,
      },
    ],
  },
};
