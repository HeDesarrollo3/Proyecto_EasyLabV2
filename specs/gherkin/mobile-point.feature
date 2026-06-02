#language: es
Funcionalidad: Visibilidad de Puntos en el Mapa
  Como usuario de la app móvil EasyLab
  Quiero ver los puntos de donación activos en el mapa
  Para saber dónde puedo donar sangre

  Background:
    Dado que existen puntos de donación fijos en la tabla "donation_points"
    Y que existen unidades móviles en la tabla "mobile_units"

  Escenario: Punto fijo activo aparece en el mapa
    Dado que existe un punto fijo con:
      | Campo    | Valor                        |
      | name     | Sede Principal Bucaramanga   |
      | latitude | 7.119                        |
      | longitude| -73.122                      |
      | isActive | true                         |
      | type     | FIXED                        |
    Cuando consulto GET /points/map
    Entonces la respuesta incluye un item con:
      | Campo    | Valor                        |
      | name     | Sede Principal Bucaramanga   |
      | type     | FIXED                        |
      | latitude | 7.119                        |
      | longitude| -73.122                      |

  Escenario: Punto fijo inactivo NO aparece en el mapa
    Dado que existe un punto fijo inactivo (isActive = false)
    Cuando consulto GET /points/map
    Entonces ese punto NO está en la respuesta

  Escenario: Unidad móvil con ubicación aparece en el mapa
    Dado que existe una unidad móvil activa con:
      | Campo     | Valor                |
      | name      | Bus Donación Norte   |
      | latitude  | 7.250                |
      | longitude | -73.100              |
      | isActive  | true                 |
    Cuando consulto GET /points/map
    Entonces la respuesta incluye un item con:
      | Campo    | Valor                |
      | name     | Bus Donación Norte   |
      | type     | MOBILE               |
      | id       | "mobile-{id}"        |

  Escenario: Unidad móvil sin ubicación NO aparece en el mapa
    Dado que existe una unidad móvil activa SIN latitud/longitud
    Cuando consulto GET /points/map
    Entonces esa unidad NO está en la respuesta

  Escenario: Mapa combina fijos y móviles
    Dado que hay 3 puntos fijos activos
    Y que hay 2 unidades móviles activas con ubicación
    Cuando consulto GET /points/map
    Entonces la respuesta tiene exactamente 5 items

  Escenario: Admin crea punto fijo y aparece en el mapa
    Dado que soy un administrador autenticado
    Cuando creo un punto fijo POST /points con:
      | name      | Nueva Sede               |
      | address   | Cra 10 #20-30            |
      | latitude  | 7.100                    |
      | longitude | -73.080                  |
      | type      | FIXED                    |
    Y consulto GET /points/map
    Entonces la respuesta incluye "Nueva Sede"
