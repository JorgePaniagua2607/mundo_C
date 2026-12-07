import { ChapterData } from '../../types/course';

export const cap6: ChapterData = {
  id: 6,
  slug: 'cap-6',
  numberLabel: 'Cap 6',
  title: 'Definición y llamada a funciones',
  theory: [
    {
      type: 'heading',
      level: 2,
      text: 'Funciones sin retorno (`void`)',
    },
    {
      type: 'paragraph',
      text: 'Una función agrupa código reutilizable bajo un nombre. Cuando solo realiza una acción (como imprimir) y no devuelve ningún resultado, su tipo es `void`.',
    },
    {
      type: 'list',
      items: [
        {
          text: '**Parámetros:** Variables que recibe la función en su definición (ej. `void saludar(char nombre[])`).',
        },
        {
          text: '**Argumentos:** Valores reales que envías al invocarla desde `main()` (ej. `saludar("Ana");`).',
        },
        {
          text: 'En C, define las funciones **arriba de `main()`** para que el compilador las conozca antes de llamarlas.',
          isWarning: true,
        },
      ],
    },
    {
      type: 'heading',
      level: 2,
      text: 'Funciones con valor de retorno (`int`)',
    },
    {
      type: 'paragraph',
      text: 'Cuando una función calcula un resultado y debe entregarlo, se declara con el tipo de dato que devuelve (ej. `int`) y termina con `return resultado;`.',
    },
    {
      type: 'list',
      items: [
        {
          text: 'Al llamarla, puedes **capturar** ese valor en una variable (`int total = sumar(5, 3);`) para usarlo después.',
        },
      ],
    },
    {
      type: 'heading',
      level: 2,
      text: 'Pasar arreglos a funciones y Quicksort',
    },
    {
      type: 'paragraph',
      text: 'Cuando pasas un arreglo a una función (`int arr[]`), C no hace una copia: pasa su dirección en memoria. Esto significa que **cualquier modificación dentro de la función cambia el arreglo original.** Además, como la función no sabe cuántos elementos tiene el arreglo, siempre debes pasar su tamaño (o sus límites) como parámetro extra.',
      isWarning: true,
    },
    {
      type: 'list',
      items: [
        {
          text: '**Ejemplo clásico (Quicksort):** Es un algoritmo de ordenamiento que recibe el arreglo y dos índices (`inicio` y `fin`), elige un elemento como *pivote*, acomoda los menores a la izquierda y los mayores a la derecha, y se llama a sí mismo para ordenar cada mitad.',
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

// 1. Función void: imprime cualquier arreglo de enteros
void imprimir_arreglo(int arr[], int tamano) {
    for (int i = 0; i < tamano; i++) {
        printf("%d ", arr[i]);
    }
    printf("\\n");
}

// 2. Función con retorno int: calcula y devuelve la suma total
int sumar_arreglo(int arr[], int tamano) {
    int suma = 0;
    for (int i = 0; i < tamano; i++) {
        suma = suma + arr[i];
    }
    return suma;
}

// 3. Función que modifica el arreglo original (Quicksort)
void quicksort(int arr[], int inicio, int fin) {
    if (inicio >= fin) {
        return; // Caso base: ya está ordenado
    }

    int pivote = arr[fin];
    int i = inicio - 1;

    for (int j = inicio; j < fin; j++) {
        if (arr[j] < pivote) {
            i++;
            int temp = arr[i];
            arr[i] = arr[j];
            arr[j] = temp;
        }
    }

    int temp = arr[i + 1];
    arr[i + 1] = arr[fin];
    arr[fin] = temp;
    int pos_pivote = i + 1;

    // Llamadas recursivas para cada mitad
    quicksort(arr, inicio, pos_pivote - 1);
    quicksort(arr, pos_pivote + 1, fin);
}

int main() {
    int numeros[5] = {30, 10, 50, 20, 40};
    int n = 5;

    printf("Original: ");
    imprimir_arreglo(numeros, n);

    // Capturamos el valor de retorno en una variable
    int total = sumar_arreglo(numeros, n);
    printf("Suma total: %d\\n", total);

    // Ordenamos el arreglo original pasándolo a quicksort
    quicksort(numeros, 0, n - 1);

    printf("Ordenado: ");
    imprimir_arreglo(numeros, n);

    return 0;
}`,
        explanations: [
          {
            lineNumber: 1,
            code: '#include <stdio.h>',
            concept: 'Librería estándar stdio.h',
            explanation:
              'Importa las funciones de entrada y salida estándar.',
            effect:
              'Habilita printf tanto en las funciones auxiliares como en main.',
          },
          {
            lineNumber: 3,
            code: '// 1. Función void: imprime cualquier arreglo de enteros',
            concept: 'Comentario de función sin retorno',
            explanation:
              'Documenta el propósito reutilizable de imprimir_arreglo.',
            effect:
              'Ignorado por el compilador.',
          },
          {
            lineNumber: 4,
            code: 'void imprimir_arreglo(int arr[], int tamano) {',
            concept: 'Definición de función void con parámetros arriba de main()',
            explanation:
              'Declara una función sin valor de retorno que recibe la referencia al arreglo arr y su cantidad de elementos tamano.',
            effect:
              'Registra la función antes de main() para poder invocarla múltiples veces con cualquier arreglo entero.',
          },
          {
            lineNumber: 5,
            code: '    for (int i = 0; i < tamano; i++) {',
            concept: 'Recorrido parametrizado con for',
            explanation:
              'Itera desde el índice 0 hasta tamano - 1 usando el tamaño recibido como parámetro.',
            effect:
              'Visita cada posición válida del arreglo recibido.',
          },
          {
            lineNumber: 6,
            code: '        printf("%d ", arr[i]);',
            concept: 'Impresión de elemento seguida de espacio',
            explanation:
              'Imprime el entero en arr[i] con un espacio en lugar de \\n para mantener todos los valores en la misma fila.',
            effect:
              'Muestra los elementos separados por espacios horizontales.',
          },
          {
            lineNumber: 7,
            code: '    }',
            concept: 'Fin del bucle for en imprimir_arreglo',
            explanation:
              'Cierra el ciclo tras imprimir el último elemento.',
            effect:
              'Continúa hacia el salto de línea final.',
          },
          {
            lineNumber: 8,
            code: '    printf("\\n");',
            concept: 'Salto de línea al terminar la fila',
            explanation:
              'Imprime un carácter de nueva línea una vez listados todos los números.',
            effect:
              'Baja el cursor en la terminal para las siguientes salidas.',
          },
          {
            lineNumber: 9,
            code: '}',
            concept: 'Fin de función void',
            explanation:
              'Termina imprimir_arreglo y regresa el control al punto de llamada en main.',
            effect:
              'No requiere sentencia return con valor porque su tipo es void.',
          },
          {
            lineNumber: 11,
            code: '// 2. Función con retorno int: calcula y devuelve la suma total',
            concept: 'Comentario de función con retorno',
            explanation:
              'Describe que la siguiente función entrega un resultado entero calculado.',
            effect:
              'Ignorado por el compilador.',
          },
          {
            lineNumber: 12,
            code: 'int sumar_arreglo(int arr[], int tamano) {',
            concept: 'Definición de función con tipo de retorno int',
            explanation:
              'Promete devolver un número entero resultante de sumar los elementos de arr.',
            effect:
              'Abre un nuevo ámbito local para calcular la suma.',
          },
          {
            lineNumber: 13,
            code: '    int suma = 0;',
            concept: 'Variable acumuladora local',
            explanation:
              'Inicializa el acumulador suma en 0 antes de recorrer el arreglo.',
            effect:
              'Evita partir con basura de memoria al acumular.',
          },
          {
            lineNumber: 14,
            code: '    for (int i = 0; i < tamano; i++) {',
            concept: 'Bucle de acumulación',
            explanation:
              'Recorre todos los índices desde 0 hasta tamano - 1.',
            effect:
              'Permite procesar los 5 elementos del arreglo.',
          },
          {
            lineNumber: 15,
            code: '        suma = suma + arr[i];',
            concept: 'Acumulación aritmética',
            explanation:
              'Suma el elemento actual arr[i] al total parcial guardado en suma.',
            effect:
              'Con {30, 10, 50, 20, 40}, suma evoluciona a 30, 40, 90, 110 y 150.',
          },
          {
            lineNumber: 16,
            code: '    }',
            concept: 'Fin del bucle acumulador',
            explanation:
              'Concluye el recorrido del arreglo.',
            effect:
              'suma contiene el total definitivo (150).',
          },
          {
            lineNumber: 17,
            code: '    return suma;',
            concept: 'Entrega de valor con return',
            explanation:
              'Finaliza la función enviando el valor entero de suma al invocador.',
            effect:
              'Entrega 150 a la variable que capture la llamada en main().',
          },
          {
            lineNumber: 18,
            code: '}',
            concept: 'Cierre de sumar_arreglo',
            explanation:
              'Delimita el final de la función sumar_arreglo.',
            effect:
              'Cierra el ámbito local de suma.',
          },
          {
            lineNumber: 20,
            code: '// 3. Función que modifica el arreglo original (Quicksort)',
            concept: 'Comentario sobre paso por dirección y recursividad',
            explanation:
              'Señala que quicksort ordenará directamente el arreglo original en memoria.',
            effect:
              'Ignorado por el compilador.',
          },
          {
            lineNumber: 21,
            code: 'void quicksort(int arr[], int inicio, int fin) {',
            concept: 'Paso de arreglo por dirección de memoria + límites',
            explanation:
              'Recibe la dirección de arr junto con los índices inicio y fin del subarreglo a ordenar.',
            effect:
              'Todo intercambio sobre arr modificará directamente numeros[] de main().',
          },
          {
            lineNumber: 22,
            code: '    if (inicio >= fin) {',
            concept: 'Condición de parada (caso base recursivo)',
            explanation:
              'Verifica si el tramo actual tiene 0 o 1 elementos.',
            effect:
              'Impide llamadas recursivas infinitas cuando una sublista ya no necesita dividirse.',
          },
          {
            lineNumber: 23,
            code: '        return; // Caso base: ya está ordenado',
            concept: 'Retorno temprano en función void',
            explanation:
              'Sale inmediatamente de esta llamada a quicksort sin devolver valor.',
            effect:
              'Regresa a la llamada pendiente anterior.',
          },
          {
            lineNumber: 24,
            code: '    }',
            concept: 'Cierre del if de caso base',
            explanation:
              'Termina la validación del caso base.',
            effect:
              'Si hay al menos 2 elementos, procede a particionar alrededor del pivote.',
          },
          {
            lineNumber: 26,
            code: '    int pivote = arr[fin];',
            concept: 'Selección de pivote',
            explanation:
              'Toma el último elemento del rango actual (arr[fin]) como valor de referencia.',
            effect:
              'Los elementos menores a pivote se moverán a su izquierda.',
          },
          {
            lineNumber: 27,
            code: '    int i = inicio - 1;',
            concept: 'Frontera de elementos menores',
            explanation:
              'Inicializa el índice frontera justo antes del inicio del tramo.',
            effect:
              'Marca dónde colocar el próximo valor menor que el pivote.',
          },
          {
            lineNumber: 29,
            code: '    for (int j = inicio; j < fin; j++) {',
            concept: 'Bucle de partición',
            explanation:
              'Explora con j cada elemento desde inicio hasta uno antes del pivote (fin - 1).',
            effect:
              'Compara cada elemento del segmento contra el pivote.',
          },
          {
            lineNumber: 30,
            code: '        if (arr[j] < pivote) {',
            concept: 'Comparación contra el pivote',
            explanation:
              'Detecta si el elemento actual arr[j] es menor que el pivote.',
            effect:
              'Si es menor, entra al bloque para intercambiarlo hacia la zona izquierda.',
          },
          {
            lineNumber: 31,
            code: '            i++;',
            concept: 'Avance de frontera izquierda',
            explanation:
              'Amplía en una posición la zona de elementos menores al pivote.',
            effect:
              'Prepara la casilla arr[i] para recibir el valor menor encontrado.',
          },
          {
            lineNumber: 32,
            code: '            int temp = arr[i];',
            concept: 'Variable temporal para intercambio (swap)',
            explanation:
              'Resguarda el valor original de arr[i] en temp antes de sobrescribirlo.',
            effect:
              'Evita perder el dato que había en arr[i].',
          },
          {
            lineNumber: 33,
            code: '            arr[i] = arr[j];',
            concept: 'Primera mitad del intercambio en memoria',
            explanation:
              'Copia el elemento menor arr[j] hacia la posición izquierda arr[i].',
            effect:
              'Modifica directamente el arreglo original.',
          },
          {
            lineNumber: 34,
            code: '            arr[j] = temp;',
            concept: 'Segunda mitad del intercambio en memoria',
            explanation:
              'Coloca en arr[j] el valor que habíamos guardado en temp.',
            effect:
              'Completa el intercambio de posiciones dentro del arreglo.',
          },
          {
            lineNumber: 35,
            code: '        }',
            concept: 'Cierre del if de partición',
            explanation:
              'Termina el intercambio condicional.',
            effect:
              'Pasa a la siguiente iteración de j.',
          },
          {
            lineNumber: 36,
            code: '    }',
            concept: 'Fin del recorrido de partición',
            explanation:
              'Finaliza la comparación de todos los elementos previos a fin.',
            effect:
              'Todos los menores al pivote quedaron agrupados hasta el índice i.',
          },
          {
            lineNumber: 38,
            code: '    int temp = arr[i + 1];',
            concept: 'Resguardo para ubicar el pivote en su posición final',
            explanation:
              'Guarda el elemento en i + 1 (primer elemento mayor o igual al pivote).',
            effect:
              'Prepara el intercambio final del pivote.',
          },
          {
            lineNumber: 39,
            code: '    arr[i + 1] = arr[fin];',
            concept: 'Colocación definitiva del pivote',
            explanation:
              'Mueve el pivote desde arr[fin] hasta su posición exacta ordenada i + 1.',
            effect:
              'El pivote queda con menores a su izquierda y mayores a su derecha.',
          },
          {
            lineNumber: 40,
            code: '    arr[fin] = temp;',
            concept: 'Cierre del intercambio del pivote',
            explanation:
              'Traslada el valor guardado en temp al extremo fin.',
            effect:
              'Conserva intactos todos los datos del arreglo.',
          },
          {
            lineNumber: 41,
            code: '    int pos_pivote = i + 1;',
            concept: 'Índice definitivo del pivote',
            explanation:
              'Almacena la posición exacta donde quedó asentado el pivote.',
            effect:
              'Sirve de punto divisor para ordenar mitad izquierda y mitad derecha.',
          },
          {
            lineNumber: 43,
            code: '    // Llamadas recursivas para cada mitad',
            concept: 'Comentario de recursividad',
            explanation:
              'Explica la estrategia divide y vencerás sobre ambas mitades.',
            effect:
              'Ignorado por el compilador.',
          },
          {
            lineNumber: 44,
            code: '    quicksort(arr, inicio, pos_pivote - 1);',
            concept: 'Llamada recursiva izquierda',
            explanation:
              'La función se llama a sí misma para ordenar los elementos a la izquierda del pivote.',
            effect:
              'Ordena recursivamente el subarreglo inferior.',
          },
          {
            lineNumber: 45,
            code: '    quicksort(arr, pos_pivote + 1, fin);',
            concept: 'Llamada recursiva derecha',
            explanation:
              'La función se llama a sí misma para ordenar los elementos a la derecha del pivote.',
            effect:
              'Ordena recursivamente el subarreglo superior dejando todo arr ordenado.',
          },
          {
            lineNumber: 46,
            code: '}',
            concept: 'Cierre de quicksort',
            explanation:
              'Termina la definición de quicksort.',
            effect:
              'Las tres funciones auxiliares ya son conocidas por el compilador antes de main().',
          },
          {
            lineNumber: 48,
            code: 'int main() {',
            concept: 'Punto de entrada main()',
            explanation:
              'Inicia la ejecución principal del programa.',
            effect:
              'Desde aquí se crean los datos y se invocan las tres funciones.',
          },
          {
            lineNumber: 49,
            code: '    int numeros[5] = {30, 10, 50, 20, 40};',
            concept: 'Arreglo desordenado de prueba',
            explanation:
              'Declara un arreglo de 5 enteros desordenados en memoria.',
            effect:
              'Reserva los 5 enteros que pasaremos como argumento.',
          },
          {
            lineNumber: 50,
            code: '    int n = 5;',
            concept: 'Tamaño del arreglo',
            explanation:
              'Almacena la longitud 5 del arreglo numeros.',
            effect:
              'Se enviará como argumento extra a las funciones.',
          },
          {
            lineNumber: 52,
            code: '    printf("Original: ");',
            concept: 'Etiqueta previa sin salto de línea',
            explanation:
              'Imprime el prefijo "Original: " dejando el cursor en la misma línea.',
            effect:
              'Prepara la línea para que imprimir_arreglo liste los valores al lado.',
          },
          {
            lineNumber: 53,
            code: '    imprimir_arreglo(numeros, n);',
            concept: 'Invocación de función void con argumentos',
            explanation:
              'Envía numeros y n a imprimir_arreglo.',
            effect:
              'Imprime "30 10 50 20 40 " seguido de salto de línea.',
          },
          {
            lineNumber: 55,
            code: '    // Capturamos el valor de retorno en una variable',
            concept: 'Comentario sobre captura de retorno',
            explanation:
              'Resalta cómo aprovechar el valor devuelto por return.',
            effect:
              'Ignorado por el compilador.',
          },
          {
            lineNumber: 56,
            code: '    int total = sumar_arreglo(numeros, n);',
            concept: 'Llamada y captura de función con retorno int',
            explanation:
              'Ejecuta sumar_arreglo(numeros, n) y guarda su resultado devuelto (150) en total.',
            effect:
              'La variable total toma el valor 150.',
          },
          {
            lineNumber: 57,
            code: '    printf("Suma total: %d\\n", total);',
            concept: 'Impresión del valor retornado',
            explanation:
              'Formatea y muestra el entero almacenado en total.',
            effect:
              'Imprime "Suma total: 150".',
          },
          {
            lineNumber: 59,
            code: '    // Ordenamos el arreglo original pasándolo a quicksort',
            concept: 'Comentario sobre modificación del arreglo original',
            explanation:
              'Recuerda que al pasar numeros se envía su dirección en memoria.',
            effect:
              'Ignorado por el compilador.',
          },
          {
            lineNumber: 60,
            code: '    quicksort(numeros, 0, n - 1);',
            concept: 'Llamada a quicksort con índices límite (0 a n - 1)',
            explanation:
              'Pasa el arreglo numeros desde el primer índice (0) hasta el último (4).',
            effect:
              'Reordena directamente numeros en memoria dejándolo como {10, 20, 30, 40, 50}.',
          },
          {
            lineNumber: 62,
            code: '    printf("Ordenado: ");',
            concept: 'Etiqueta para arreglo ya modificado',
            explanation:
              'Imprime "Ordenado: " sin salto de línea.',
            effect:
              'Prepara la última línea de salida.',
          },
          {
            lineNumber: 63,
            code: '    imprimir_arreglo(numeros, n);',
            concept: 'Reutilización de función void',
            explanation:
              'Vuelve a llamar a la misma función imprimir_arreglo sobre numeros ya ordenado.',
            effect:
              'Comprueba la modificación en memoria imprimiendo "10 20 30 40 50".',
          },
          {
            lineNumber: 65,
            code: '    return 0;',
            concept: 'Terminación exitosa de main',
            explanation:
              'Devuelve 0 al sistema operativo.',
            effect:
              'Finaliza la ejecución con código 0.',
          },
          {
            lineNumber: 66,
            code: '}',
            concept: 'Cierre de main',
            explanation:
              'Llave final del programa.',
            effect:
              'Fin del archivo fuente.',
          },
        ],
      },
    ],
    expectedOutput: `Original: 30 10 50 20 40
Suma total: 150
Ordenado: 10 20 30 40 50`,
  },
  practice: {
    prompt: 'Escribe el código con tres funciones definidas arriba de `main()`:',
    instructions: [
      {
        type: 'list',
        items: [
          {
            text: '**Función `void`:** `void mostrar_titulo(char texto[])` que imprima `=== %s ===\\n`.',
          },
          {
            text: '**Función con retorno `int`:** `int obtener_mayor(int arr[], int tamano)` que recorra el arreglo con un `for` y devuelva el número más grande. *(Pista: empieza asumiendo `int mayor = arr[0];` y actualiza si encuentras uno más grande)*.',
          },
          {
            text: '**Función que modifica un arreglo:** `void duplicar_elementos(int arr[], int tamano)` que multiplique por `2` cada elemento del arreglo original.',
          },
          {
            text: 'En `main()`:',
            subitems: [
              'Declara `int datos[4] = {4, 15, 8, 2};`.',
              'Llama a `mostrar_titulo("ANALISIS DE DATOS");`.',
              'Llama a `obtener_mayor(datos, 4)`, guarda el resultado en una variable `int max` e imprímelo.',
              'Llama a `duplicar_elementos(datos, 4)`.',
              'Vuelve a llamar a `obtener_mayor(datos, 4)` e imprime el nuevo máximo (debería ser `30`).',
            ],
          },
        ],
      },
    ],
    requirements: [
      {
        id: 'cap6-funcs-above-main',
        label: 'Definir mostrar_titulo, obtener_mayor y duplicar_elementos arriba de main()',
      },
      {
        id: 'cap6-header-output',
        label: 'Imprimir el encabezado "=== ANALISIS DE DATOS ==="',
      },
      {
        id: 'cap6-max-values',
        label: 'Calcular e imprimir el máximo inicial (15) y el nuevo máximo tras duplicar (30)',
      },
    ],
    starterFiles: [
      {
        name: 'main.c',
        content: `#include <stdio.h>

// Define aquí tus 3 funciones: mostrar_titulo, obtener_mayor y duplicar_elementos

int main() {
    int datos[4] = {4, 15, 8, 2};

    // Invoca tus funciones aquí

    return 0;
}
`,
      },
    ],
    solutionFiles: [
      {
        name: 'main.c',
        content: `#include <stdio.h>

void mostrar_titulo(char texto[]) {
    printf("=== %s ===\\n", texto);
}

int obtener_mayor(int arr[], int tamano) {
    int mayor = arr[0];
    for (int i = 1; i < tamano; i++) {
        if (arr[i] > mayor) {
            mayor = arr[i];
        }
    }
    return mayor;
}

void duplicar_elementos(int arr[], int tamano) {
    for (int i = 0; i < tamano; i++) {
        arr[i] = arr[i] * 2;
    }
}

int main() {
    int datos[4] = {4, 15, 8, 2};

    mostrar_titulo("ANALISIS DE DATOS");

    int max = obtener_mayor(datos, 4);
    printf("Maximo inicial: %d\\n", max);

    duplicar_elementos(datos, 4);

    int nuevo_max = obtener_mayor(datos, 4);
    printf("Nuevo maximo: %d\\n", nuevo_max);

    return 0;
}
`,
      },
    ],
  },
};
