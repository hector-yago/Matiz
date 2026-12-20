# Datos y migraciones

Almacén: `localStorage`, clave `matiz:estado`, un solo documento JSON. Esquema actual: **1**.

Campos: `ajustes` (tonos activos, emojis, longitud, n, yo, jerga), `conversacion` (nombre y género de la otra persona), `favoritos`, `propias` (plantillas propias), `recientes` (ids de plantillas ya mostradas, máx. 90).

- Al cargar, `almacen.migrar` valida y normaliza: lo que no encaja vuelve al valor por defecto.
- Al importar se rechaza lo que no sea una copia de Matiz o venga de un esquema mayor.
- Para cambiar el esquema: subir `ESQUEMA`, añadir el paso en `migrar` (añadir → migrar → retirar en versiones distintas) y un test.
- Volver atrás: publicar versión nueva que entienda el esquema vigente; nunca se baja el esquema.
