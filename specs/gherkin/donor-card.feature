#language: es
Funcionalidad: Carnet de Donante
  Como donante de sangre registrado en EasyLab
  Quiero generar mi carnet digital de donante
  Para poder acreditarme como donante voluntario

  Background:
    Dado que existe un paciente registrado con email "carlos@email.com"
    Y que el paciente tiene al menos 1 donación registrada en Tharsis

  Escenario: Generar carnet con datos completos
    Dado que el paciente tiene tipo de sangre "O+"
    Y que el paciente tiene 12 donaciones registradas
    Y que su última donación fue el "2026-05-15"
    Cuando solicita generar su carnet digital
    Entonces recibe un PDF tamaño carnet (85.6x53.98mm)
    Y el carnet muestra:
      | Campo             | Valor                           |
      | Nombre            | Carlos Andrés Pérez             |
      | Identificación    | CC 1098765432                   |
      | Tipo de Sangre    | O+                              |
      | Donaciones        | 12                              |
      | Última Donación   | 15/05/2026                      |
      | Estado            | Activo                          |

  Escenario: Generar carnet sin donaciones registradas
    Dado que el paciente tiene 0 donaciones registradas
    Cuando solicita generar su carnet digital
    Entonces recibe un carnet con estado "Activo" y donaciones "0"
    Y el campo "Última Donación" muestra "N/A"

  Escenario: No se puede generar carnet si el paciente no existe
    Dado que el paciente con ID 99999 no existe en la base de datos
    Cuando solicita generar su carnet digital
    Entonces recibe un error 404 "Paciente no encontrado"

  Escenario: No se puede generar carnet si el email no está verificado
    Dado que el paciente tiene estado "X" (no verificado)
    Cuando solicita generar su carnet digital
    Entonces recibe un error 401 "Cuenta no verificada"
