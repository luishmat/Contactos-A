# Agenda de Contactos (PHP + Frontend)

Archivos añadidos al proyecto:

- `contactos.html` — Interfaz principal (usa `css/styles.css` y `js/app.js`).
- `css/styles.css` — Estilos y tematización (light/dark).
- `js/app.js` — Lógica frontend: carga, búsqueda, carousel, CRUD (fetch a `api.php`).
- `db.php` — Helper PDO para conexión a MySQL.
- `api.php` — Endpoints: `action=list|create|update|delete|change_status|reorder`.
- `sql/create_tables.sql` — Script para crear la base de datos y tablas.

Despliegue local rápido (Windows, XAMPP/WAMP):

1. Instala XAMPP o WAMP y arranca Apache + MySQL.
2. Copia todo este directorio a tu carpeta pública de Apache (por ejemplo `C:\xampp\htdocs\contactos`).
3. Importa la base de datos: desde phpMyAdmin o CLI importa `sql/create_tables.sql`.
4. Edita `db.php` y ajusta `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS` acorde a tu entorno.
5. Abre en el navegador: `http://localhost/contactos/contactos.html` (ajusta la ruta si cambiaste la carpeta).

Notas y limitaciones:
- No hay autenticación real implementada; `users` está incluido como placeholder.
- API no está protegida contra CSRF ni autenticada; para producción añade validación, sesiones y TLS.
- `db.php` usa PDO con excepciones; ajusta permisos según tu host.

Pruebas rápidas:
- Después de importar la base de datos, visita la página y usa "+ Nuevo contacto" para crear registros.
- La interfaz usa `api.php?action=list` para obtener datos. Si no ves contactos, verifica `db.php` configuración y revisa errores en la consola del navegador o el log de Apache/PHP.

Extensiones sugeridas:
- Añadir login con sesiones y protección CSRF.
- Añadir validación y sanitización adicional en el backend.
- Mejorar el carousel y añadir paginación/virtualización para muchos contactos.
