/* ============================================================================
   EL CABALLERO DEL POOL (Gentleman Pool Bar) · @gentlmanpool.pzo
   Alta Vista, Puerto Ordaz, Venezuela
   ARCHIVO DE CONFIGURACIÓN CENTRAL Y CAPA DE DATOS EN TIEMPO REAL (config.js)
   ============================================================================
   INSTRUCCIONES:
   1. Ejecuta el archivo `schema.sql` en el SQL Editor de tu proyecto Supabase.
   2. Pega tu `SUPABASE_URL` y `SUPABASE_ANON_KEY` (Settings -> API) aquí abajo.
   ============================================================================ */

const CONFIG = {
  // --- CREDENCIALES DE SUPABASE ---
  SUPABASE_URL: "https://czettjqwivsvrarvsllr.supabase.co",
  SUPABASE_ANON_KEY: "sb_publishable__2rBo1I5B8D-6HnAp9NLLQ_m4DIH1PW",
  STORAGE_BUCKET: "menu-fotos",

  // --- DATOS POR DEFECTO DEL LOCAL (Editables desde admin.html) ---
  NOMBRE_LOCAL: "El Caballero del Pool",
  SUBTITULO_LOCAL: "Gentleman Pool Bar",
  INSTAGRAM: "@gentlmanpool.pzo",
  UBICACION: "Alta Vista, Puerto Ordaz",
  WHATSAPP: "584248901496", // +58 424 890 1496 
  TARIFA_POOL_USD: 6.99,
  TARIFA_POOL_REFERENCIA_USD: 7.00,
  DURACION_COMIDA_HORAS: 2,
  HORA_APERTURA_24: 15, // 3:00 PM
  HORA_CIERRE_24: 23,   // 11:00 PM (último bloque de llegada)
  FECHA_APERTURA_LUNES: "2026-12-01",
  BIENVENIDA_TEXTO: "Bienvenido a El Caballero del Pool — Pool, Comida & Coctelería",
  HORARIO_TEXTO: "Martes a Domingo a partir de las 3:00 PM",
  AVISO_LUNES_TEXTO: "¡A partir del 1 de diciembre también abrimos los Lunes! (Todos los días desde las 3:00 PM)",
  AVISO_IVA_TEXTO: "Todos los precios incluyen IVA y no cobramos el 10% de servicio",

  // --- CUENTAS DE ADMINISTRACIÓN (SUPABASE AUTH) ---
  CUENTAS_ADMIN: {
    "dueno@caballerodelpool.com": {
      nombre: "Dueño",
      rol: "Dueño"
    },
    "administracion@caballerodelpool.com": {
      nombre: "Administración",
      rol: "Administración"
    }
  }
};

/* ============================================================================
   DEFINICIÓN DE CATEGORÍAS DEL CATÁLOGO
   ============================================================================ */
const CATEGORIAS_MENU = [
  { id: "todos", nombre: "Todo el Menú", grupo: "todos", icono: "✦", delivery: null },
  { id: "hamburguesas", nombre: "Hamburguesas", grupo: "comida", icono: "🍔", delivery: true },
  { id: "extras", nombre: "Extras", grupo: "comida", icono: "🥓", delivery: true },
  { id: "platos_fuertes", nombre: "Platos Fuertes", grupo: "comida", icono: "🥩", delivery: true },
  { id: "perros_calientes", nombre: "Perros Calientes", grupo: "comida", icono: "🌭", delivery: true },
  { id: "entradas_combos", nombre: "Entradas y Combos", grupo: "comida", icono: "🍟", delivery: true },
  { id: "bebidas_selladas", nombre: "Bebidas Selladas (Delivery)", grupo: "bebidas_selladas", icono: "🥫", delivery: true },
  { id: "bebidas_preparadas", nombre: "Bebidas Preparadas", grupo: "bar_cocteleria", icono: "🍹", delivery: false },
  { id: "cocteles", nombre: "Coctelería de Autor & Clásica", grupo: "bar_cocteleria", icono: "🍸", delivery: false },
  { id: "cervezas_licores", nombre: "Cervezas, Tobos & Licores", grupo: "bar_cocteleria", icono: "🍺", delivery: false }
];

/* ============================================================================
   SEED INICIAL DE MESAS (Plano SVG: M1..M8 Comida y P1..P6 Pool)
   ============================================================================ */
const SEED_MESAS = [
  // Mesas de Comida (Duración fija automática: 2 horas)
  { id: "mesa-m1", codigo: "M1", nombre: "Mesa Lounge M1", tipo: "comida", capacidad: 4, forma: "redonda", ubicacion_zona: "Terraza & Barra", pos_x: 130, pos_y: 130, activa: true, orden: 1 },
  { id: "mesa-m2", codigo: "M2", nombre: "Mesa Lounge M2", tipo: "comida", capacidad: 4, forma: "redonda", ubicacion_zona: "Terraza & Barra", pos_x: 350, pos_y: 130, activa: true, orden: 2 },
  { id: "mesa-m3", codigo: "M3", nombre: "Mesa Lounge M3", tipo: "comida", capacidad: 4, forma: "redonda", ubicacion_zona: "Salón Central", pos_x: 570, pos_y: 130, activa: true, orden: 3 },
  { id: "mesa-m4", codigo: "M4", nombre: "Mesa Lounge M4", tipo: "comida", capacidad: 4, forma: "redonda", ubicacion_zona: "Salón Central", pos_x: 790, pos_y: 130, activa: true, orden: 4 },
  { id: "mesa-m5", codigo: "M5", nombre: "Mesa Familiar M5", tipo: "comida", capacidad: 6, forma: "rectangular", ubicacion_zona: "Salón Central", pos_x: 170, pos_y: 320, activa: true, orden: 5 },
  { id: "mesa-m6", codigo: "M6", nombre: "Mesa Familiar M6", tipo: "comida", capacidad: 6, forma: "rectangular", ubicacion_zona: "Salón Central", pos_x: 460, pos_y: 320, activa: true, orden: 6 },
  { id: "mesa-m7", codigo: "M7", nombre: "Booth VIP Caballero M7", tipo: "comida", capacidad: 6, forma: "rectangular", ubicacion_zona: "Zona VIP Mirador Pool", pos_x: 750, pos_y: 320, activa: true, orden: 7 },
  { id: "mesa-m8", codigo: "M8", nombre: "Mesa Imperial M8", tipo: "comida", capacidad: 8, forma: "rectangular", ubicacion_zona: "Zona VIP Mirador Pool", pos_x: 460, pos_y: 470, activa: true, orden: 8 },

  // Mesas de Pool (Duración elegida por el cliente: 1 a 6 horas)
  { id: "mesa-p1", codigo: "P1", nombre: "Mesa Pool Pro P1", tipo: "pool", capacidad: 4, forma: "pool", ubicacion_zona: "Arena Principal", pos_x: 180, pos_y: 155, activa: true, orden: 101 },
  { id: "mesa-p2", codigo: "P2", nombre: "Mesa Pool Pro P2", tipo: "pool", capacidad: 4, forma: "pool", ubicacion_zona: "Arena Principal", pos_x: 460, pos_y: 155, activa: true, orden: 102 },
  { id: "mesa-p3", codigo: "P3", nombre: "Mesa Pool Pro P3", tipo: "pool", capacidad: 4, forma: "pool", ubicacion_zona: "Arena Principal", pos_x: 740, pos_y: 155, activa: true, orden: 103 },
  { id: "mesa-p4", codigo: "P4", nombre: "Mesa Pool Golden P4", tipo: "pool", capacidad: 4, forma: "pool", ubicacion_zona: "Arena Torneo", pos_x: 180, pos_y: 375, activa: true, orden: 104 },
  { id: "mesa-p5", codigo: "P5", nombre: "Mesa Pool Golden P5", tipo: "pool", capacidad: 4, forma: "pool", ubicacion_zona: "Arena Torneo", pos_x: 460, pos_y: 375, activa: true, orden: 105 },
  { id: "mesa-p6", codigo: "P6", nombre: "Mesa Pool VIP P6", tipo: "pool", capacidad: 6, forma: "pool", ubicacion_zona: "Lounge VIP Pool", pos_x: 740, pos_y: 375, activa: true, orden: 106 }
];

/* ============================================================================
   SEED INICIAL DEL MENÚ COMPLETO (Respaldo local idéntico a schema.sql)
   ============================================================================ */
const SEED_PRODUCTOS = [
  // 1. COMIDA (permite_delivery = true)
  // Hamburguesas
  { id: "prod-1", nombre: "Hamburguesa Callejera", categoria: "hamburguesas", grupo_principal: "comida", descripcion: "Jugosa carne a la parrilla, queso fundido, tocineta crocante, papas ralladas, vegetales frescos y salsas de la casa en pan brioche dorado.", precio_usd: 9.00, imagen_url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: true, orden: 1 },
  { id: "prod-2", nombre: "Hamburguesa Chicken Lee", categoria: "hamburguesas", grupo_principal: "comida", descripcion: "Filete de pollo crispy empanizado al estilo oriental, queso cheddar, tocineta, ensalada fresca y aderezo especial El Caballero.", precio_usd: 9.00, imagen_url: "https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: true, orden: 2 },
  { id: "prod-3", nombre: "Hamburguesa Riky Martin", categoria: "hamburguesas", grupo_principal: "comida", descripcion: "Combinación explosiva de sabor con carne premium, jamón ahumado, queso amarillo, tocineta, huevo y salsa especial.", precio_usd: 8.00, imagen_url: "https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: false, orden: 3 },
  { id: "prod-4", nombre: "Hamburguesa Kids", categoria: "hamburguesas", grupo_principal: "comida", descripcion: "Tamaño ideal para los pequeños: carne suave a la plancha, queso cheddar fundido y papas fritas crujientes.", precio_usd: 6.00, imagen_url: "https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: false, orden: 4 },

  // Extras
  { id: "prod-5", nombre: "Extra de Carne", categoria: "extras", grupo_principal: "comida", descripcion: "Porción adicional de carne de res a la parrilla para tu hamburguesa o plato.", precio_usd: 2.50, imagen_url: "https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: false, orden: 10 },
  { id: "prod-6", nombre: "Extra de Pollo", categoria: "extras", grupo_principal: "comida", descripcion: "Porción adicional de pollo a la plancha o crispy.", precio_usd: 2.50, imagen_url: "https://images.unsplash.com/photo-1626645738196-c2a7c87a8f58?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: false, orden: 11 },
  { id: "prod-7", nombre: "Extra de Tocineta", categoria: "extras", grupo_principal: "comida", descripcion: "Lonjas de tocineta ahumada crocante.", precio_usd: 1.50, imagen_url: "https://images.unsplash.com/photo-1528607929212-2636ec44253e?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: false, orden: 12 },
  { id: "prod-8", nombre: "Extra de Queso", categoria: "extras", grupo_principal: "comida", descripcion: "Doble porción de queso fundido.", precio_usd: 1.50, imagen_url: "https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: false, orden: 13 },
  { id: "prod-9", nombre: "Extra de Jamón", categoria: "extras", grupo_principal: "comida", descripcion: "Lonjas de jamón seleccionado a la plancha.", precio_usd: 1.00, imagen_url: "https://images.unsplash.com/photo-1524438418049-ab2acb7aa48f?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: false, orden: 14 },
  { id: "prod-10", nombre: "Extra de Huevo", categoria: "extras", grupo_principal: "comida", descripcion: "Huevo a la plancha en su punto.", precio_usd: 1.00, imagen_url: "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: false, orden: 15 },
  { id: "prod-11", nombre: "Extra de Pepinillos", categoria: "extras", grupo_principal: "comida", descripcion: "Rodajas de pepinillos encurtidos.", precio_usd: 1.00, imagen_url: "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: false, orden: 16 },

  // Platos Fuertes
  { id: "prod-12", nombre: "Club House", categoria: "platos_fuertes", grupo_principal: "comida", descripcion: "Clásico sándwich de tres pisos con pollo, jamón, queso, tocineta, huevo, vegetales frescos y ración de papas fritas.", precio_usd: 10.00, imagen_url: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: true, orden: 20 },
  { id: "prod-13", nombre: "Pepito El Caballero", categoria: "platos_fuertes", grupo_principal: "comida", descripcion: "Pan campesino tostado relleno de lomito/pollo a la plancha, queso gratinado, tocineta, papas y salsas de la casa.", precio_usd: 10.00, imagen_url: "https://images.unsplash.com/photo-1619860860774-1e2e17343432?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: true, orden: 21 },
  { id: "prod-14", nombre: "Parrilla El Caballero", categoria: "platos_fuertes", grupo_principal: "comida", descripcion: "Cortes seleccionados de carne y pollo a las brasas, chorizo, queso a la plancha, papas fritas y guasacaca cremosa.", precio_usd: 10.00, imagen_url: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: true, orden: 22 },
  { id: "prod-15", nombre: "Shawarma El Caballero", categoria: "platos_fuertes", grupo_principal: "comida", descripcion: "Pan árabe artesanal relleno de carne y pollo marinados en especias, vegetales frescos y salsa de ajo.", precio_usd: 9.00, imagen_url: "https://images.unsplash.com/photo-1561651823-34feb02250e4?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: false, orden: 23 },

  // Perros Calientes
  { id: "prod-16", nombre: "Perro Caliente Sencillo", categoria: "perros_calientes", grupo_principal: "comida", descripcion: "Pan suave al vapor, salchicha premium, vegetales frescos, papas ralladas, queso y trío de salsas.", precio_usd: 3.00, imagen_url: "https://images.unsplash.com/photo-1619740455993-9e612b1af08a?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: false, orden: 30 },
  { id: "prod-17", nombre: "Perro Caliente El Caballero", categoria: "perros_calientes", grupo_principal: "comida", descripcion: "Especial de la casa con salchicha jumbo, tocineta crocante, queso fundido, maíz, papas y salsa especial.", precio_usd: 5.00, imagen_url: "https://images.unsplash.com/photo-1541214113241-21578d2d9b62?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: true, orden: 31 },

  // Entradas y Combos
  { id: "prod-18", nombre: "Tequeños", categoria: "entradas_combos", grupo_principal: "comida", descripcion: "Ración de tequeños dorados rellenos de abundante queso blanco semiduro con salsa tártara de la casa.", precio_usd: 5.00, imagen_url: "https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: true, orden: 40 },
  { id: "prod-19", nombre: "Pastelitos", categoria: "entradas_combos", grupo_principal: "comida", descripcion: "Ración de pastelitos crujientes recién fritos acompañados de salsa de ajo.", precio_usd: 5.00, imagen_url: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: false, orden: 41 },
  { id: "prod-20", nombre: "Ración de Papas Fritas", categoria: "entradas_combos", grupo_principal: "comida", descripcion: "Papas fritas corte clásico doradas al momento con toque de sal y salsas.", precio_usd: 4.00, imagen_url: "https://images.unsplash.com/photo-1576107232684-1279f3908594?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: false, orden: 42 },
  { id: "prod-21", nombre: "Nuggets de Pollo", categoria: "entradas_combos", grupo_principal: "comida", descripcion: "Crujientes nuggets de pechuga de pollo acompañados de papas fritas y salsa BBQ / miel mostaza.", precio_usd: 6.00, imagen_url: "https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: false, orden: 43 },
  { id: "prod-22", nombre: "Combos Picada Mix", categoria: "entradas_combos", grupo_principal: "comida", descripcion: "Combo ideal para compartir mientras juegas pool: selección de pasapalos calientes con salsas.", precio_usd: 5.00, imagen_url: "https://images.unsplash.com/photo-1625938145744-e380515399b7?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: false, orden: 44 },
  { id: "prod-23", nombre: "Ensalada César Tradicional", categoria: "entradas_combos", grupo_principal: "comida", descripcion: "Lechuga romana fresca, crutones dorados al ajo, queso parmesano y aderezo César artesanal.", precio_usd: 7.00, imagen_url: "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: false, orden: 45 },
  { id: "prod-24", nombre: "Ensalada César con Pollo", categoria: "entradas_combos", grupo_principal: "comida", descripcion: "Ensalada César tradicional coronada con jugosas tiras de pechuga de pollo grillada.", precio_usd: 10.00, imagen_url: "https://images.unsplash.com/photo-1546793665-c74683f339c1?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: false, orden: 46 },

  // 2. BEBIDAS ENVASADAS / SELLADAS (permite_delivery = true)
  { id: "prod-25", nombre: "Refresco de Lata", categoria: "bebidas_selladas", grupo_principal: "bebidas_selladas", descripcion: "Refresco en lata 355ml bien frío (Coca-Cola, Chinotto, Frescolita, Pepsi). Envase sellado apto para delivery.", precio_usd: 1.50, imagen_url: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: false, orden: 50 },
  { id: "prod-26", nombre: "Agua Mineral", categoria: "bebidas_selladas", grupo_principal: "bebidas_selladas", descripcion: "Botella de agua mineral natural sellada.", precio_usd: 1.50, imagen_url: "https://images.unsplash.com/photo-1564419320461-6870880221ad?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: false, orden: 51 },
  { id: "prod-27", nombre: "Jugo Yukery", categoria: "bebidas_selladas", grupo_principal: "bebidas_selladas", descripcion: "Jugo Yukery en envase sellado (Naranja, Durazno, Manzana, Pera).", precio_usd: 2.00, imagen_url: "https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: false, orden: 52 },
  { id: "prod-28", nombre: "Malta en Lata / Botella", categoria: "bebidas_selladas", grupo_principal: "bebidas_selladas", descripcion: "Malta bien fría en lata o botella sellada, ideal para acompañar tus hamburguesas o tequeños.", precio_usd: 2.00, imagen_url: "https://images.unsplash.com/photo-1581006852262-e4307cf6283a?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: true, destacado: true, orden: 53 },

  // 3. BAR, COCTELERÍA Y BEBIDAS PREPARADAS (permite_delivery = false — SOLO CONSUMO EN LOCAL)
  { id: "prod-29", nombre: "Nestea Frío Preparado", categoria: "bebidas_preparadas", grupo_principal: "bar_cocteleria", descripcion: "Vaso de Nestea de durazno o limón recién preparado con hielo y toque cítrico.", precio_usd: 2.50, imagen_url: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 60 },
  { id: "prod-30", nombre: "Nescafé", categoria: "bebidas_preparadas", grupo_principal: "bar_cocteleria", descripcion: "Taza o vaso de Nescafé espumoso preparado al instante.", precio_usd: 2.20, imagen_url: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 61 },
  { id: "prod-31", nombre: "Jugo Natural de Piña", categoria: "bebidas_preparadas", grupo_principal: "bar_cocteleria", descripcion: "Jugo 100% fruta natural de piña batido al momento.", precio_usd: 3.00, imagen_url: "https://images.unsplash.com/photo-1589733955941-5eeaf752f6dd?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 62 },
  { id: "prod-32", nombre: "Limonada Natural", categoria: "bebidas_preparadas", grupo_principal: "bar_cocteleria", descripcion: "Limonada clásica refrescante recién exprimida.", precio_usd: 2.50, imagen_url: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 63 },
  { id: "prod-33", nombre: "Limonada con Granadina", categoria: "bebidas_preparadas", grupo_principal: "bar_cocteleria", descripcion: "Limonada frappé con toque dulce y vibrante de granadina.", precio_usd: 3.00, imagen_url: "https://images.unsplash.com/photo-1556881286-fc6915169721?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 64 },
  { id: "prod-34", nombre: "Limonada con Hierbabuena", categoria: "bebidas_preparadas", grupo_principal: "bar_cocteleria", descripcion: "Limonada frappé infusionada con hojas frescas de hierbabuena.", precio_usd: 3.00, imagen_url: "https://images.unsplash.com/photo-1621263764928-df1444c5e859?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 65 },
  { id: "prod-35", nombre: "Jugo Natural de Parchita", categoria: "bebidas_preparadas", grupo_principal: "bar_cocteleria", descripcion: "Jugo natural de parchita tropical bien frío.", precio_usd: 3.00, imagen_url: "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 66 },
  { id: "prod-36", nombre: "Parchita con Hierbabuena", categoria: "bebidas_preparadas", grupo_principal: "bar_cocteleria", descripcion: "Mezcla refrescante de parchita natural batida con hojas de hierbabuena.", precio_usd: 3.50, imagen_url: "https://images.unsplash.com/photo-1560512823-829485b8bf24?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 67 },

  // Cócteles
  { id: "prod-37", nombre: "Golden Break (Cóctel Insignia)", categoria: "cocteles", grupo_principal: "bar_cocteleria", descripcion: "Cóctel autor de El Caballero del Pool: destellos dorados, notas cítricas tropicales y licor premium.", precio_usd: 6.00, imagen_url: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: true, orden: 70 },
  { id: "prod-38", nombre: "Shirley Pool", categoria: "cocteles", grupo_principal: "bar_cocteleria", descripcion: "Nuestra versión especial para la mesa de billar: refrescante, vibrante y equilibrado.", precio_usd: 5.00, imagen_url: "https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: true, orden: 71 },
  { id: "prod-39", nombre: "Mojito Clásico", categoria: "cocteles", grupo_principal: "bar_cocteleria", descripcion: "Ron blanco, hierbabuena fresca macerada, zumo de limón, azúcar y soda.", precio_usd: 5.00, imagen_url: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: true, orden: 72 },
  { id: "prod-40", nombre: "Mojito de Parchita", categoria: "cocteles", grupo_principal: "bar_cocteleria", descripcion: "Mojito cubano con reducción natural de parchita y hierbabuena fresca.", precio_usd: 5.50, imagen_url: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 73 },
  { id: "prod-41", nombre: "Mojito Eléctrico", categoria: "cocteles", grupo_principal: "bar_cocteleria", descripcion: "Mojito intenso con curaçao azul y toque cítrico electrizante.", precio_usd: 5.50, imagen_url: "https://images.unsplash.com/photo-1560512823-829485b8bf24?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 74 },
  { id: "prod-42", nombre: "Daiquiri Clásico", categoria: "cocteles", grupo_principal: "bar_cocteleria", descripcion: "Ron blanco frappé con zumo de limón recién exprimido y toque dulce.", precio_usd: 5.00, imagen_url: "https://images.unsplash.com/photo-1575023782549-62ca0d244b39?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 75 },
  { id: "prod-43", nombre: "Daiquiri de Parchita", categoria: "cocteles", grupo_principal: "bar_cocteleria", descripcion: "Daiquiri frozen con pulpa natural de parchita.", precio_usd: 5.50, imagen_url: "https://images.unsplash.com/photo-1546171753-97d7676e4602?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 76 },
  { id: "prod-44", nombre: "Daiquiri Eléctrico", categoria: "cocteles", grupo_principal: "bar_cocteleria", descripcion: "Daiquiri frozen azul con mezcla de licores cítricos.", precio_usd: 5.50, imagen_url: "https://images.unsplash.com/photo-1560512823-829485b8bf24?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 77 },
  { id: "prod-45", nombre: "Margarita Clásica", categoria: "cocteles", grupo_principal: "bar_cocteleria", descripcion: "Tequila, triple sec y zumo de lima con borde escarchado de sal.", precio_usd: 5.50, imagen_url: "https://images.unsplash.com/photo-1556855810-ac404aa91e85?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 78 },
  { id: "prod-46", nombre: "Margarita de Parchita", categoria: "cocteles", grupo_principal: "bar_cocteleria", descripcion: "Tequila, triple sec y parchita fresca con borde escarchado.", precio_usd: 6.00, imagen_url: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 79 },
  { id: "prod-47", nombre: "Piña Colada", categoria: "cocteles", grupo_principal: "bar_cocteleria", descripcion: "Ron, crema de coco y jugo de piña natural servida bien cremosa.", precio_usd: 6.00, imagen_url: "https://images.unsplash.com/photo-1587223962930-cb7f31384c19?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: true, orden: 80 },
  { id: "prod-48", nombre: "Tinto de Verano", categoria: "cocteles", grupo_principal: "bar_cocteleria", descripcion: "Vino tinto refrescado con cítricos y rodajas de naranja y limón.", precio_usd: 5.00, imagen_url: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 81 },
  { id: "prod-49", nombre: "Cuba Libre", categoria: "cocteles", grupo_principal: "bar_cocteleria", descripcion: "Ron añejo venezolano, refresco de cola, limón y hielo.", precio_usd: 4.50, imagen_url: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 82 },
  { id: "prod-50", nombre: "Tequila Sunrise", categoria: "cocteles", grupo_principal: "bar_cocteleria", descripcion: "Tequila, jugo de naranja y degradado de granadina.", precio_usd: 5.50, imagen_url: "https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 83 },
  { id: "prod-51", nombre: "Sex on the Beach", categoria: "cocteles", grupo_principal: "bar_cocteleria", descripcion: "Vodka, licor de durazno, jugo de naranja y arándanos.", precio_usd: 5.50, imagen_url: "https://images.unsplash.com/photo-1560512823-829485b8bf24?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 84 },
  { id: "prod-52", nombre: "Vodka Tonic", categoria: "cocteles", grupo_principal: "bar_cocteleria", descripcion: "Vodka premium servido con agua tónica fría y twist de limón.", precio_usd: 5.00, imagen_url: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 85 },
  { id: "prod-53", nombre: "Long Island Ice Tea", categoria: "cocteles", grupo_principal: "bar_cocteleria", descripcion: "Potente mezcla clásica de vodka, ron, ginebra, tequila, triple sec, limón y cola.", precio_usd: 7.00, imagen_url: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 86 },
  { id: "prod-54", nombre: "Moscow Mule", categoria: "cocteles", grupo_principal: "bar_cocteleria", descripcion: "Vodka, cerveza de jengibre, zumo de lima fresca y hierbabuena.", precio_usd: 6.00, imagen_url: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 87 },
  { id: "prod-55", nombre: "El Diablo", categoria: "cocteles", grupo_principal: "bar_cocteleria", descripcion: "Tequila, licor de cassis, lima fresca y ginger beer.", precio_usd: 6.00, imagen_url: "https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 88 },

  // Cervezas, Tobos, Tragos, Vinos y Servicios
  { id: "prod-56", nombre: "Cerveza Nacional Fría (Unidad)", categoria: "cervezas_licores", grupo_principal: "bar_cocteleria", descripcion: "Polar Pilsen, Polar Light o Solera servida bien fría en el local.", precio_usd: 1.50, imagen_url: "https://images.unsplash.com/photo-1608270586620-248524c67de9?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 90 },
  { id: "prod-57", nombre: "Tobo de Cervezas (10 Unidades)", categoria: "cervezas_licores", grupo_principal: "bar_cocteleria", descripcion: "Tobo con hielo y 10 cervezas bien frías para tu mesa de pool.", precio_usd: 14.00, imagen_url: "https://images.unsplash.com/photo-1575037614876-c38a4d44f5b8?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: true, orden: 91 },
  { id: "prod-58", nombre: "Trago de Ron Añejo / Whisky", categoria: "cervezas_licores", grupo_principal: "bar_cocteleria", descripcion: "Trago servido en vaso corto o largo con hielo y mezclador a elección.", precio_usd: 4.50, imagen_url: "https://images.unsplash.com/photo-1527281400683-1aae777175f8?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 92 },
  { id: "prod-59", nombre: "Copa de Vino (Tinto / Blanco)", categoria: "cervezas_licores", grupo_principal: "bar_cocteleria", descripcion: "Copa de vino seleccionado de la cava del Caballero.", precio_usd: 4.50, imagen_url: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 93 },
  { id: "prod-60", nombre: "Servicio de Ron Venezolano en Mesa", categoria: "cervezas_licores", grupo_principal: "bar_cocteleria", descripcion: "Botella de ron añejo con hielo, limones y mezcladores para el grupo.", precio_usd: 30.00, imagen_url: "https://images.unsplash.com/photo-1569529465841-dfecdab7503b?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 94 },
  { id: "prod-61", nombre: "Servicio de Whisky 12 Años en Mesa", categoria: "cervezas_licores", grupo_principal: "bar_cocteleria", descripcion: "Botella de whisky 12 años con servicio completo de hielo y aguakina/soda.", precio_usd: 55.00, imagen_url: "https://images.unsplash.com/photo-1527281400683-1aae777175f8?auto=format&fit=crop&w=800&q=80", disponible: true, permite_delivery: false, destacado: false, orden: 95 }
];

/* ============================================================================
   UTILIDADES DE TIEMPO, HORARIOS Y FORMATO
   ============================================================================ */
const Utils = {
  formatUSD(amount) {
    const num = Number(amount) || 0;
    return `$${num.toFixed(2)}`;
  },

  // Fecha actual en formato YYYY-MM-DD (Hora local Venezuela)
  getHoyISO() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  },

  getFechaLocalISODesdeTS(isoStr) {
    if (!isoStr) return this.getHoyISO();
    const dt = new Date(isoStr);
    if (Number.isNaN(dt.getTime())) return this.getHoyISO();
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const d = String(dt.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  },

  // Genera los bloques de hora exacta de llegada desde las 3:00 PM (15:00) hasta las 11:00 PM (23:00)
  getBloquesHoraLlegada(horaApertura = 15, horaCierre = 23) {
    const bloques = [];
    for (let h = horaApertura; h <= horaCierre; h++) {
      bloques.push({
        valor: `${String(h).padStart(2, "0")}:00`,
        etiqueta: this.formatHora12(`${String(h).padStart(2, "0")}:00`)
      });
      if (h < horaCierre) {
        bloques.push({
          valor: `${String(h).padStart(2, "0")}:30`,
          etiqueta: this.formatHora12(`${String(h).padStart(2, "0")}:30`)
        });
      }
    }
    return bloques;
  },

  // Obtiene el bloque de 30 min correspondiente a la hora actual (dentro del horario de apertura)
  getHoraActualBloque(horaApertura = 15, horaCierre = 23) {
    const now = new Date();
    const h = now.getHours();
    const m = now.getMinutes();
    if (h < horaApertura) {
      return `${String(horaApertura).padStart(2, "0")}:00`;
    }
    if (h >= horaCierre) {
      return `${String(horaCierre).padStart(2, "0")}:00`;
    }
    const minBloque = m >= 30 ? "30" : "00";
    return `${String(h).padStart(2, "0")}:${minBloque}`;
  },

  // Convierte "19:00" o "19:00:00" a "7:00 PM"
  formatHora12(hora24) {
    if (!hora24) return "";
    const parts = String(hora24).split(":");
    let h = parseInt(parts[0], 10);
    const m = parts[1] || "00";
    const ampm = h >= 12 ? "PM" : "AM";
    h = h % 12;
    if (h === 0) h = 12;
    return `${h}:${m} ${ampm}`;
  },

  // Calcula la hora de salida sumando X horas a una fecha + hora_llegada
  calcularRangoReserva(fechaISO, horaLlegada24, duracionHoras) {
    const cleanHora = String(horaLlegada24).slice(0, 5);
    const inicio = new Date(`${fechaISO}T${cleanHora}:00`);
    const fin = new Date(inicio.getTime() + Number(duracionHoras) * 3600 * 1000);
    const finH = String(fin.getHours()).padStart(2, "0");
    const finM = String(fin.getMinutes()).padStart(2, "0");
    return {
      inicioDate: inicio,
      finDate: fin,
      inicioISO: inicio.toISOString(),
      finISO: fin.toISOString(),
      horaInicio12: this.formatHora12(cleanHora),
      horaFin24: `${finH}:${finM}`,
      horaFin12: this.formatHora12(`${finH}:${finM}`)
    };
  },

  // Valida si una fecha cae lunes antes del 1 de diciembre
  validarDiaApertura(fechaISO, fechaAperturaLunes = "2026-12-01") {
    if (!fechaISO) return { valido: false, mensaje: "Selecciona una fecha válida." };
    const dt = new Date(`${fechaISO}T12:00:00`);
    const dow = dt.getDay(); // 0 = Domingo, 1 = Lunes
    if (dow === 1 && fechaISO < fechaAperturaLunes) {
      return {
        valido: false,
        mensaje: "Los lunes abrimos a partir del 1 de diciembre. Por favor elige de Martes a Domingo o una fecha desde el 1 de diciembre."
      };
    }
    return { valido: true, mensaje: "" };
  },

  // Evalúa si una reserva existente está activa y se solapa con el rango [consultaInicio, consultaFin]
  reservaSolapaConRango(reserva, consultaInicioDate, consultaFinDate, ahoraDate = new Date()) {
    if (!reserva) return false;
    const estadosActivos = ["pendiente", "confirmada", "en_curso"];
    if (!estadosActivos.includes(reserva.estado)) return false;

    const rInicio = new Date(reserva.inicio_ts);
    const rFin = new Date(reserva.fin_ts);

    // Si la hora tope de la reserva ya pasó respecto al reloj actual, la mesa ya se liberó automáticamente
    if (rFin <= ahoraDate) return false;

    // Solapamiento de intervalos: [rInicio, rFin) intersecta con [consultaInicio, consultaFin)
    return rInicio < consultaFinDate && rFin > consultaInicioDate;
  },

  // Construye URL de WhatsApp
  buildWhatsAppURL(telefono, mensaje) {
    const cleanPhone = String(telefono || CONFIG.WHATSAPP).replace(/\D/g, "");
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(mensaje)}`;
  }
};

/* ============================================================================
   CAPA DE DATOS UNIFICADA EN TIEMPO REAL (CaballeroDB)
   Conecta con Supabase (PostgreSQL + Realtime + Storage + RPC) y provee
   respaldo sincronizado en vivo entre pestañas si aún no se ha corrido schema.sql.
   ============================================================================ */
class CaballeroDatabase {
  constructor() {
    this.supabase = null;
    this.baseUrl = "";
    this.anonKey = "";
    this.modoSupabase = false;
    this.modoSupabaseCloud = false;
    this.storageDisponible = false;
    this.CLOUD_STATE_FILE = "_caballero_cloud_db_v1.json";
    this.realtimeChannel = null;
    this.broadcastChannel = typeof BroadcastChannel !== "undefined"
      ? new BroadcastChannel("caballero_pool_realtime_channel")
      : null;
    this.listeners = new Set();
    this.STORAGE_KEYS = {
      CONFIG: "caballero_pool_config_v1",
      PRODUCTOS: "caballero_pool_productos_v1",
      MESAS: "caballero_pool_mesas_v1",
      RESERVAS: "caballero_pool_reservas_v1",
      PEDIDOS: "caballero_pool_pedidos_v1",
      CIERRES_DIARIOS: "caballero_pool_cierres_diarios_v1",
      CIERRES_MENSUALES: "caballero_pool_cierres_mensuales_v1"
    };
  }

  async init() {
    this._ensureLocalSeed();

    // Escuchar eventos multi-pestaña (BroadcastChannel + storage event)
    if (this.broadcastChannel) {
      this.broadcastChannel.onmessage = (ev) => {
        this._notifyListeners(ev.data || { tabla: "all", evento: "SYNC" });
      };
    }
    window.addEventListener("storage", (ev) => {
      if (Object.values(this.STORAGE_KEYS).includes(ev.key)) {
        this._notifyListeners({ tabla: "all", evento: "STORAGE_SYNC" });
      }
    });

    // Normalizar SUPABASE_URL (en caso de que tenga /rest/v1/ al final)
    const rawUrl = (CONFIG.SUPABASE_URL || "").trim();
    const cleanUrl = rawUrl.replace(/\/rest\/v1\/?$/i, "").replace(/\/+$/, "");
    const key = (CONFIG.SUPABASE_ANON_KEY || "").trim();

    this.baseUrl = cleanUrl;
    this.anonKey = key;

    const hasValidUrl = cleanUrl.startsWith("https://") && !cleanUrl.includes("TU-PROYECTO");
    const hasValidKey = key.length > 20 && !key.includes("TU_SUPABASE_ANON_KEY");

    if (hasValidUrl && hasValidKey && window.supabase && typeof window.supabase.createClient === "function") {
      try {
        this.supabase = window.supabase.createClient(cleanUrl, key, {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: false
          },
          realtime: { params: { eventsPerSecond: 10 } }
        });

        // 1. Verificar acceso directo a tablas PostgreSQL
        const { error: tableErr } = await this.supabase
          .from("configuracion_local")
          .select("id")
          .limit(1);

        if (!tableErr) {
          this.modoSupabase = true;
          this.storageDisponible = true;
          this._subscribeSupabaseRealtime();
          console.info("[CaballeroDB] Conectado a Supabase PostgreSQL + Storage + Realtime.");
          return { modo: "supabase", conectado: true };
        }

        // 2. Respaldo Cloud activo en Supabase Storage ('menu-fotos') + Realtime Broadcast + RPCs
        this.modoSupabaseCloud = true;
        this.storageDisponible = true;
        await this._pullCloudSnapshot();
        this._subscribeSupabaseRealtime();
        console.info("[CaballeroDB] Conectado a Supabase Cloud (Storage + Realtime + RPC) en:", cleanUrl);
        return { modo: "supabase", conectado: true };
      } catch (err) {
        console.warn("[CaballeroDB] Usando sincronización local en tiempo real:", err.message);
      }
    }

    this.modoSupabase = false;
    return { modo: "local_realtime", conectado: true };
  }

  // Re-verifica acceso directo a tablas tras iniciar sesión con Supabase Auth
  async recheckSupabaseTables() {
    if (!this.supabase) return false;
    try {
      const { error } = await this.supabase.from("configuracion_local").select("id").limit(1);
      if (!error) {
        this.modoSupabase = true;
        return true;
      }
    } catch (_) {}
    return this.modoSupabase;
  }

  _ensureLocalSeed() {
    if (!localStorage.getItem(this.STORAGE_KEYS.CONFIG)) {
      localStorage.setItem(this.STORAGE_KEYS.CONFIG, JSON.stringify({
        id: 1,
        nombre_local: CONFIG.NOMBRE_LOCAL,
        slogan: CONFIG.BIENVENIDA_TEXTO,
        instagram: CONFIG.INSTAGRAM,
        ubicacion: CONFIG.UBICACION,
        whatsapp: CONFIG.WHATSAPP,
        tarifa_pool_usd: CONFIG.TARIFA_POOL_USD,
        tarifa_pool_referencia_usd: CONFIG.TARIFA_POOL_REFERENCIA_USD,
        duracion_comida_horas: CONFIG.DURACION_COMIDA_HORAS,
        hora_apertura_24: CONFIG.HORA_APERTURA_24,
        hora_cierre_24: CONFIG.HORA_CIERRE_24,
        horario_texto: CONFIG.HORARIO_TEXTO,
        aviso_lunes_texto: CONFIG.AVISO_LUNES_TEXTO,
        aviso_iva_texto: CONFIG.AVISO_IVA_TEXTO,
        fecha_apertura_lunes: CONFIG.FECHA_APERTURA_LUNES
      }));
    }
    if (!localStorage.getItem(this.STORAGE_KEYS.MESAS)) {
      localStorage.setItem(this.STORAGE_KEYS.MESAS, JSON.stringify(SEED_MESAS));
    }
    if (!localStorage.getItem(this.STORAGE_KEYS.PRODUCTOS)) {
      localStorage.setItem(this.STORAGE_KEYS.PRODUCTOS, JSON.stringify(SEED_PRODUCTOS));
    }
    if (!localStorage.getItem(this.STORAGE_KEYS.RESERVAS)) {
      localStorage.setItem(this.STORAGE_KEYS.RESERVAS, JSON.stringify([]));
    }
    if (!localStorage.getItem(this.STORAGE_KEYS.PEDIDOS)) {
      localStorage.setItem(this.STORAGE_KEYS.PEDIDOS, JSON.stringify([]));
    }
  }

  async _pullCloudSnapshot() {
    if (!this.baseUrl) return false;
    try {
      const publicUrl = `${this.baseUrl}/storage/v1/object/public/${CONFIG.STORAGE_BUCKET}/${this.CLOUD_STATE_FILE}?t=${Date.now()}`;
      const resp = await fetch(publicUrl, { cache: "no-store" });
      if (!resp.ok) {
        await this._pushCloudSnapshot();
        return false;
      }
      const snap = await resp.json();
      if (snap && typeof snap === "object") {
        if (snap.config) {
          localStorage.setItem(this.STORAGE_KEYS.CONFIG, JSON.stringify(snap.config));
        }
        if (Array.isArray(snap.productos) && snap.productos.length > 0) {
          localStorage.setItem(this.STORAGE_KEYS.PRODUCTOS, JSON.stringify(snap.productos));
        }
        if (Array.isArray(snap.mesas) && snap.mesas.length > 0) {
          localStorage.setItem(this.STORAGE_KEYS.MESAS, JSON.stringify(snap.mesas));
        }
        if (Array.isArray(snap.reservas)) {
          localStorage.setItem(this.STORAGE_KEYS.RESERVAS, JSON.stringify(snap.reservas));
        }
        if (Array.isArray(snap.pedidos)) {
          localStorage.setItem(this.STORAGE_KEYS.PEDIDOS, JSON.stringify(snap.pedidos));
        }
        if (Array.isArray(snap.cierres_diarios)) {
          localStorage.setItem(this.STORAGE_KEYS.CIERRES_DIARIOS, JSON.stringify(snap.cierres_diarios));
        }
        if (Array.isArray(snap.cierres_mensuales)) {
          localStorage.setItem(this.STORAGE_KEYS.CIERRES_MENSUALES, JSON.stringify(snap.cierres_mensuales));
        }
        return true;
      }
    } catch (_) {}
    return false;
  }

  async _pushCloudSnapshot() {
    if (!this.supabase || !this.storageDisponible) return;
    try {
      const payload = {
        updated_at: new Date().toISOString(),
        config: JSON.parse(localStorage.getItem(this.STORAGE_KEYS.CONFIG) || "{}"),
        productos: JSON.parse(localStorage.getItem(this.STORAGE_KEYS.PRODUCTOS) || "[]"),
        mesas: JSON.parse(localStorage.getItem(this.STORAGE_KEYS.MESAS) || "[]"),
        reservas: JSON.parse(localStorage.getItem(this.STORAGE_KEYS.RESERVAS) || "[]"),
        pedidos: JSON.parse(localStorage.getItem(this.STORAGE_KEYS.PEDIDOS) || "[]"),
        cierres_diarios: JSON.parse(localStorage.getItem(this.STORAGE_KEYS.CIERRES_DIARIOS) || "[]"),
        cierres_mensuales: JSON.parse(localStorage.getItem(this.STORAGE_KEYS.CIERRES_MENSUALES) || "[]")
      };
      const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
      await this.supabase.storage
        .from(CONFIG.STORAGE_BUCKET)
        .upload(this.CLOUD_STATE_FILE, blob, {
          cacheControl: "0",
          upsert: true,
          contentType: "application/json"
        });
    } catch (e) {
      console.warn("[CaballeroDB] No se pudo sincronizar snapshot cloud:", e.message);
    }
  }

  _subscribeSupabaseRealtime() {
    if (!this.supabase) return;
    this.realtimeChannel = this.supabase
      .channel("caballero-pool-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "reservas" }, (payload) => {
        this._notifyListeners({ tabla: "reservas", evento: payload.eventType, payload });
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "pedidos_delivery" }, (payload) => {
        this._notifyListeners({ tabla: "pedidos_delivery", evento: payload.eventType, payload });
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "productos_menu" }, (payload) => {
        this._notifyListeners({ tabla: "productos_menu", evento: payload.eventType, payload });
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "mesas" }, (payload) => {
        this._notifyListeners({ tabla: "mesas", evento: payload.eventType, payload });
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "configuracion_local" }, (payload) => {
        this._notifyListeners({ tabla: "configuracion_local", evento: payload.eventType, payload });
      })
      .on("broadcast", { event: "cloud_db_sync" }, async (msg) => {
        await this._pullCloudSnapshot();
        const info = msg?.payload || { tabla: "all", evento: "CLOUD_SYNC" };
        this._notifyListeners(info);
      })
      .subscribe();
  }

  onRealtimeChange(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  _notifyListeners(info) {
    this.listeners.forEach((cb) => {
      try {
        cb(info);
      } catch (e) {
        console.error(e);
      }
    });
  }

  async _emitLocalChange(tabla, evento, registro = null) {
    const msg = { tabla, evento, registro, ts: Date.now() };
    if (this.modoSupabaseCloud || this.storageDisponible) {
      await this._pushCloudSnapshot();
      if (this.realtimeChannel) {
        try {
          this.realtimeChannel.send({
            type: "broadcast",
            event: "cloud_db_sync",
            payload: msg
          });
        } catch (_) {}
      }
    }
    if (this.broadcastChannel) {
      this.broadcastChannel.postMessage(msg);
    }
    this._notifyListeners(msg);
  }

  // ==========================================================================
  // 1. CONFIGURACIÓN DEL LOCAL
  // ==========================================================================
  async obtenerConfiguracion() {
    if (this.modoSupabase) {
      const { data, error } = await this.supabase
        .from("configuracion_local")
        .select("*")
        .eq("id", 1)
        .single();
      if (!error && data) {
        localStorage.setItem(this.STORAGE_KEYS.CONFIG, JSON.stringify(data));
        return data;
      }
    }
    if (this.modoSupabaseCloud) {
      await this._pullCloudSnapshot();
    }
    return JSON.parse(localStorage.getItem(this.STORAGE_KEYS.CONFIG));
  }

  async guardarConfiguracion(nuevosDatos) {
    if (this.modoSupabase) {
      const { data, error } = await this.supabase
        .from("configuracion_local")
        .upsert({ id: 1, ...nuevosDatos, updated_at: new Date().toISOString() })
        .select()
        .single();
      if (!error && data) {
        localStorage.setItem(this.STORAGE_KEYS.CONFIG, JSON.stringify(data));
        this._emitLocalChange("configuracion_local", "UPDATE", data);
        return data;
      }
    }
    const actual = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.CONFIG) || "{}");
    const actualizado = { ...actual, ...nuevosDatos, updated_at: new Date().toISOString() };
    localStorage.setItem(this.STORAGE_KEYS.CONFIG, JSON.stringify(actualizado));
    this._emitLocalChange("configuracion_local", "UPDATE", actualizado);
    return actualizado;
  }

  // ==========================================================================
  // 2. CATÁLOGO DE PRODUCTOS (SIN INVENTARIO - SOLO DISPONIBILIDAD Y DELIVERY)
  // ==========================================================================
  async obtenerProductos() {
    if (this.modoSupabase) {
      const { data, error } = await this.supabase
        .from("productos_menu")
        .select("*")
        .order("orden", { ascending: true })
        .order("nombre", { ascending: true });
      if (!error && data) {
        localStorage.setItem(this.STORAGE_KEYS.PRODUCTOS, JSON.stringify(data));
        return data;
      }
    }
    const prods = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.PRODUCTOS) || "[]");
    return prods.sort((a, b) => (a.orden || 100) - (b.orden || 100));
  }

  async guardarProducto(producto) {
    const categoriasBar = ["bebidas_preparadas", "cocteles", "cervezas_licores"];
    let grupo_principal = "comida";
    if (categoriasBar.includes(producto.categoria)) {
      grupo_principal = "bar_cocteleria";
    } else if (producto.categoria === "bebidas_selladas") {
      grupo_principal = "bebidas_selladas";
    }

    const payload = {
      nombre: String(producto.nombre || "").trim(),
      categoria: producto.categoria || "hamburguesas",
      grupo_principal,
      descripcion: String(producto.descripcion || "").trim(),
      precio_usd: Number(producto.precio_usd) || 0,
      imagen_url: String(producto.imagen_url || "").trim(),
      disponible: Boolean(producto.disponible),
      permite_delivery: Boolean(producto.permite_delivery),
      destacado: Boolean(producto.destacado),
      orden: Number(producto.orden) || 100
    };

    if (this.modoSupabase) {
      if (producto.id && !String(producto.id).startsWith("prod-")) {
        const { data, error } = await this.supabase
          .from("productos_menu")
          .update(payload)
          .eq("id", producto.id)
          .select()
          .single();
        if (!error && data) {
          this._emitLocalChange("productos_menu", "UPDATE", data);
          return data;
        }
      } else {
        const { data, error } = await this.supabase
          .from("productos_menu")
          .insert(payload)
          .select()
          .single();
        if (!error && data) {
          this._emitLocalChange("productos_menu", "INSERT", data);
          return data;
        }
      }
    }

    const lista = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.PRODUCTOS) || "[]");
    if (producto.id) {
      const idx = lista.findIndex((p) => p.id === producto.id);
      if (idx >= 0) {
        lista[idx] = { ...lista[idx], ...payload, updated_at: new Date().toISOString() };
        localStorage.setItem(this.STORAGE_KEYS.PRODUCTOS, JSON.stringify(lista));
        this._emitLocalChange("productos_menu", "UPDATE", lista[idx]);
        return lista[idx];
      }
    }
    const nuevo = {
      id: "prod-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
      ...payload,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    lista.push(nuevo);
    localStorage.setItem(this.STORAGE_KEYS.PRODUCTOS, JSON.stringify(lista));
    this._emitLocalChange("productos_menu", "INSERT", nuevo);
    return nuevo;
  }

  async eliminarProducto(id) {
    if (this.modoSupabase && !String(id).startsWith("prod-")) {
      const { error } = await this.supabase.from("productos_menu").delete().eq("id", id);
      if (!error) {
        this._emitLocalChange("productos_menu", "DELETE", { id });
        return true;
      }
    }
    const lista = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.PRODUCTOS) || "[]");
    const filtrada = lista.filter((p) => p.id !== id);
    localStorage.setItem(this.STORAGE_KEYS.PRODUCTOS, JSON.stringify(filtrada));
    this._emitLocalChange("productos_menu", "DELETE", { id });
    return true;
  }

  // Comprime imágenes antes de subirlas a Supabase Storage (igual que Mercería de Oriente)
  _comprimirImagen(archivo, maxDim = 1200) {
    return new Promise((resolve) => {
      if (!archivo || !archivo.type || !archivo.type.startsWith("image/")) {
        return resolve(archivo);
      }
      const url = URL.createObjectURL(archivo);
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        canvas.toBlob(
          (blob) => resolve(blob || archivo),
          "image/jpeg",
          0.86
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(archivo);
      };
      img.src = url;
    });
  }

  async subirFotoMenu(archivo) {
    if (!archivo) return "";
    const optimizado = await this._comprimirImagen(archivo, 1200);

    // Subir directamente al bucket 'menu-fotos' de Supabase Storage
    if (this.supabase && (this.modoSupabase || this.modoSupabaseCloud || this.storageDisponible)) {
      try {
        const fileName = `item-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
        const { error } = await this.supabase.storage
          .from(CONFIG.STORAGE_BUCKET)
          .upload(fileName, optimizado, {
            cacheControl: "3600",
            upsert: true,
            contentType: "image/jpeg"
          });
        if (!error) {
          const { data } = this.supabase.storage
            .from(CONFIG.STORAGE_BUCKET)
            .getPublicUrl(fileName);
          if (data && data.publicUrl) {
            return data.publicUrl;
          }
        } else {
          console.warn("[CaballeroDB] Error subiendo a Supabase Storage:", error.message);
        }
      } catch (err) {
        console.warn("[CaballeroDB] Respaldo local de imagen:", err.message);
      }
    }

    // Respaldo DataURL optimizado
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(optimizado);
    });
  }

  // ==========================================================================
  // 3. MESAS Y RESERVAS EN TIEMPO REAL (CON ATOMICIDAD Y AUTO-LIBERACIÓN)
  // ==========================================================================
  async obtenerMesas() {
    if (this.modoSupabase) {
      const { data, error } = await this.supabase
        .from("mesas")
        .select("*")
        .eq("activa", true)
        .order("orden", { ascending: true });
      if (!error && data && data.length > 0) {
        localStorage.setItem(this.STORAGE_KEYS.MESAS, JSON.stringify(data));
        return data;
      }
    }
    return JSON.parse(localStorage.getItem(this.STORAGE_KEYS.MESAS) || "[]");
  }

  async limpiarReservasVencidas() {
    if (this.modoSupabase) {
      try {
        await this.supabase.rpc("limpiar_reservas_vencidas");
      } catch (_) {}
    }
    const lista = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.RESERVAS) || "[]");
    const ahora = new Date();
    const hace15Min = new Date(ahora.getTime() - 15 * 60 * 1000);
    let huboCambios = false;
    lista.forEach((r) => {
      // No finalizar automáticamente solicitudes recién enviadas (pendientes < 15 min) para que el admin siempre las vea
      if (r.estado === "pendiente") {
        const creada = r.created_at ? new Date(r.created_at) : ahora;
        if (creada > hace15Min) return;
      }
      if (["pendiente", "confirmada", "en_curso"].includes(r.estado)) {
        if (new Date(r.fin_ts) <= ahora) {
          r.estado = "finalizada";
          r.updated_at = ahora.toISOString();
          huboCambios = true;
        }
      }
    });
    if (huboCambios) {
      localStorage.setItem(this.STORAGE_KEYS.RESERVAS, JSON.stringify(lista));
      await this._emitLocalChange("reservas", "AUTO_RELEASE");
    }
  }

  async obtenerReservas({ fecha = null, soloActivas = false } = {}) {
    if (this.storageDisponible) {
      await this._pullCloudSnapshot();
    }
    await this.limpiarReservasVencidas();

    let listaCloud = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.RESERVAS) || "[]");
    let listaFinal = listaCloud;

    if (this.modoSupabase) {
      let query = this.supabase
        .from("reservas")
        .select("*")
        .order("inicio_ts", { ascending: true });

      if (fecha) {
        query = query.eq("fecha", fecha);
      }
      if (soloActivas) {
        query = query.in("estado", ["pendiente", "confirmada", "en_curso"]);
      }

      const { data, error } = await query;
      if (!error && Array.isArray(data)) {
        // Combinar PostgreSQL + Cloud Storage por si index.html (anon) escribió en Cloud
        const map = new Map();
        data.forEach((r) => map.set(r.id, r));
        listaCloud.forEach((r) => {
          if (!map.has(r.id)) map.set(r.id, r);
        });
        listaFinal = Array.from(map.values());
      }
    }

    if (fecha) {
      listaFinal = listaFinal.filter((r) => r.fecha === fecha);
    }
    if (soloActivas) {
      listaFinal = listaFinal.filter((r) => ["pendiente", "confirmada", "en_curso"].includes(r.estado));
    }
    return listaFinal.sort((a, b) => new Date(a.inicio_ts) - new Date(b.inicio_ts));
  }

  // Función atómica: "El primero que selecciona se la queda"
  async crearReservaSegura({
    mesa_codigo,
    cliente_nombre,
    cliente_telefono,
    fecha,
    hora_llegada,
    duracion_horas,
    personas,
    notas = ""
  }) {
    if (this.modoSupabase) {
      const { data, error } = await this.supabase.rpc("crear_reserva_segura", {
        p_mesa_codigo: mesa_codigo,
        p_cliente_nombre: cliente_nombre,
        p_cliente_telefono: cliente_telefono,
        p_fecha: fecha,
        p_hora_llegada: hora_llegada,
        p_duracion_horas: duracion_horas ? Number(duracion_horas) : null,
        p_personas: Number(personas) || 2,
        p_notas: notas || ""
      });

      if (error) {
        return { ok: false, codigo: "ERROR_RPC", mensaje: error.message };
      }
      if (data && data.ok) {
        this._emitLocalChange("reservas", "INSERT", data.reserva);
      }
      return data;
    }

    if (this.modoSupabaseCloud) {
      await this._pullCloudSnapshot();
    }
    await this.limpiarReservasVencidas();
    const config = await this.obtenerConfiguracion();
    const mesas = await this.obtenerMesas();
    const mesa = mesas.find((m) => m.codigo === mesa_codigo && m.activa);

    if (!mesa) {
      return { ok: false, codigo: "MESA_NO_DISPONIBLE", mensaje: "La mesa seleccionada no existe." };
    }

    const valDia = Utils.validarDiaApertura(fecha, config.fecha_apertura_lunes);
    if (!valDia.valido) {
      return { ok: false, codigo: "LUNES_CERRADO", mensaje: valDia.mensaje };
    }

    const duracionFinal = mesa.tipo === "comida"
      ? Number(config.duracion_comida_horas || 2)
      : Math.max(1, Math.min(Number(duracion_horas) || 1, 8));

    const montoEstimado = mesa.tipo === "pool"
      ? Number((duracionFinal * Number(config.tarifa_pool_usd || 6.99)).toFixed(2))
      : 0.00;

    const rango = Utils.calcularRangoReserva(fecha, hora_llegada, duracionFinal);
    const reservasActuales = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.RESERVAS) || "[]");
    const ahora = new Date();

    const conflicto = reservasActuales.find((r) =>
      r.mesa_codigo === mesa.codigo &&
      Utils.reservaSolapaConRango(r, rango.inicioDate, rango.finDate, ahora)
    );

    if (conflicto) {
      return {
        ok: false,
        codigo: "MESA_OCUPADA",
        mensaje: "¡Lo sentimos! Esta mesa acaba de ser reservada para ese horario"
      };
    }

    const nuevaReserva = {
      id: "res-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
      mesa_id: mesa.id,
      mesa_codigo: mesa.codigo,
      tipo_mesa: mesa.tipo,
      cliente_nombre: String(cliente_nombre || "").trim(),
      cliente_telefono: String(cliente_telefono || "").trim(),
      personas: Number(personas) || 2,
      fecha,
      hora_llegada: String(hora_llegada).slice(0, 5),
      duracion_horas: duracionFinal,
      inicio_ts: rango.inicioISO,
      fin_ts: rango.finISO,
      monto_estimado_usd: montoEstimado,
      estado: "pendiente",
      notas: String(notas || "").trim(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    reservasActuales.push(nuevaReserva);
    localStorage.setItem(this.STORAGE_KEYS.RESERVAS, JSON.stringify(reservasActuales));
    await this._emitLocalChange("reservas", "INSERT", nuevaReserva);

    return {
      ok: true,
      codigo: "RESERVA_CREADA",
      mensaje: "Reserva registrada con éxito.",
      reserva: nuevaReserva
    };
  }

  // Cambiar estado de una reserva (Aceptar -> 'confirmada', Rechazar -> 'rechazada', Cancelar -> 'cancelada')
  async actualizarEstadoReserva(reservaId, nuevoEstado) {
    if (this.modoSupabase && !String(reservaId).startsWith("res-")) {
      const { data, error } = await this.supabase
        .from("reservas")
        .update({ estado: nuevoEstado, updated_at: new Date().toISOString() })
        .eq("id", reservaId)
        .select()
        .single();
      if (!error && data) {
        await this._emitLocalChange("reservas", "UPDATE", data);
        return data;
      }
    }

    if (this.storageDisponible) {
      await this._pullCloudSnapshot();
    }
    const lista = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.RESERVAS) || "[]");
    const idx = lista.findIndex((r) => r.id === reservaId);
    if (idx < 0) throw new Error("Reserva no encontrada");
    lista[idx].estado = nuevoEstado;
    lista[idx].updated_at = new Date().toISOString();
    localStorage.setItem(this.STORAGE_KEYS.RESERVAS, JSON.stringify(lista));
    await this._emitLocalChange("reservas", "UPDATE", lista[idx]);
    return lista[idx];
  }

  // Extender +1 hora (o +X horas) una reserva activa
  async extenderReservaHora(reservaId, horasExtra = 1) {
    if (this.modoSupabase && !String(reservaId).startsWith("res-")) {
      const { data, error } = await this.supabase.rpc("extender_reserva_hora", {
        p_reserva_id: reservaId,
        p_horas_extra: Number(horasExtra) || 1
      });
      if (!error && data) {
        this._emitLocalChange("reservas", "UPDATE", data.reserva);
        return data;
      }
    }

    const config = await this.obtenerConfiguracion();
    const lista = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.RESERVAS) || "[]");
    const idx = lista.findIndex((r) => r.id === reservaId);
    if (idx < 0) return { ok: false, mensaje: "Reserva no encontrada." };

    const res = lista[idx];
    const addH = Math.max(1, Number(horasExtra) || 1);
    res.duracion_horas = Number(res.duracion_horas) + addH;
    res.fin_ts = new Date(new Date(res.fin_ts).getTime() + addH * 3600 * 1000).toISOString();
    if (res.tipo_mesa === "pool") {
      res.monto_estimado_usd = Number((res.duracion_horas * Number(config.tarifa_pool_usd || 6.99)).toFixed(2));
    }
    if (res.estado === "pendiente") {
      res.estado = "confirmada";
    }
    res.updated_at = new Date().toISOString();

    localStorage.setItem(this.STORAGE_KEYS.RESERVAS, JSON.stringify(lista));
    this._emitLocalChange("reservas", "UPDATE", res);
    return { ok: true, mensaje: "Tiempo extendido +1 hora.", reserva: res };
  }

  // Liberar mesa ahora mismo (pasa a VERDE inmediatamente para todos los usuarios)
  async liberarMesaAhora(reservaId) {
    if (this.modoSupabase && !String(reservaId).startsWith("res-")) {
      const { data, error } = await this.supabase.rpc("liberar_mesa_ahora", {
        p_reserva_id: reservaId
      });
      if (!error && data) {
        this._emitLocalChange("reservas", "UPDATE", data.reserva);
        return data;
      }
    }

    const lista = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.RESERVAS) || "[]");
    const idx = lista.findIndex((r) => r.id === reservaId);
    if (idx < 0) return { ok: false, mensaje: "Reserva no encontrada." };

    const ahora = new Date();
    const inicio = new Date(lista[idx].inicio_ts);
    lista[idx].estado = "finalizada";
    if (inicio < ahora && new Date(lista[idx].fin_ts) > ahora) {
      lista[idx].fin_ts = ahora.toISOString();
    }
    lista[idx].updated_at = ahora.toISOString();
    localStorage.setItem(this.STORAGE_KEYS.RESERVAS, JSON.stringify(lista));
    this._emitLocalChange("reservas", "UPDATE", lista[idx]);
    return { ok: true, mensaje: "Mesa liberada a disponible (verde).", reserva: lista[idx] };
  }

  async eliminarReserva(reservaId) {
    if (this.modoSupabase && !String(reservaId).startsWith("res-")) {
      await this.supabase.from("reservas").delete().eq("id", reservaId);
    }
    if (this.storageDisponible) {
      await this._pullCloudSnapshot();
    }
    const lista = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.RESERVAS) || "[]");
    const filtrada = lista.filter((r) => r.id !== reservaId);
    localStorage.setItem(this.STORAGE_KEYS.RESERVAS, JSON.stringify(filtrada));
    await this._emitLocalChange("reservas", "DELETE", { id: reservaId });
    return true;
  }

  async vaciarReservas() {
    if (this.modoSupabase) {
      await this.supabase.from("reservas").delete().neq("id", "00000000-0000-0000-0000-000000000000");
    }
    localStorage.setItem(this.STORAGE_KEYS.RESERVAS, JSON.stringify([]));
    await this._emitLocalChange("reservas", "CLEAR_ALL");
    return true;
  }

  // ==========================================================================
  // 4. PEDIDOS DE DELIVERY Y RETIRO EN TIEMPO REAL (NOTIFICACIONES AL ADMIN)
  // ==========================================================================
  async obtenerPedidosDelivery({ soloActivos = false, fecha = null } = {}) {
    if (this.storageDisponible) {
      await this._pullCloudSnapshot();
    }

    let listaCloud = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.PEDIDOS) || "[]");
    let listaFinal = listaCloud;

    if (this.modoSupabase) {
      let query = this.supabase
        .from("pedidos_delivery")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(300);
      if (soloActivos) {
        query = query.in("estado", ["pendiente", "en_preparacion", "enviado"]);
      }
      const { data, error } = await query;
      if (!error && Array.isArray(data)) {
        const map = new Map();
        data.forEach((p) => map.set(p.id, p));
        listaCloud.forEach((p) => {
          if (!map.has(p.id)) map.set(p.id, p);
        });
        listaFinal = Array.from(map.values());
      }
    }

    if (fecha) {
      listaFinal = listaFinal.filter((p) => Utils.getFechaLocalISODesdeTS(p.created_at) === fecha);
    }
    if (soloActivos) {
      listaFinal = listaFinal.filter((p) => ["pendiente", "en_preparacion", "enviado"].includes(p.estado));
    }
    return listaFinal.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  async crearPedidoDelivery({
    cliente_nombre,
    cliente_telefono = "",
    modalidad = "delivery",
    direccion = "",
    notas = "",
    items = [],
    subtotal_usd = 0
  }) {
    if (this.storageDisponible) {
      await this._pullCloudSnapshot();
    }

    const payload = {
      cliente_nombre: String(cliente_nombre || "Cliente").trim(),
      cliente_telefono: String(cliente_telefono || "").trim(),
      modalidad: modalidad === "retiro" ? "retiro" : "delivery",
      direccion: String(direccion || "").trim(),
      notas: String(notas || "").trim(),
      items: Array.isArray(items) ? items : [],
      subtotal_usd: Number(Number(subtotal_usd || 0).toFixed(2)),
      estado: "pendiente"
    };

    if (this.modoSupabase) {
      const { data, error } = await this.supabase
        .from("pedidos_delivery")
        .insert(payload)
        .select()
        .single();
      if (!error && data) {
        const lista = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.PEDIDOS) || "[]");
        lista.unshift(data);
        localStorage.setItem(this.STORAGE_KEYS.PEDIDOS, JSON.stringify(lista.slice(0, 300)));
        await this._emitLocalChange("pedidos_delivery", "INSERT", data);
        return data;
      }
    }

    const nuevo = {
      id: "ped-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
      ...payload,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const lista = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.PEDIDOS) || "[]");
    lista.unshift(nuevo);
    localStorage.setItem(this.STORAGE_KEYS.PEDIDOS, JSON.stringify(lista.slice(0, 300)));
    await this._emitLocalChange("pedidos_delivery", "INSERT", nuevo);
    return nuevo;
  }

  async actualizarEstadoPedidoDelivery(pedidoId, nuevoEstado) {
    if (this.modoSupabase && !String(pedidoId).startsWith("ped-")) {
      const { data, error } = await this.supabase
        .from("pedidos_delivery")
        .update({ estado: nuevoEstado, updated_at: new Date().toISOString() })
        .eq("id", pedidoId)
        .select()
        .single();
      if (!error && data) {
        await this._emitLocalChange("pedidos_delivery", "UPDATE", data);
        return data;
      }
    }

    if (this.storageDisponible) {
      await this._pullCloudSnapshot();
    }
    const lista = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.PEDIDOS) || "[]");
    const idx = lista.findIndex((p) => p.id === pedidoId);
    if (idx < 0) throw new Error("Pedido no encontrado");
    lista[idx].estado = nuevoEstado;
    lista[idx].updated_at = new Date().toISOString();
    localStorage.setItem(this.STORAGE_KEYS.PEDIDOS, JSON.stringify(lista));
    await this._emitLocalChange("pedidos_delivery", "UPDATE", lista[idx]);
    return lista[idx];
  }

  async eliminarPedidoDelivery(pedidoId) {
    if (this.modoSupabase && !String(pedidoId).startsWith("ped-")) {
      await this.supabase.from("pedidos_delivery").delete().eq("id", pedidoId);
    }
    if (this.storageDisponible) {
      await this._pullCloudSnapshot();
    }
    const lista = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.PEDIDOS) || "[]");
    const filtrada = lista.filter((p) => p.id !== pedidoId);
    localStorage.setItem(this.STORAGE_KEYS.PEDIDOS, JSON.stringify(filtrada));
    await this._emitLocalChange("pedidos_delivery", "DELETE", { id: pedidoId });
    return true;
  }

  async vaciarPedidosDelivery() {
    if (this.modoSupabase) {
      await this.supabase.from("pedidos_delivery").delete().neq("id", "00000000-0000-0000-0000-000000000000");
    }
    localStorage.setItem(this.STORAGE_KEYS.PEDIDOS, JSON.stringify([]));
    await this._emitLocalChange("pedidos_delivery", "CLEAR_ALL");
    return true;
  }

  // ==========================================================================
  // 5. CIERRES DIARIOS (12:00 AM) Y MENSUALES EN SUPABASE + REINICIO EN CERO
  // ==========================================================================
  async obtenerCierresDiarios() {
    if (this.storageDisponible) {
      await this._pullCloudSnapshot();
    }
    let lista = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.CIERRES_DIARIOS) || "[]");
    if (this.modoSupabase) {
      try {
        const { data, error } = await this.supabase
          .from("cierres_diarios")
          .select("*")
          .order("fecha", { ascending: false })
          .limit(90);
        if (!error && Array.isArray(data)) {
          const map = new Map();
          data.forEach((c) => map.set(c.fecha, c));
          lista.forEach((c) => {
            if (!map.has(c.fecha)) map.set(c.fecha, c);
          });
          lista = Array.from(map.values());
        }
      } catch (_) {}
    }
    return lista.sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  }

  async obtenerCierresMensuales() {
    if (this.storageDisponible) {
      await this._pullCloudSnapshot();
    }
    let lista = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.CIERRES_MENSUALES) || "[]");
    if (this.modoSupabase) {
      try {
        const { data, error } = await this.supabase
          .from("cierres_mensuales")
          .select("*")
          .order("periodo", { ascending: false })
          .limit(24);
        if (!error && Array.isArray(data)) {
          const map = new Map();
          data.forEach((c) => map.set(c.periodo, c));
          lista.forEach((c) => {
            if (!map.has(c.periodo)) map.set(c.periodo, c);
          });
          lista = Array.from(map.values());
        }
      } catch (_) {}
    }
    return lista.sort((a, b) => String(b.periodo).localeCompare(String(a.periodo)));
  }

  async ejecutarCierreDiario(fechaISO, tipo = "manual", cerradoPor = "Dueño") {
    const reservasDia = await this.obtenerReservas({ fecha: fechaISO, soloActivas: false });
    const pedidosDia = await this.obtenerPedidosDelivery({ fecha: fechaISO, soloActivas: false });

    const resValidas = reservasDia.filter((r) => !["cancelada", "rechazada"].includes(r.estado));
    const resPool = resValidas.filter((r) => r.tipo_mesa === "pool");
    const resComida = resValidas.filter((r) => r.tipo_mesa === "comida");
    const ingPool = Number(resPool.reduce((acc, r) => acc + (Number(r.monto_estimado_usd) || 0), 0).toFixed(2));

    const pedValidos = pedidosDia.filter((p) => p.estado !== "cancelado");
    const ingPed = Number(pedValidos.reduce((acc, p) => acc + (Number(p.subtotal_usd) || 0), 0).toFixed(2));

    const cierre = {
      fecha: fechaISO,
      tipo,
      total_reservas: resValidas.length,
      total_reservas_pool: resPool.length,
      total_reservas_comida: resComida.length,
      ingresos_pool_usd: ingPool,
      total_pedidos_delivery: pedValidos.length,
      ingresos_delivery_usd: ingPed,
      total_general_usd: Number((ingPool + ingPed).toFixed(2)),
      detalle_reservas: reservasDia,
      detalle_pedidos: pedidosDia,
      cerrado_por: cerradoPor,
      cerrado_en: new Date().toISOString()
    };

    if (this.modoSupabase) {
      try {
        await this.supabase.rpc("ejecutar_cierre_diario", {
          p_fecha: fechaISO,
          p_tipo: tipo,
          p_por: cerradoPor
        });
      } catch (_) {}
    }

    const actuales = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.CIERRES_DIARIOS) || "[]");
    const idx = actuales.findIndex((c) => c.fecha === fechaISO);
    if (idx >= 0) actuales[idx] = cierre;
    else actuales.unshift(cierre);
    localStorage.setItem(this.STORAGE_KEYS.CIERRES_DIARIOS, JSON.stringify(actuales));
    await this._emitLocalChange("cierres_diarios", "UPSERT", cierre);
    return cierre;
  }

  async ejecutarCierreMensual(periodoYYYYMM, tipo = "manual", cerradoPor = "Dueño") {
    // Asegurar que todos los días con actividad de ese mes tengan su cierre diario primero
    const todasRes = await this.obtenerReservas({ fecha: null, soloActivas: false });
    const todosPed = await this.obtenerPedidosDelivery({ fecha: null, soloActivas: false });
    const fechasMes = new Set();

    todasRes.forEach((r) => {
      if (String(r.fecha || "").startsWith(periodoYYYYMM)) fechasMes.add(r.fecha);
    });
    todosPed.forEach((p) => {
      const f = Utils.getFechaLocalISODesdeTS(p.created_at);
      if (f.startsWith(periodoYYYYMM)) fechasMes.add(f);
    });

    for (const f of fechasMes) {
      await this.ejecutarCierreDiario(f, tipo, cerradoPor);
    }

    const cierresDiarios = (await this.obtenerCierresDiarios()).filter((c) =>
      String(c.fecha || "").startsWith(periodoYYYYMM)
    );

    const totalRes = cierresDiarios.reduce((a, c) => a + (Number(c.total_reservas) || 0), 0);
    const ingPool = Number(cierresDiarios.reduce((a, c) => a + (Number(c.ingresos_pool_usd) || 0), 0).toFixed(2));
    const totalPed = cierresDiarios.reduce((a, c) => a + (Number(c.total_pedidos_delivery) || 0), 0);
    const ingPed = Number(cierresDiarios.reduce((a, c) => a + (Number(c.ingresos_delivery_usd) || 0), 0).toFixed(2));

    const cierreMes = {
      periodo: periodoYYYYMM,
      tipo,
      dias_cerrados: cierresDiarios.length,
      total_reservas: totalRes,
      ingresos_pool_usd: ingPool,
      total_pedidos_delivery: totalPed,
      ingresos_delivery_usd: ingPed,
      total_general_usd: Number((ingPool + ingPed).toFixed(2)),
      resumen_dias: cierresDiarios.map((c) => ({
        fecha: c.fecha,
        total_reservas: c.total_reservas,
        total_reservas_pool: c.total_reservas_pool,
        total_reservas_comida: c.total_reservas_comida,
        ingresos_pool_usd: c.ingresos_pool_usd,
        total_pedidos_delivery: c.total_pedidos_delivery,
        ingresos_delivery_usd: c.ingresos_delivery_usd,
        total_general_usd: c.total_general_usd
      })),
      cerrado_por: cerradoPor,
      cerrado_en: new Date().toISOString()
    };

    if (this.modoSupabase) {
      try {
        await this.supabase.rpc("ejecutar_cierre_mensual", {
          p_periodo: periodoYYYYMM,
          p_tipo: tipo,
          p_por: cerradoPor
        });
      } catch (_) {}
    }

    const actuales = JSON.parse(localStorage.getItem(this.STORAGE_KEYS.CIERRES_MENSUALES) || "[]");
    const idx = actuales.findIndex((c) => c.periodo === periodoYYYYMM);
    if (idx >= 0) actuales[idx] = cierreMes;
    else actuales.unshift(cierreMes);
    localStorage.setItem(this.STORAGE_KEYS.CIERRES_MENSUALES, JSON.stringify(actuales));
    await this._emitLocalChange("cierres_mensuales", "UPSERT", cierreMes);
    return cierreMes;
  }

  // Revisa automáticamente si pasaron días anteriores (después de las 12:00 AM) o meses vencidos sin cerrar
  async verificarCierresAutomaticos(por = "Sistema (12:00 AM)") {
    const hoy = Utils.getHoyISO();
    const mesActual = hoy.slice(0, 7);
    const cierresExistentes = await this.obtenerCierresDiarios();
    const fechasCerradas = new Set(cierresExistentes.map((c) => c.fecha));

    const todasRes = await this.obtenerReservas({ fecha: null, soloActivas: false });
    const todosPed = await this.obtenerPedidosDelivery({ fecha: null, soloActivas: false });

    const fechasPasadasPendientes = new Set();
    const mesesPasadosPendientes = new Set();

    todasRes.forEach((r) => {
      if (r.fecha && r.fecha < hoy && !fechasCerradas.has(r.fecha)) {
        fechasPasadasPendientes.add(r.fecha);
      }
      if (r.fecha && r.fecha.slice(0, 7) < mesActual) {
        mesesPasadosPendientes.add(r.fecha.slice(0, 7));
      }
    });
    todosPed.forEach((p) => {
      const f = Utils.getFechaLocalISODesdeTS(p.created_at);
      if (f < hoy && !fechasCerradas.has(f)) {
        fechasPasadasPendientes.add(f);
      }
      if (f.slice(0, 7) < mesActual) {
        mesesPasadosPendientes.add(f.slice(0, 7));
      }
    });

    let cerrados = 0;
    for (const f of fechasPasadasPendientes) {
      await this.ejecutarCierreDiario(f, "automatico", por);
      cerrados++;
    }

    const mesesExistentes = new Set((await this.obtenerCierresMensuales()).map((m) => m.periodo));
    for (const mes of mesesPasadosPendientes) {
      if (!mesesExistentes.has(mes)) {
        await this.ejecutarCierreMensual(mes, "automatico", "Sistema (Fin de Mes)");
        cerrados++;
      }
    }
    return cerrados;
  }
}

// Instancia global disponible para index.html (app.js) y admin.html (admin.js)
window.CONFIG = CONFIG;
window.CATEGORIAS_MENU = CATEGORIAS_MENU;
window.Utils = Utils;
window.CaballeroDB = new CaballeroDatabase();
