import { ChapterData } from '../../types/course';

export const cap7: ChapterData = {
  id: 7,
  slug: 'cap-7',
  numberLabel: 'Cap 7',
  title: 'Estructuras (struct) y módulos externos',
  theory: [
    {
      type: 'heading',
      level: 2,
      text: 'Estructuras personalizadas (`struct`)',
    },
    {
      type: 'paragraph',
      text: 'Un `struct` agrupa variables de distintos tipos bajo un mismo molde. A cada variable interna se le llama **campo** o propiedad, y se accede a ella con el operador punto (`.`).',
    },
    {
      type: 'code',
      language: 'c',
      code: `struct Persona {
    char nombre[50];
    int edad;
};`,
    },
    {
      type: 'paragraph',
      text: 'Para crear una variable de ese tipo: `struct Persona p1 = {"Luis", 22};`, y para leer un campo: `p1.edad`.',
    },
    {
      type: 'heading',
      level: 2,
      text: 'Múltiples especificadores en un mismo `printf`',
    },
    {
      type: 'paragraph',
      text: 'Puedes combinar varios especificadores (`%s`, `%d`, `%.2f`) en una sola línea de texto. C los reemplaza **en orden estricto de izquierda a derecha** usando las variables que pasas después de la coma:',
    },
    {
      type: 'code',
      language: 'c',
      code: `printf("Usuario: %s | Edad: %d\\n", p1.nombre, p1.edad);`,
    },
    {
      type: 'heading',
      level: 2,
      text: 'Pasar un `struct` a una función',
    },
    {
      type: 'paragraph',
      text: 'Una estructura se pasa como argumento igual que un `int`: especificas el tipo (`struct Persona`) y el nombre del parámetro. Por defecto, C envía una **copia** de la estructura, lo que te permite leer sus campos dentro de la función sin modificar la original.',
    },
    {
      type: 'heading',
      level: 2,
      text: 'Módulos y archivos externos (`#include "..."`)',
    },
    {
      type: 'paragraph',
      text: 'Cuando un programa crece, conviene separar las estructuras y funciones en archivos externos (archivos de cabecera `.h`) para mantener `main.c` limpio y reutilizar código.',
    },
    {
      type: 'list',
      items: [
        {
          text: '`#include <stdio.h>` (con picoparéntesis): busca librerías estándar del sistema.',
        },
        {
          text: '`#include "modulo.h"` (con comillas dobles): busca el archivo en tu propia carpeta del proyecto.',
          isWarning: true,
        },
      ],
    },
  ],
  solved: {
    introNote: 'Crea dos archivos en la misma carpeta.',
    files: [
      {
        name: 'jugador.h',
        label: 'Archivo 1: jugador.h (el módulo externo)',
        language: 'h',
        content: `#include <stdio.h>

// Definición de la estructura
struct Jugador {
    char alias[30];
    int nivel;
    int puntos;
};

// Función que recibe el struct y usa múltiples especificadores
void mostrar_ficha(struct Jugador j){
    printf("Jugador: %s | Nivel: %d | Puntos: %d\\n", j.alias, j.nivel, j.puntos);
}`,
        explanations: [
          {
            lineNumber: 1,
            code: '#include <stdio.h>',
            concept: 'Inclusión de librería del sistema (<...>)',
            explanation:
              'Usa picoparéntesis para importar la librería estándar stdio.h dentro del archivo de cabecera.',
            effect:
              'Permite usar printf tanto en jugador.h como en cualquier archivo .c que incluya este módulo.',
          },
          {
            lineNumber: 3,
            code: '// Definición de la estructura',
            concept: 'Comentario de molde de datos',
            explanation:
              'Anuncia la creación del tipo compuesto struct Jugador.',
            effect:
              'Ignorado por el compilador.',
          },
          {
            lineNumber: 4,
            code: 'struct Jugador {',
            concept: 'Declaración de struct personalizado',
            explanation:
              'Inicia la definición del molde Jugador que agrupará tres propiedades relacionadas.',
            effect:
              'Registra el nuevo tipo struct Jugador para usarlo en variables y parámetros.',
          },
          {
            lineNumber: 5,
            code: '    char alias[30];',
            concept: 'Campo de texto dentro del struct',
            explanation:
              'Define el primer campo alias como cadena de hasta 29 caracteres visibles más \'\\0\'.',
            effect:
              'Reserva 30 bytes dentro de cada instancia de struct Jugador.',
          },
          {
            lineNumber: 6,
            code: '    int nivel;',
            concept: 'Campo entero nivel',
            explanation:
              'Define el segundo campo entero para almacenar el nivel actual del jugador.',
            effect:
              'Forma parte de cada estructura Jugador creada.',
          },
          {
            lineNumber: 7,
            code: '    int puntos;',
            concept: 'Campo entero puntos',
            explanation:
              'Define el tercer campo entero para guardar la puntuación acumulada.',
            effect:
              'Completa los tres datos internos del molde.',
          },
          {
            lineNumber: 8,
            code: '};',
            concept: 'Cierre obligatorio de struct con punto y coma (;)',
            explanation:
              'Cierra la declaración del struct; en C las definiciones de estructuras terminan siempre con };.',
            effect:
              'Concluye formalmente el tipo struct Jugador.',
          },
          {
            lineNumber: 10,
            code: '// Función que recibe el struct y usa múltiples especificadores',
            concept: 'Comentario de función modular',
            explanation:
              'Explica que mostrar_ficha opera sobre una copia de struct Jugador.',
            effect:
              'Ignorado por el compilador.',
          },
          {
            lineNumber: 11,
            code: 'void mostrar_ficha(struct Jugador j){',
            concept: 'Paso de struct por valor a una función',
            explanation:
              'Define una función void que recibe una copia del struct Jugador bajo el parámetro local j.',
            effect:
              'Permite acceder de forma segura a los campos de j sin alterar la variable original en main.',
          },
          {
            lineNumber: 12,
            code: '    printf("Jugador: %s | Nivel: %d | Puntos: %d\\n", j.alias, j.nivel, j.puntos);',
            concept: 'Operador punto (.) y múltiples especificadores en orden',
            explanation:
              'Extrae j.alias, j.nivel y j.puntos con el operador . y los inserta de izquierda a derecha en %s, %d y %d.',
            effect:
              'Imprime una fila completa formateada con los tres datos del jugador recibido.',
          },
          {
            lineNumber: 13,
            code: '}',
            concept: 'Fin de mostrar_ficha en el módulo',
            explanation:
              'Cierra la función auxiliar del módulo jugador.h.',
            effect:
              'Deja listo el módulo externo para ser importado desde main.c.',
          },
        ],
      },
      {
        name: 'main.c',
        label: 'Archivo 2: main.c (el programa principal)',
        language: 'c',
        content: `#include "jugador.h" // Importamos nuestro módulo externo

int main(){
    struct Jugador j1 = {"Kira", 12, 4500};
    struct Jugador j2 = {"Neo", 8, 2100};

    printf("=== TABLA DE JUGADORES ===\\n");
    mostrar_ficha(j1);
    mostrar_ficha(j2);

    return 0;
}`,
        explanations: [
          {
            lineNumber: 1,
            code: '#include "jugador.h" // Importamos nuestro módulo externo',
            concept: 'Inclusión de módulo local con comillas dobles ("...")',
            explanation:
              'Indica al preprocesador que busque jugador.h en la misma carpeta del proyecto e inserte su contenido aquí.',
            effect:
              'Trae automáticamente stdio.h, struct Jugador y la función mostrar_ficha a main.c.',
          },
          {
            lineNumber: 3,
            code: 'int main(){',
            concept: 'Función principal limpia y modular',
            explanation:
              'Inicia el programa principal apoyándose en las definiciones del módulo externo.',
            effect:
              'Comienza la ejecución de main.',
          },
          {
            lineNumber: 4,
            code: '    struct Jugador j1 = {"Kira", 12, 4500};',
            concept: 'Instanciación e inicialización de struct',
            explanation:
              'Crea la variable j1 de tipo struct Jugador asignando en orden alias ("Kira"), nivel (12) y puntos (4500).',
            effect:
              'Reserva e inicializa en memoria todos los campos de j1.',
          },
          {
            lineNumber: 5,
            code: '    struct Jugador j2 = {"Neo", 8, 2100};',
            concept: 'Segunda instancia independiente del mismo molde',
            explanation:
              'Crea una segunda variable j2 reutilizando struct Jugador con sus propios datos ("Neo", 8, 2100).',
            effect:
              'Mantiene en memoria dos fichas distintas con la misma estructura.',
          },
          {
            lineNumber: 7,
            code: '    printf("=== TABLA DE JUGADORES ===\\n");',
            concept: 'Impresión de encabezado',
            explanation:
              'Muestra el título de la tabla en la salida estándar.',
            effect:
              'Imprime "=== TABLA DE JUGADORES ===".',
          },
          {
            lineNumber: 8,
            code: '    mostrar_ficha(j1);',
            concept: 'Envío del primer struct a función externa',
            explanation:
              'Pasa una copia de j1 a mostrar_ficha definida en jugador.h.',
            effect:
              'Imprime "Jugador: Kira | Nivel: 12 | Puntos: 4500".',
          },
          {
            lineNumber: 9,
            code: '    mostrar_ficha(j2);',
            concept: 'Reutilización de función modular con segundo struct',
            explanation:
              'Pasa una copia de j2 a mostrar_ficha.',
            effect:
              'Imprime "Jugador: Neo | Nivel: 8 | Puntos: 2100".',
          },
          {
            lineNumber: 11,
            code: '    return 0;',
            concept: 'Retorno exitoso',
            explanation:
              'Devuelve 0 al sistema operativo.',
            effect:
              'Finaliza limpiamente el programa multi-archivo.',
          },
          {
            lineNumber: 12,
            code: '}',
            concept: 'Cierre de main',
            explanation:
              'Cierra el bloque principal en main.c.',
            effect:
              'Fin del programa.',
          },
        ],
      },
    ],
    outputHeader: '//Salida esperada',
    expectedOutput: `=== TABLA DE JUGADORES ===
Jugador: Kira | Nivel: 12 | Puntos: 4500
Jugador: Neo | Nivel: 8 | Puntos: 2100`,
  },
  practice: {
    prompt:
      'Crea un pequeño sistema de inventario dividido en dos archivos dentro de la misma carpeta:',
    instructions: [
      {
        type: 'list',
        ordered: true,
        items: [
          {
            text: '**Archivo `producto.h`:**',
            subitems: [
              'Define una estructura `struct Producto` con tres campos: `char nombre[50];`, `int stock;` y `float precio;`.',
              'Define una función `void imprimir_producto(struct Producto p)` que imprima los tres campos en **un solo** `printf` usando `%s`, `%d` y `%.2f` (por ejemplo: `Producto: Teclado | Stock: 10 | Precio: $25.50`).',
            ],
          },
          {
            text: '**Archivo `tienda.c`:**',
            subitems: [
              'Incluye `"producto.h"`.',
              'En `main()`, crea dos variables de tipo `struct Producto` con datos a tu elección.',
              'Llama a `imprimir_producto(...)` para mostrar ambos productos.',
            ],
          },
        ],
      },
    ],
    requirements: [
      {
        id: 'cap7-files',
        label: 'Mantener los dos archivos requeridos: producto.h y tienda.c',
      },
      {
        id: 'cap7-header-struct',
        label: 'Definir struct Producto e imprimir_producto con %s, %d y %.2f en producto.h',
      },
      {
        id: 'cap7-include-local',
        label: 'Incluir #include "producto.h" en tienda.c',
      },
      {
        id: 'cap7-output',
        label: 'Crear e imprimir 2 productos distintos usando imprimir_producto',
      },
    ],
    starterFiles: [
      {
        name: 'producto.h',
        content: `#include <stdio.h>

// 1. Define struct Producto (nombre[50], stock, precio)

// 2. Define void imprimir_producto(struct Producto p)
`,
      },
      {
        name: 'tienda.c',
        content: `#include "producto.h"

int main() {
    // Crea dos variables struct Producto y muéstralas con imprimir_producto

    return 0;
}
`,
      },
    ],
    solutionFiles: [
      {
        name: 'producto.h',
        content: `#include <stdio.h>

struct Producto {
    char nombre[50];
    int stock;
    float precio;
};

void imprimir_producto(struct Producto p) {
    printf("Producto: %s | Stock: %d | Precio: $%.2f\\n", p.nombre, p.stock, p.precio);
}
`,
      },
      {
        name: 'tienda.c',
        content: `#include "producto.h"

int main() {
    struct Producto p1 = {"Teclado", 10, 25.50};
    struct Producto p2 = {"Monitor", 4, 189.99};

    imprimir_producto(p1);
    imprimir_producto(p2);

    return 0;
}
`,
      },
    ],
  },
};
