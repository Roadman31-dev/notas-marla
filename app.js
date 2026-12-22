import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut }
  from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { initializeFirestore, persistentLocalCache, collection, doc, setDoc, updateDoc,
  deleteDoc, onSnapshot, query, orderBy } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { firebaseConfig } from "./firebase-config.js";
import { mensajes } from "./mensajes.js";

const $ = (id) => document.getElementById(id);
const campos = ["paciente", "fecha", "dano", "dolor", "ejercicios", "obs"];
const rapidos = ["Movilidad", "Estiramiento", "Fortalecimiento", "Isométricos",
  "Propiocepción", "Marcha", "Electroterapia", "Compresa", "Masaje"];

// Fecha local (no UTC) en formato AAAA-MM-DD
const hoy = () => new Date().toLocaleDateString("en-CA");
const dia = Math.floor(Date.parse(hoy()) / 86400000);
$("mensaje").textContent = mensajes[dia % mensajes.length];

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = initializeFirestore(app, { localCache: persistentLocalCache() }); // funciona sin internet

let notas = [];
let editando = null;
let dejarDeEscuchar = null;
const col = () => collection(db, "users", auth.currentUser.uid, "notas");

function limpiar() {
  $("nota").reset();
  $("fecha").value = hoy();
  $("dolorValor").textContent = "0";
  $("guardar").textContent = "Guardar nota";
  editando = null;
}

const fallo = () => $("estado").textContent = "No se pudo guardar en la nube. Revisa la conexión y las reglas.";

$("nota").addEventListener("submit", (e) => {
  e.preventDefault();
  const datos = Object.fromEntries(campos.map((c) => [c, $(c).value.trim()]));
  const ref = editando ? doc(col(), editando) : doc(col());
  // Sin await: si no hay internet se guarda en el cel y se sube después
  setDoc(ref, { ...datos, pasada: false, actualizada: Date.now() }).catch(fallo);
  limpiar();
  $("estado").textContent = "Nota guardada 💗";
});

$("cancelar").onclick = limpiar;
$("dolor").oninput = () => $("dolorValor").textContent = $("dolor").value;
$("buscar").oninput = pintar;
$("pendientes").onchange = pintar;

for (const nombre of rapidos) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = "+ " + nombre;
  b.onclick = () => $("ejercicios").value += ($("ejercicios").value ? "\n" : "") + nombre + ": ";
  $("chips").append(b);
}

const texto = (n) => `Paciente: ${n.paciente}
Fecha: ${n.fecha}
Lesión: ${n.dano || "-"}
Dolor: ${n.dolor}/10
Ejercicios:
${n.ejercicios || "-"}
Observaciones: ${n.obs || "-"}`;

function boton(etiqueta, accion) {
  const b = document.createElement("button");
  b.textContent = etiqueta;
  b.onclick = () => accion(b);
  return b;
}

function pintar() {
  const q = $("buscar").value.toLowerCase();
  const visibles = notas.filter((n) =>
    (!$("pendientes").checked || !n.pasada) &&
    `${n.paciente} ${n.dano}`.toLowerCase().includes(q));

  $("lista").replaceChildren(...visibles.map((n) => {
    const li = document.createElement("li");
    const pre = document.createElement("pre");
    pre.textContent = texto(n);
    const acciones = document.createElement("div");
    acciones.append(
      boton("📋 Copiar", async (b) => {
        await navigator.clipboard.writeText(texto(n));
        b.textContent = "¡Copiada!";
      }),
      boton(n.pasada ? "↩ Pendiente" : "✅ Ya la pasé", () =>
        updateDoc(doc(col(), n.id), { pasada: !n.pasada }).catch(fallo)),
      boton("✏️ Editar", () => {
        campos.forEach((c) => $(c).value = n[c]);
        $("dolorValor").textContent = n.dolor;
        editando = n.id;
        $("guardar").textContent = "Guardar cambios";
        scrollTo({ top: 0, behavior: "smooth" });
      }),
      boton("🗑", () => {
        if (confirm("¿Borrar esta nota?")) deleteDoc(doc(col(), n.id)).catch(fallo);
      })
    );
    li.append(pre, acciones);
    return li;
  }));
}

$("login").addEventListener("submit", (e) => {
  e.preventDefault();
  $("error").textContent = "";
  signInWithEmailAndPassword(auth, $("correo").value, $("clave").value)
    .catch(() => $("error").textContent = "No se pudo entrar. Revisa correo, contraseña e internet.");
});

$("salir").onclick = () => signOut(auth);

onAuthStateChanged(auth, (user) => {
  $("login").hidden = !!user;
  $("app").hidden = !user;
  dejarDeEscuchar?.();
  notas = [];
  limpiar();
  pintar();
  if (!user) return;
  dejarDeEscuchar = onSnapshot(query(col(), orderBy("actualizada", "desc")),
    (s) => { notas = s.docs.map((d) => ({ id: d.id, ...d.data() })); pintar(); },
    () => $("estado").textContent = "No se pudieron leer las notas. Revisa las reglas de Firestore.");
});

navigator.serviceWorker?.register("sw.js");
