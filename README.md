# Lumen Lab

Sitio web de servicios tecnológicos e impresión 3D, con catálogo público y panel de administración.

## Requisitos

- Node.js 22.12 o superior
- Bun 1.3 o superior
- Una base de datos PostgreSQL compatible con las variables de entorno incluidas en `.env.example`

## Ejecutar en local

```bash
bun install
cp .env.example .env
# Completa las variables de .env
bun run dev
```

Abre `http://localhost:3000`.

## Compilar para producción

```bash
bun run build
bun run start
```

El servidor de producción queda disponible en el puerto `3000`. Puedes cambiarlo con la variable `PORT`.

## Pruebas

```bash
bun run test
```

## Estructura principal

- `src/routes`: páginas, acceso, catálogo y panel.
- `src/components`: animaciones y escenas interactivas.
- `src/assets`: logotipos e imágenes locales.
- `drizzle/migrations`: estructura y permisos de la base de datos.

La primera cuenta registrada recibe permisos de administración. El panel está en `/panel` y el acceso en `/auth`.
