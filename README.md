# Notas de Marla

## 1. Firebase (console.firebase.google.com)
1. Crear proyecto (puede ser sin Analytics).
2. Authentication → Método de acceso → activar **Correo/contraseña**.
3. Authentication → Usuarios → **Agregar usuario** (el de Marla; que ella ponga o cambie la contraseña).
4. Firestore Database → Crear base de datos → modo producción.
5. Firestore → Reglas → pegar el contenido de `firestore.rules` → Publicar.
6. Configuración del proyecto → Tus apps → Web `</>` → copiar los datos a `firebase-config.js`.

## 2. Probar en Visual Studio Code
Instala la extensión **Live Server** → clic derecho en `index.html` → *Open with Live Server*.
(Abrirlo con doble clic NO funciona.)

## 3. GitHub
    git init
    git add .
    git commit -m "Notas de Marla"
    git branch -M main
    git remote add origin https://github.com/TU_USUARIO/notas-marla.git
    git push -u origin main

Repo → Settings → Pages → Deploy from a branch → main / (root).
Después, en Firebase → Authentication → Configuración → Dominios autorizados, agrega `TU_USUARIO.github.io`.

## 4. Instalar en su cel
iPhone: abrir el link en Safari → Compartir → Agregar a inicio.
Android: Chrome → menú ⋮ → Instalar app.

## Privacidad
Son datos de salud: usen iniciales o folio, no subas notas reales al repositorio,
y que ella confirme con su clínica que puede anotarlos aquí.
