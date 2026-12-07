import { ChapterData } from '../../types/course';

export const cap8: ChapterData = {
  id: 8,
  slug: 'cap-8',
  numberLabel: 'Cap 8',
  title: 'Repaso',
  theory: [
    {
      type: 'table',
      headers: ['Capítulo', 'Concepto clave', 'Sintaxis esencial'],
      rows: [
        [
          '**Base y `printf`**',
          'Estructura mínima, saltos de línea y compilación',
          '`#include <stdio.h>`, `int main()`, `\\n`, `gcc a.c -o a && ./a`',
        ],
        [
          '**Variables y `%`**',
          'Tipos, arreglos, constantes y formato',
          '`int` (`%d`), `float` (`%.2f`), `char[]` (`%s`), `const`, `arr[0]`',
        ],
        [
          '**Operadores**',
          'Cálculos, comparaciones (`1`/`0`) y lógica',
          '`+ - * /`, `== != < >=`, `&&` (Y), `||` (O)',
        ],
        [
          '**Condicionales**',
          'Toma de decisiones y menús',
          '`if / else if / else`, `switch / case / break / default`',
        ],
        [
          '**Bucles**',
          'Repetición controlada y recorrido de arreglos',
          '`for (int i = 0; i < n; i++)`, `while (cond)`',
        ],
        [
          '**Funciones**',
          'Reutilización de código y paso de arreglos',
          '`void f(int a)`, `int f(int arr[], int n)` con `return`',
        ],
        [
          '**`struct` y módulos**',
          'Datos compuestos y separación en archivos',
          '`struct Nombre { ... };`, `#include "archivo.h"`',
        ],
      ],
    },
    {
      type: 'heading',
      level: 2,
      text: 'El punto (`.`) y la llamada a funciones en C',
    },
    {
      type: 'paragraph',
      text: 'En lenguajes orientados a objetos (como Python, Java o JavaScript) es común llamar funciones con un punto: `objeto.funcion()`. **En C, el punto (`.`) es el operador de acceso a campos de un `struct`**, y las estructuras no tienen funciones internas de forma nativa.',
      isWarning: true,
    },
    {
      type: 'paragraph',
      text: 'Sin embargo, en C existen dos formas en las que verás el `.` trabajando junto a funciones:',
    },
    {
      type: 'heading',
      level: 3,
      text: '1. Pasando un campo a una función (lo más común):',
    },
    {
      type: 'paragraph',
      text: 'Usas el `.` para extraer un dato del `struct` y enviarlo como argumento.',
    },
    {
      type: 'code',
      language: 'c',
      code: 'imprimir_texto(jugador.alias);',
    },
    {
      type: 'heading',
      level: 3,
      text: '2. Llamando una función directamente con `.` (usando un puntero a función):',
    },
    {
      type: 'paragraph',
      text: 'Si dentro del `struct` guardas la referencia a una función existente, **sí puedes invocarla con el punto:**',
    },
    {
      type: 'code',
      language: 'c',
      code: `struct Boton {
    char texto[20];
    void (*presionar)(); // Campo que apunta a una función sin retorno
};`,
    },
    {
      type: 'paragraph',
      text: 'Luego le asignas el nombre de una función (`btn.presionar = abrir_menu;`) y la ejecutas así: `btn.presionar();`.',
    },
  ],
  solved: {
    files: [
      {
        name: 'main.c',
        language: 'c',
        content: `#include <stdio.h>

// Función normal que luego enlazaremos al struct
void mostrar_aprobado() {
    printf("  -> Estado: APROBADO\\n");
}

// Estructura con datos y un puntero a función
struct Materia {
    char nombre[30];
    int nota;
    void (*notificar)(); // Permite llamar una función usando "."
};

// Función que recibe un struct y la nota mínima
void evaluar_materia(struct Materia m, int minima) {
    printf("Materia: %s | Nota: %d\\n", m.nombre, m.nota);

    if (m.nota >= minima) {
        m.notificar(); // Llamada directa a función usando el "."
    } else {
        printf("  -> Estado: REPROBADO\\n");
    }
}

int main() {
    const int NOTA_MINIMA = 60;

    // Arreglo de estructuras (enlazando la función mostrar_aprobado)
    struct Materia cursos[3] = {
        {"Algoritmos", 85, mostrar_aprobado},
        {"Sistemas", 52, mostrar_aprobado},
        {"Bases de Datos", 74, mostrar_aprobado}
    };

    printf("=== REPORTE FINAL ===\\n");
    for (int i = 0; i < 3; i++) {
        evaluar_materia(cursos[i], NOTA_MINIMA);
    }

    return 0;
}`,
        explanations: [
          {
            lineNumber: 1,
            code: '#include <stdio.h>',
            concept: 'Inclusión estándar stdio.h',
            explanation:
              'Importa printf para todo el reporte integrador.',
            effect:
              'Habilita la salida formateada en consola.',
          },
          {
            lineNumber: 3,
            code: '// Función normal que luego enlazaremos al struct',
            concept: 'Comentario de callback / función objetivo',
            explanation:
              'Aclara que mostrar_aprobado es una función ordinaria de C cuya dirección se guardará en un struct.',
            effect:
              'Ignorado por el compilador.',
          },
          {
            lineNumber: 4,
            code: 'void mostrar_aprobado() {',
            concept: 'Función void sin parámetros',
            explanation:
              'Define una acción reutilizable que coincide con la firma void (*notificar)().',
            effect:
              'Su identificador mostrar_aprobado representa su dirección en memoria.',
          },
          {
            lineNumber: 5,
            code: '    printf("  -> Estado: APROBADO\\n");',
            concept: 'Mensaje de confirmación',
            explanation:
              'Imprime el estado aprobado indentado con flecha.',
            effect:
              'Se ejecutará cada vez que se invoque el puntero m.notificar().',
          },
          {
            lineNumber: 6,
            code: '}',
            concept: 'Fin de mostrar_aprobado',
            explanation:
              'Termina la función auxiliar.',
            effect:
              'Regresa el flujo al punto donde se invocó.',
          },
          {
            lineNumber: 8,
            code: '// Estructura con datos y un puntero a función',
            concept: 'Comentario de struct avanzado',
            explanation:
              'Introduce la combinación de campos de datos y referencia a función.',
            effect:
              'Ignorado por el compilador.',
          },
          {
            lineNumber: 9,
            code: 'struct Materia {',
            concept: 'Definición de struct Materia',
            explanation:
              'Agrupa nombre, calificación y acción asociada de una asignatura.',
            effect:
              'Declara el tipo compuesto struct Materia.',
          },
          {
            lineNumber: 10,
            code: '    char nombre[30];',
            concept: 'Campo cadena nombre',
            explanation:
              'Reserva espacio para el nombre de la materia.',
            effect:
              'Guarda textos como "Algoritmos" o "Sistemas".',
          },
          {
            lineNumber: 11,
            code: '    int nota;',
            concept: 'Campo entero nota',
            explanation:
              'Almacena la calificación entera obtenida.',
            effect:
              'Se comparará contra la nota mínima.',
          },
          {
            lineNumber: 12,
            code: '    void (*notificar)(); // Permite llamar una función usando "."',
            concept: 'Puntero a función como campo de struct',
            explanation:
              'Declara un campo capaz de almacenar la dirección de cualquier función void sin argumentos.',
            effect:
              'Habilita la sintaxis m.notificar() a través del operador punto.',
          },
          {
            lineNumber: 13,
            code: '};',
            concept: 'Cierre de struct Materia',
            explanation:
              'Termina la definición del struct con ;.',
            effect:
              'El tipo struct Materia queda disponible.',
          },
          {
            lineNumber: 15,
            code: '// Función que recibe un struct y la nota mínima',
            concept: 'Comentario de función evaluadora',
            explanation:
              'Describe los parámetros recibidos por evaluar_materia.',
            effect:
              'Ignorado por el compilador.',
          },
          {
            lineNumber: 16,
            code: 'void evaluar_materia(struct Materia m, int minima) {',
            concept: 'Función que combina struct y parámetro entero',
            explanation:
              'Recibe una copia de struct Materia m junto con el umbral entero minima.',
            effect:
              'Encapsula la lógica de impresión y decisión de cada materia.',
          },
          {
            lineNumber: 17,
            code: '    printf("Materia: %s | Nota: %d\\n", m.nombre, m.nota);',
            concept: 'Acceso a campos con punto (.) y múltiples especificadores',
            explanation:
              'Lee m.nombre y m.nota y los formatea con %s y %d.',
            effect:
              'Imprime el encabezado individual de la materia evaluada.',
          },
          {
            lineNumber: 19,
            code: '    if (m.nota >= minima) {',
            concept: 'Condicional if con operador comparativo >=',
            explanation:
              'Compara el campo m.nota contra la constante recibida en minima (60).',
            effect:
              'Decide si invocar el puntero a función o imprimir reprobado.',
          },
          {
            lineNumber: 20,
            code: '        m.notificar(); // Llamada directa a función usando el "."',
            concept: 'Invocación de puntero a función mediante operador punto',
            explanation:
              'Accede al campo notificar de m y ejecuta la función apuntada (mostrar_aprobado) con ().',
            effect:
              'Imprime "  -> Estado: APROBADO" para Algoritmos (85) y Bases de Datos (74).',
          },
          {
            lineNumber: 21,
            code: '    } else {',
            concept: 'Rama alternativa else',
            explanation:
              'Atrapa el caso en que m.nota es menor que minima.',
            effect:
              'Se activa para Sistemas (52 < 60).',
          },
          {
            lineNumber: 22,
            code: '        printf("  -> Estado: REPROBADO\\n");',
            concept: 'Salida de estado reprobado',
            explanation:
              'Muestra directamente que la materia no alcanzó la nota mínima.',
            effect:
              'Imprime "  -> Estado: REPROBADO" debajo de Sistemas.',
          },
          {
            lineNumber: 23,
            code: '    }',
            concept: 'Fin del condicional if / else',
            explanation:
              'Cierra el bloque de decisión.',
            effect:
              'Concluye la evaluación de la materia actual.',
          },
          {
            lineNumber: 24,
            code: '}',
            concept: 'Cierre de evaluar_materia',
            explanation:
              'Finaliza la función evaluar_materia.',
            effect:
              'Retorna el control al bucle for de main().',
          },
          {
            lineNumber: 26,
            code: 'int main() {',
            concept: 'Punto de entrada main',
            explanation:
              'Inicia la ejecución integrando constantes, arreglos de structs, bucles y funciones.',
            effect:
              'Abre el ámbito principal.',
          },
          {
            lineNumber: 27,
            code: '    const int NOTA_MINIMA = 60;',
            concept: 'Constante entera inmutable (const int)',
            explanation:
              'Fija en 60 el puntaje mínimo requerido para aprobar.',
            effect:
              'Protege NOTA_MINIMA contra modificaciones accidentales.',
          },
          {
            lineNumber: 29,
            code: '    // Arreglo de estructuras (enlazando la función mostrar_aprobado)',
            concept: 'Comentario sobre arreglo de structs',
            explanation:
              'Explica que cada elemento del arreglo es un struct Materia completo.',
            effect:
              'Ignorado por el compilador.',
          },
          {
            lineNumber: 30,
            code: '    struct Materia cursos[3] = {',
            concept: 'Arreglo de estructuras (struct Materia[3])',
            explanation:
              'Declara un arreglo contiguo de 3 elementos donde cada casilla contiene un struct Materia.',
            effect:
              'Abre la lista inicializadora para los índices 0, 1 y 2.',
          },
          {
            lineNumber: 31,
            code: '        {"Algoritmos", 85, mostrar_aprobado},',
            concept: 'Inicialización de cursos[0] con referencia a función',
            explanation:
              'Asigna nombre "Algoritmos", nota 85 y enlaza mostrar_aprobado (sin paréntesis) al campo notificar.',
            effect:
              'cursos[0].notificar apunta a mostrar_aprobado.',
          },
          {
            lineNumber: 32,
            code: '        {"Sistemas", 52, mostrar_aprobado},',
            concept: 'Inicialización de cursos[1]',
            explanation:
              'Inicializa la segunda materia con nota 52 y la misma función enlazada.',
            effect:
              'cursos[1] queda almacenado con nota 52.',
          },
          {
            lineNumber: 33,
            code: '        {"Bases de Datos", 74, mostrar_aprobado}',
            concept: 'Inicialización de cursos[2]',
            explanation:
              'Inicializa la tercera materia con nota 74 y el puntero mostrar_aprobado.',
            effect:
              'Completa los 3 elementos del arreglo cursos.',
          },
          {
            lineNumber: 34,
            code: '    };',
            concept: 'Cierre de inicialización del arreglo',
            explanation:
              'Cierra la llave de inicialización del arreglo cursos con punto y coma.',
            effect:
              'Los 3 structs quedan listos en memoria.',
          },
          {
            lineNumber: 36,
            code: '    printf("=== REPORTE FINAL ===\\n");',
            concept: 'Encabezado general del reporte',
            explanation:
              'Imprime la cabecera antes de recorrer el arreglo.',
            effect:
              'Muestra "=== REPORTE FINAL ===".',
          },
          {
            lineNumber: 37,
            code: '    for (int i = 0; i < 3; i++) {',
            concept: 'Bucle for sobre arreglo de structs',
            explanation:
              'Recorre los índices i = 0, 1 y 2 del arreglo cursos.',
            effect:
              'Procesa secuencialmente las 3 materias.',
          },
          {
            lineNumber: 38,
            code: '        evaluar_materia(cursos[i], NOTA_MINIMA);',
            concept: 'Paso de elemento struct y constante a función',
            explanation:
              'Envía el struct en la posición cursos[i] junto con NOTA_MINIMA a evaluar_materia.',
            effect:
              'Evalúa e imprime el resultado de cada una de las 3 materias.',
          },
          {
            lineNumber: 39,
            code: '    }',
            concept: 'Fin del bucle for',
            explanation:
              'Termina el recorrido de las 3 materias.',
            effect:
              'Pasa al cierre del programa.',
          },
          {
            lineNumber: 41,
            code: '    return 0;',
            concept: 'Fin exitoso del programa',
            explanation:
              'Retorna 0 al sistema operativo.',
            effect:
              'Concluye la ejecución con estado 0.',
          },
          {
            lineNumber: 42,
            code: '}',
            concept: 'Cierre de main',
            explanation:
              'Cierra la función principal.',
            effect:
              'Fin del archivo fuente.',
          },
        ],
      },
    ],
    outputHeader: '//Salida esperada',
    expectedOutput: `=== REPORTE FINAL ===
Materia: Algoritmos | Nota: 85
  -> Estado: APROBADO
Materia: Sistemas | Nota: 52
  -> Estado: REPROBADO
Materia: Bases de Datos | Nota: 74
  -> Estado: APROBADO`,
  },
  practice: {
    prompt:
      'Escribe el código que simule un pequeño sistema de alertas de inventario combinando todo lo visto:',
    instructions: [
      {
        type: 'list',
        items: [
          {
            text: 'Crea una función `void alerta_stock()` que imprima `"  -> [ALERTA] Reponer producto pronto.\\n"`.',
          },
          {
            text: 'Define un `struct Producto` con tres campos:',
            subitems: [
              '`char nombre[30];`',
              '`int cantidad;`',
              '`void (*avisar)();` (puntero a función).',
            ],
          },
          {
            text: 'En `main()`:',
            subitems: [
              'Declara una constante `const int LIMITE = 5;`.',
              'Crea un arreglo de 3 `struct Producto` asignando `alerta_stock` al tercer campo de cada uno.',
              'Recorre el arreglo con un bucle `for`.',
              'En cada vuelta, imprime `nombre` y `cantidad` en un solo `printf` usando el operador `.`.',
              'Si `cantidad` es menor o igual a `LIMITE`, invoca la función usando el punto: `productos[i].avisar();`.',
            ],
          },
        ],
      },
    ],
    requirements: [
      {
        id: 'cap8-func-alerta',
        label: 'Definir void alerta_stock() con el mensaje de alerta requerido',
      },
      {
        id: 'cap8-struct-ptr',
        label: 'Definir struct Producto con char nombre[30], int cantidad y void (*avisar)()',
      },
      {
        id: 'cap8-const-array-loop',
        label: 'Declarar const int LIMITE = 5, arreglo de 3 productos y recorrerlo con for',
      },
      {
        id: 'cap8-invoke-dot',
        label: 'Invocar productos[i].avisar() cuando cantidad <= LIMITE y mostrar la alerta en salida',
      },
    ],
    starterFiles: [
      {
        name: 'main.c',
        content: `#include <stdio.h>

// 1. Crea void alerta_stock()

// 2. Define struct Producto con nombre[30], cantidad y void (*avisar)()

int main() {
    const int LIMITE = 5;

    // 3. Declara el arreglo productos[3] y recórrelo con un bucle for

    return 0;
}
`,
      },
    ],
    solutionFiles: [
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
        {"Teclado", 12, alerta_stock},
        {"Mouse", 3, alerta_stock},
        {"Cable USB", 5, alerta_stock}
    };

    for (int i = 0; i < 3; i++) {
        printf("Producto: %s | Cantidad: %d\\n", productos[i].nombre, productos[i].cantidad);
        if (productos[i].cantidad <= LIMITE) {
            productos[i].avisar();
        }
    }

    return 0;
}
`,
      },
    ],
  },
};
