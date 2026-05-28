# language: es
# Historia: NAV-XXX

@nav @login
Característica: Navegación - Sign In
  Como usuario no registrado o usuario olvidadizo
  Quiero acceder rápidamente a funcionalidades alternativas desde login
  Para registrarme o recuperar mi contraseña

  Antecedentes:
    Dado que no tengo una sesión activa
    Y que estoy en la pantalla de login
    Y la URL actual es "/login"

  @smoke @regression
  Esquema del escenario: TC-NAV-001 - Navegar a formulario de registro
    Cuando selecciono la opción de registro mediante "<entry_point>"
    Entonces soy redirigido a la pantalla de registro
    Y la URL cambia a "/register"
    Y se carga el formulario de registro

    Ejemplos:
      | entry_point                                  |
      | enlace "¿No tienes cuenta? Regístrate aquí"  |
      | botón "Sign Up"                              |

  @smoke @regression
  Esquema del escenario: TC-NAV-002 - Navegar a recuperación de contraseña
    Cuando selecciono la opción de recuperar contraseña mediante "<entry_point>"
    Entonces soy redirigido a la pantalla de recuperación de contraseña
    Y la URL cambia a "/forgot-password"
    Y se carga el formulario de recuperación de contraseña

    Ejemplos:
      | entry_point                         |
      | enlace "¿Olvidaste tu contraseña?"  |
      | botón "Recover Password"            |

  @ui @a11y
  Escenario: TC-NAV-003 - Acceso a registro visible y accesible
    Cuando observo la pantalla de login
    Entonces veo la opción "Sign Up" en pantalla
    Y la opción está habilitada
    Y la opción es clickeable
    Y la opción es visible en el viewport sin necesidad de scroll

  @ui @a11y
  Escenario: TC-NAV-004 - Acceso a recuperación de contraseña visible y accesible
    Cuando observo la pantalla de login
    Entonces veo la opción "¿Olvidaste tu contraseña?" en pantalla
    Y la opción está habilitada
    Y la opción es clickeable
    Y la opción es visible en el viewport sin necesidad de scroll
