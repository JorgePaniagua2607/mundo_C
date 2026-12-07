import { ChapterData } from '../../types/course';

export const cap5: ChapterData = {
  id: 5,
  slug: 'cap-5',
  numberLabel: 'Cap 5',
  title: 'Bucles',
  theory: [
    {
      type: 'heading',
      level: 2,
      text: 'Bucle `for` para recorrer y modificar arreglos',
    },
    {
      type: 'paragraph',
      text: 'El bucle `for` es ideal cuando sabes exactamente cuántas veces quieres repetir un bloque (por ejemplo, el tamaño de un arreglo). Tiene tres partes separadas por punto y coma:',
    },
    {
      type: 'code',
      language: 'c',
      code: `for (int i = 0; i < tamano; i++) {
    // código que se repite
}`,
    },
    {
      type: 'list',
      items: [
        {
          text: '**Inicialización (`int i = 0`):** Se ejecuta una sola vez al principio. `i` suele actuar como índice.',
        },
        {
          text: '**Condición (`i < tamano`):** Se evalúa antes de cada vuelta. Mientras sea verdadera, el bucle continúa.',
        },
        {
          text: '**Actualización (`i++`):** Se ejecuta al final de cada vuelta (`i++` suma `1` a `i`).',
        },
        {
          text: 'Para **modificar** un arreglo, simplemente asignas un nuevo valor usando el índice: `arreglo[i] = arreglo[i] * 2;`.',
        },
      ],
    },
    {
      type: 'heading',
      level: 2,
      text: 'Bucle `while` y prevención de ciclos infinitos',
    },
    {
      type: 'paragraph',
      text: 'El bucle `while` repite un bloque mientras una condición sea verdadera. Es útil cuando no sabes de antemano cuántas vueltas dará el programa.',
    },
    {
      type: 'code',
      language: 'c',
      code: `while (condicion) {
    // código que se repite
}`,
    },
    {
      type: 'list',
      items: [
        {
          text: '**Prevención de ciclos infinitos:** Dentro del bloque `while` **siempre** debe existir una instrucción que modifique la variable de la condición para que en algún momento se vuelva falsa (`0`). Si la condición nunca cambia, el programa se quedará atrapado para siempre (puedes detenerlo en la terminal con `Ctrl + C`).',
          isWarning: true,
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
    int precios[4] = {10, 20, 30, 40};
    int tamano = 4;

    // 1. Bucle for: recorrer y modificar el arreglo (aumentar 5 a cada precio)
    printf("=== PRECIOS ACTUALIZADOS ===\\n");
    for (int i = 0; i < tamano; i++) {
        precios[i] = precios[i] + 5;
        printf("Indice %d: $%d\\n", i, precios[i]);
    }

    // 2. Bucle while: cuenta regresiva segura
    printf("\\n=== CUENTA REGRESIVA ===\\n");
    int contador = 3;
    while (contador > 0) {
        printf("Faltan %d...\\n", contador);
        contador--; // Clave para evitar un ciclo infinito (resta 1 en cada vuelta)
    }
    printf("Despegue!\\n");

    return 0;
}`,
        explanations: [
          {
            lineNumber: 1,
            code: '#include <stdio.h>',
            concept: 'Librería estándar de entrada/salida',
            explanation:
              'Importa stdio.h para imprimir cada iteración de los bucles for y while.',
            effect:
              'Habilita printf.',
          },
          {
            lineNumber: 3,
            code: 'int main() {',
            concept: 'Función principal main',
            explanation:
              'Inicia la ejecución del programa.',
            effect:
              'Abre el ámbito principal.',
          },
          {
            lineNumber: 4,
            code: '    int precios[4] = {10, 20, 30, 40};',
            concept: 'Arreglo entero de 4 elementos',
            explanation:
              'Reserva memoria contigua para 4 enteros en los índices 0, 1, 2 y 3.',
            effect:
              'Inicializa precios con 10, 20, 30 y 40.',
          },
          {
            lineNumber: 5,
            code: '    int tamano = 4;',
            concept: 'Variable límite del arreglo',
            explanation:
              'Guarda la cantidad exacta de elementos del arreglo precios.',
            effect:
              'Permite controlar de forma segura el límite i < tamano sin desbordar memoria.',
          },
          {
            lineNumber: 7,
            code: '    // 1. Bucle for: recorrer y modificar el arreglo (aumentar 5 a cada precio)',
            concept: 'Comentario del bloque for',
            explanation:
              'Describe el recorrido y transformación en sitio del arreglo.',
            effect:
              'Ignorado por el compilador.',
          },
          {
            lineNumber: 8,
            code: '    printf("=== PRECIOS ACTUALIZADOS ===\\n");',
            concept: 'Encabezado de salida',
            explanation:
              'Imprime el título de la primera sección antes de iniciar las repeticiones.',
            effect:
              'Muestra "=== PRECIOS ACTUALIZADOS ===" una sola vez.',
          },
          {
            lineNumber: 9,
            code: '    for (int i = 0; i < tamano; i++) {',
            concept: 'Estructura de bucle for (inicialización; condición; actualización)',
            explanation:
              'Inicia i en 0, repite mientras i sea menor que 4 (0, 1, 2, 3) e incrementa i en 1 al terminar cada vuelta.',
            effect:
              'Ejecuta el bloque interno exactamente 4 veces recorriendo todos los índices válidos.',
          },
          {
            lineNumber: 10,
            code: '        precios[i] = precios[i] + 5;',
            concept: 'Modificación de elemento de arreglo por índice',
            explanation:
              'Toma el valor actual en precios[i], le suma 5 y sobrescribe esa misma casilla en memoria.',
            effect:
              'Transforma el arreglo original de {10, 20, 30, 40} a {15, 25, 35, 45}.',
          },
          {
            lineNumber: 11,
            code: '        printf("Indice %d: $%d\\n", i, precios[i]);',
            concept: 'Impresión dentro del bucle',
            explanation:
              'Muestra el índice actual i y el nuevo valor almacenado en precios[i].',
            effect:
              'Imprime 4 líneas consecutivas desde "Indice 0: $15" hasta "Indice 3: $45".',
          },
          {
            lineNumber: 12,
            code: '    }',
            concept: 'Fin de vuelta del bucle for',
            explanation:
              'Marca el final del cuerpo del for, disparando i++ y reevaluando i < tamano.',
            effect:
              'Cuando i llega a 4, la condición 4 < 4 es falsa (0) y el programa sale del bucle.',
          },
          {
            lineNumber: 14,
            code: '    // 2. Bucle while: cuenta regresiva segura',
            concept: 'Comentario del bloque while',
            explanation:
              'Introduce el ejemplo de repetición controlada por condición.',
            effect:
              'Ignorado por el compilador.',
          },
          {
            lineNumber: 15,
            code: '    printf("\\n=== CUENTA REGRESIVA ===\\n");',
            concept: 'Separador con salto doble e impresión de título',
            explanation:
              'Deja una línea en blanco con \\n inicial e imprime el encabezado de la cuenta regresiva.',
            effect:
              'Separa visualmente ambos bloques en la terminal.',
          },
          {
            lineNumber: 16,
            code: '    int contador = 3;',
            concept: 'Variable de control del while',
            explanation:
              'Inicializa contador en 3 antes de evaluar el bucle while.',
            effect:
              'Establece el punto de partida de la cuenta regresiva.',
          },
          {
            lineNumber: 17,
            code: '    while (contador > 0) {',
            concept: 'Evaluación de condición en while',
            explanation:
              'Comprueba antes de cada vuelta si contador sigue siendo mayor que 0.',
            effect:
              'Entra al bloque con contador = 3, 2 y 1; cuando vale 0 se detiene.',
          },
          {
            lineNumber: 18,
            code: '        printf("Faltan %d...\\n", contador);',
            concept: 'Impresión del estado actual de contador',
            explanation:
              'Muestra cuántos segundos o pasos restan en la vuelta actual.',
            effect:
              'Imprime "Faltan 3...", luego "Faltan 2..." y finalmente "Faltan 1...".',
          },
          {
            lineNumber: 19,
            code: '        contador--; // Clave para evitar un ciclo infinito (resta 1 en cada vuelta)',
            concept: 'Actualización de condición y prevención de ciclo infinito',
            explanation:
              'Resta 1 a contador en cada iteración acercando la condición contador > 0 hacia falso.',
            effect:
              'Garantiza que tras 3 vueltas contador llegue a 0 y el bucle termine limpiamente.',
          },
          {
            lineNumber: 20,
            code: '    }',
            concept: 'Cierre del bloque while',
            explanation:
              'Regresa el flujo a la línea 17 para volver a evaluar contador > 0.',
            effect:
              'Al evaluarse 0 > 0 como falso, continúa en la línea 21.',
          },
          {
            lineNumber: 21,
            code: '    printf("Despegue!\\n");',
            concept: 'Instrucción posterior al bucle',
            explanation:
              'Se ejecuta una única vez inmediatamente después de que el bucle while termina.',
            effect:
              'Imprime "Despegue!" al finalizar la cuenta regresiva.',
          },
          {
            lineNumber: 23,
            code: '    return 0;',
            concept: 'Retorno exitoso',
            explanation:
              'Indica al sistema operativo que el programa finalizó sin errores.',
            effect:
              'Termina el proceso con código 0.',
          },
          {
            lineNumber: 24,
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
    expectedOutput: `=== PRECIOS ACTUALIZADOS ===
Indice 0: $15
Indice 1: $25
Indice 2: $35
Indice 3: $45

=== CUENTA REGRESIVA ===
Faltan 3...
Faltan 2...
Faltan 1...
Despegue!`,
  },
  practice: {
    prompt: 'Escribe el código que cumpla con estos requisitos:',
    instructions: [
      {
        type: 'list',
        items: [
          {
            text: 'Declara un arreglo de 5 enteros: `int puntos[5] = {2, 4, 6, 8, 10};`.',
          },
          {
            text: 'Usa un bucle `for` para recorrer el arreglo, **duplicar** cada elemento (`puntos[i] = puntos[i] * 2;`) e imprimir el nuevo valor de cada posición.',
          },
          {
            text: 'Declara una variable `int bateria = 100;`.',
          },
          {
            text: 'Usa un bucle `while` que se ejecute mientras `bateria` sea mayor que `0`:',
            subitems: [
              'Imprime `"Bateria restante: %d%%\\n"` (nota: `%%` imprime un símbolo `%` literal en `printf`).',
              'Resta `25` a `bateria` en cada vuelta (`bateria = bateria - 25;`) para evitar un ciclo infinito.',
            ],
          },
          {
            text: 'Al salir del `while`, imprime `"Bateria agotada.\\n"`.',
          },
        ],
      },
    ],
    requirements: [
      {
        id: 'cap5-no-timeout',
        label: 'Ejecutar sin caer en ciclo infinito (sin timeout)',
      },
      {
        id: 'cap5-for-double',
        label: 'Recorrer puntos[5] = {2, 4, 6, 8, 10} con for, duplicar e imprimir 4, 8, 12, 16, 20',
      },
      {
        id: 'cap5-while-battery',
        label: 'Usar bucle while imprimiendo "Bateria restante: 100%" hasta "25%" y "Bateria agotada."',
      },
    ],
    starterFiles: [
      {
        name: 'main.c',
        content: `#include <stdio.h>

int main() {
    int puntos[5] = {2, 4, 6, 8, 10};

    // 1. Bucle for para duplicar e imprimir cada elemento de puntos

    int bateria = 100;

    // 2. Bucle while mientras bateria > 0 (recuerda restar 25 en cada vuelta)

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
    int puntos[5] = {2, 4, 6, 8, 10};

    for (int i = 0; i < 5; i++) {
        puntos[i] = puntos[i] * 2;
        printf("Posicion %d: %d\\n", i, puntos[i]);
    }

    int bateria = 100;
    while (bateria > 0) {
        printf("Bateria restante: %d%%\\n", bateria);
        bateria = bateria - 25;
    }
    printf("Bateria agotada.\\n");

    return 0;
}
`,
      },
    ],
  },
};
