# XAcademy Challenge: Football API Fullstack

## Descripción General
El presente proyecto constituye la solución técnica integral al desafío fullstack. Consiste en una aplicación web diseñada para la gestión, visualización y administración de perfiles de jugadores de fútbol, soportada por un backend en NestJS, una base de datos MySQL inicializada de manera automatizada y una interfaz de usuario desarrollada en Angular. Todo el entorno se encuentra orquestado y empaquetado bajo tecnología Docker.

## Arquitectura y Componentes
El sistema se ha diseñado bajo una estricta separación de responsabilidades funcionales y de infraestructura:

- **Frontend (Angular)**: Aplicación web responsiva de una sola página (SPA). Construida utilizando componentes reactivos, ruteo protegido y comunicación por servicios HTTP que inyectan el token JWT globalmente mediante interceptores.
- **Backend (NestJS)**: Interfaz de Programación de Aplicaciones (API) de naturaleza REST. Su diseño estructural implementa el Patrón Repository (para el desacoplamiento en el acceso a datos) e Inyección de Dependencias. Se proveen controladores blindados por autenticación (Guards) y DTOs para la validación estricta en el tráfico de entrada.
- **Base de Datos (MySQL)**: Capa de persistencia enlazada vía el ORM Sequelize. Inicializa su esquema base poblado con registros a través de un archivo SQL (init.sql), permitiendo paralelamente la generación estructurada y sincronizada de nuevas entidades como usuarios.

## Requisitos Previos
La arquitectura se estructuró bajo el principio de portabilidad absoluta mediante contenedores. Para el despliegue del ecosistema de desarrollo o producción, no se requiere la instalación de Node.js, Angular CLI ni motores de bases de datos locales.

Requisitos estrictos de infraestructura host:
- Docker Engine
- Docker Compose

## Guía de Despliegue Paso a Paso (Walkthrough)

1. **Clonar el repositorio**
   Ejecutar la clonación del repositorio hacia el entorno local.

2. **Creación del entorno**
   En la raíz del proyecto, crear el archivo que gobernará la configuración de contenedores copiando la plantilla provista:
   ```bash
   cp .env.example .env
   ```

3. **Construcción y ejecución**
   Ejecutar el comando unificado que se encarga de crear la red, levantar el motor de base de datos e instruir el aislamiento y construcción interna de las dependencias tanto para el Backend como el Frontend:
   ```bash
   docker-compose up --build
   ```

4. **Direcciones de acceso local**
   Una vez que el orquestador finalice de estabilizar los servicios, los recursos quedan expuestos en los siguientes puertos:
   - Frontend (Angular): http://localhost:4200
   - Backend API (NestJS): http://localhost:3000
   - Interfaz de documentación OpenAPI (Swagger): http://localhost:3000/api/docs

## Decisiones Críticas de Diseño e Ingeniería
Durante la integración del ORM Sequelize con la base de datos MySQL provista mediante el archivo de volcado inicial, se detectó una inestabilidad técnica vinculada al controlador nativo mysql2. Dicho driver presentaba problemas de codificación e ignoraba las directivas globales, inyectando ruido de caracteres bajo formato Latin1 que afectaba las consultas no directas y la persistencia de atributos específicos.

Se optó por una solución pragmática de blindaje de datos a nivel de capa de aplicación, garantizando estabilidad sin corromper la base de datos de origen ni deshabilitar el flag synchronize: true (necesario para el ecosistema de autenticación de usuarios):
- **Blindaje en Modelo (PlayerModel)**: Se aplicaron interceptores de lectura y escritura (getters y setters) en las columnas críticas. Las mutaciones convierten el flujo a la codificación requerida en tiempo real, contrarrestando la deficiencia de transporte del driver en inserciones directas (POST/PATCH) y lecturas primarias.
- **Blindaje en Servicios (PlayersService)**: Se desarrolló el helper de pre-procesamiento fixFilterEncoding. Este método intercepta y sanitiza las búsquedas de los filtros activos del DTO antes de su delegación a las consultas de Sequelize, aislando el Patrón Repository de las correcciones de codificación derivadas del controlador.

## Estado de Funcionalidades
El ecosistema cuenta con los siguientes requerimientos completados y en estado operativo:
- Grilla paginada controlada de manera transaccional desde el servidor.
- Filtros combinados por campos activos del DTO.
- Interfaz gráfica detallada con integraciones visuales de atributos estadísticos.
- Formulario reactivo de edición persistente y creación con validaciones condicionales.
- Exportación transaccional a formato CSV incorporando la codificación BOM \uFEFF.
- Autenticación asimétrica basada en JSON Web Tokens y protección en capas (Guards y Roles).
- Especificación técnica generada en tiempo real mediante Swagger (OpenAPI).
