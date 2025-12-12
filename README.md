# CMPC Libros

Sistema de gestion de inventario para la tienda de libros CMPC-Libros. Basicamente es un CRUD de libros con algunas funcionalidades extra como exportar a CSV, filtros avanzados y subida de imagenes.

## Que hace esta app?

- Login con JWT
- CRUD completo de libros (crear, listar, editar, eliminar)
- Filtros por genero, autor, editorial y disponibilidad
- Busqueda en tiempo real (con debounce para no saturar el server)
- Ordenamiento por cualquier campo
- Paginacion desde el servidor
- Exportar listado a CSV
- Subir imagen de portada para cada libro
- Soft delete (los libros no se borran de verdad, quedan marcados)

## Stack

**Backend:** NestJS + TypeScript + Sequelize + PostgreSQL
**Frontend:** React + TypeScript + Tailwind CSS
**Infra:** Docker + Docker Compose

## Como levantar el proyecto

### Con Docker (lo mas facil)

```bash
cd infra
docker-compose up -d
```

Y listo. La app queda corriendo en:
- Frontend: http://localhost:4173
- Backend API: http://localhost:3000/api
- Swagger: http://localhost:3000/api/docs

### Sin Docker (desarrollo local)

Necesitas tener PostgreSQL corriendo. Despues:

```bash
# Backend
cd backend
cp .env.example .env  # edita con tus datos de postgres
npm install
npm run start:dev

# Frontend (en otra terminal)
cd frontend
npm install
npm run dev
```

## Credenciales de prueba

```
Email: admin@cmpc.com
Password: password123
```

El usuario se crea automaticamente cuando levanta el backend por primera vez.

## Arquitectura

El backend esta organizado en modulos:

```
backend/src/
  auth/         # login, jwt, guards
  books/        # crud de libros, csv export
  users/        # manejo de usuarios
  common/       # logger, interceptors, filters
```

La base de datos tiene 5 tablas:
- `users` - usuarios del sistema
- `books` - los libros
- `authors` - autores (normalizado)
- `publishers` - editoriales (normalizado)
- `genres` - generos (normalizado)

Los libros tienen FK a authors, publishers y genres. Esto evita duplicar datos cuando muchos libros tienen el mismo autor.

### Modelo de datos

```
users
  - id, email, password, name

books
  - id, title, authorId, publisherId, genreId
  - price, available, imageUrl

authors     -> books (1:N)
publishers  -> books (1:N)
genres      -> books (1:N)
```

Todos los modelos tienen `createdAt`, `updatedAt` y `deletedAt` (para soft delete).

## API

La documentacion completa esta en Swagger: http://localhost:3000/api/docs

Endpoints principales:

| Metodo | Ruta | Que hace | Requiere auth? |
|--------|------|----------|----------------|
| POST | /api/auth/login | Login | No |
| POST | /api/auth/register | Registro | No |
| GET | /api/books | Listar libros | No |
| GET | /api/books/:id | Ver un libro | No |
| POST | /api/books | Crear libro | Si |
| PATCH | /api/books/:id | Editar libro | Si |
| DELETE | /api/books/:id | Eliminar libro | Si |
| GET | /api/books/export/csv | Exportar CSV | Si |
| POST | /api/books/upload-image | Subir imagen | Si |
| GET | /api/books/filters | Obtener filtros | No |

### Parametros del listado

`GET /api/books` acepta estos query params:

- `search` - busca en el titulo
- `genre` - filtra por genero
- `author` - filtra por autor
- `publisher` - filtra por editorial
- `available` - true/false
- `page` - pagina (default 1)
- `limit` - items por pagina (default 10)
- `sortBy` - campo para ordenar
- `sortOrder` - ASC o DESC

Ejemplo: `/api/books?search=quijote&genre=Novela&page=1&limit=20&sortBy=price&sortOrder=DESC`

## Tests

El proyecto tiene tests unitarios tanto en el backend como en el frontend. El backend usa Jest y el frontend usa Vitest.

### Ejecutar tests localmente

```bash
# Backend
cd backend
npm test                    # correr tests una vez
npm run test:watch          # correr tests en modo watch
npm run test:cov            # correr tests con coverage

# Frontend
cd frontend
npm test                    # correr tests una vez
npm run test:coverage       # correr tests con coverage
```

### Ejecutar tests en Docker

Si tienes los contenedores corriendo, puedes ejecutar los tests asi:

```bash
# Backend
docker exec cmpc-libros-backend npm test
docker exec cmpc-libros-backend npm run test:cov

# Frontend
docker exec cmpc-libros-frontend npm test
docker exec cmpc-libros-frontend npm run test:coverage
```

### Que se testea?

**Backend:**
- Autenticacion (login, registro, JWT)
- CRUD de libros (crear, leer, actualizar, eliminar)
- Exportacion a CSV
- Filtros y paginacion
- Validaciones y manejo de errores
- Entidades y sus metodos (hashPassword, validatePassword)

**Frontend:**
- Componentes de paginas (login, registro, listado, formularios)
- Servicios de API
- Contexto de autenticacion
- Hooks personalizados

Cobertura actual:
- Backend: ~80% statements
- Frontend: ~85% statements

## Decisiones tecnicas

**Por que Sequelize y no TypeORM?**
El requerimiento pedia Sequelize. Funciona bien con el patron de modulos de NestJS.

**Por que soft delete?**
Es un requerimiento. Ademas es buena practica para no perder datos historicos.

**Por que normalizar autores/editoriales/generos?**
Si 100 libros tienen el mismo autor, no quiero guardar "Gabriel Garcia Marquez" 100 veces. Con una tabla separada, guardo el nombre una vez y los libros referencian el ID.

**Por que transacciones en create/update/delete?**
Cuando creo un libro, primero busco/creo el autor, editorial y genero. Si algo falla en el medio, quiero que todo se deshaga. Las transacciones garantizan eso.

**Por que JWT en lugar de sesiones?**
Es stateless, escala mejor, y es lo que se usa comunmente en APIs REST.

**Por que debounce en la busqueda?**
Sin debounce, cada tecla que presiona el usuario dispara una request al server. Con 300ms de debounce, espero a que el usuario deje de escribir antes de buscar.

## Estructura de carpetas

```
/
  backend/
    src/
      auth/        # autenticacion
      books/       # libros
      users/       # usuarios
      common/      # cosas compartidas
      config/      # configuracion
    test/          # tests
    uploads/       # imagenes subidas

  frontend/
    src/
      components/  # componentes reutilizables
      contexts/    # react context (auth)
      hooks/       # custom hooks
      pages/       # paginas
      services/    # llamadas al api
      types/       # tipos typescript
      __tests__/   # tests

  infra/
    docker-compose.yml
```

## Variables de entorno

### Backend (.env)

```env
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=postgres
DATABASE_PASSWORD=postgres
DATABASE_NAME=cmpc_libros
JWT_SECRET=tu-secreto-super-seguro
JWT_EXPIRATION=24h
PORT=3000
```

### Frontend

El frontend usa `VITE_API_URL` para saber donde esta el backend. En Docker ya viene configurado.

---

## Autor

**Juan Pablo Campiño Toro**
Programador Senior Fullstack

---

Hecho para la prueba tecnica de CMPC-Libros.
