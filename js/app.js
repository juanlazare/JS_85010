let mascotas = [];
let mascotasFiltradas = [];

/* TRAER BASE DE DATOS */
async function traerDb() {
    try {
        const response = await fetch("../Db/DbMascotas.json");
        if (!response.ok) {
        throw new Error("No se encontró el archivo JSON");
    }
    const data = await response.json();
    localStorage.setItem("mascotas", JSON.stringify(data));
    return data;
    } catch (error) {
        console.error("Error cargando mascotas:", error);
        return [];
  }}

/* INICIALIZACION */
async function init(){
    mascotas = await traerDb();
    if(!Array.isArray(mascotas)){
        mascotas = [];
        }
    mascotasFiltradas = [...mascotas];
    renderMascotas(mascotasFiltradas);
}

init();

/* ==================================
REFERENCIA CONTENEDOR
================================== */

const contenedor = document.getElementById("contenedor-mascotas");

/* ==================================
CREAR TARJETA
================================== */

function crearTarjeta(mascota){

const card = document.createElement("div");
card.classList.add("mascota-card");

let botonApadrinar;

if(mascota.apadrinado === "si"){

botonApadrinar = `
<div class="btn apadrinado-cartel">
Apadrinado
</div>
`;

}else{

botonApadrinar = `
<button class="btn apadrinar">
Apadrinar
</button>
`;

}

card.innerHTML = `

<img src="${mascota.foto}" alt="${mascota.Nombre}">

<div class="mascota-info">

<h3>${mascota.Nombre}</h3>

<div class="badges">
<span class="badge">${mascota.especie}</span>
<span class="badge">${mascota.edad} años</span>
<span class="badge">${mascota.sexo}</span>
<span class="badge">Sociable: ${mascota.sociable}</span>
<span class="badge">Apadrinado: ${mascota.apadrinado}</span>
</div>

<p>${mascota.obs}</p>

<div class="botones">

<button class="btn adoptar">
Adoptar
</button>

${botonApadrinar}

</div>

</div>
`;

return card;

}

/* ==================================
RENDER
================================== */

function renderMascotas(lista){

contenedor.innerHTML="";

lista.forEach(mascota=>{

const tarjeta = crearTarjeta(mascota);

contenedor.appendChild(tarjeta);

});

}

/* ==================================
FILTROS
================================== */

const filtroEspecie = document.getElementById("filtro-especie");
const filtroSexo = document.getElementById("filtro-sexo");
const filtroEdad = document.getElementById("filtro-edad");
const filtroSociable = document.getElementById("filtro-sociable");
const filtroApadrinado = document.getElementById("filtro-apadrinado");

/* ==================================
APLICAR FILTROS
================================== */

function aplicarFiltros(){

mascotasFiltradas = mascotas.filter(mascota => {

if(filtroEspecie.value && mascota.especie !== filtroEspecie.value){
return false;
}

if(filtroSexo.value && mascota.sexo !== filtroSexo.value){
return false;
}

if(filtroEdad.value && mascota.edad > filtroEdad.value){
return false;
}

if(filtroSociable.value && mascota.sociable !== filtroSociable.value){
return false;
}

if(filtroApadrinado.value && mascota.apadrinado !== filtroApadrinado.value){
return false;
}

return true;

});

renderMascotas(mascotasFiltradas);

}

/* ==================================
EVENTOS FILTRO
================================== */

filtroEspecie.addEventListener("change", aplicarFiltros);
filtroSexo.addEventListener("change", aplicarFiltros);
filtroEdad.addEventListener("input", aplicarFiltros);
filtroSociable.addEventListener("change", aplicarFiltros);
filtroApadrinado.addEventListener("change", aplicarFiltros);

/* ==================================
RESET FILTROS
================================== */

document
.getElementById("reset-filtros")
.addEventListener("click", () => {

filtroEspecie.value="";
filtroSexo.value="";
filtroEdad.value="";
filtroSociable.value="";
filtroApadrinado.value="";

mascotasFiltradas=[...mascotas];
renderMascotas(mascotasFiltradas);
});


/* ===================================================== */
/* REFERENCIAS DEL DOM */
/* ===================================================== */

const loginBtn = document.querySelector(".btn");
const userContainer = document.querySelector(".user-container");
const contenido = document.getElementById("contenido-dinamico");
const selector = document.getElementById("selector");

/* ===================================================== */
/* 2️⃣ SISTEMA DE LOGIN / REGISTRO */
/* ===================================================== */

function renderAuthForm() {
    contenido.innerHTML = `
        <div class="auth-box">
            <h2>Registro / Inicio de Sesión</h2>
            <input type="text" id="username" placeholder="Usuario">
            <input type="password" id="password" placeholder="Contraseña">
            <button id="register">Registrarse</button>
            <button id="login">Iniciar Sesión</button>
        </div>
    `;

    document.getElementById("register").addEventListener("click", registerUser);
    document.getElementById("login").addEventListener("click", loginUser);
}

loginBtn.addEventListener("click", renderAuthForm);

function registerUser() {
    const user = document.getElementById("username").value;
    const pass = document.getElementById("password").value;

    const users = JSON.parse(localStorage.getItem("users")) || [];

    users.push({ user, pass });

    localStorage.setItem("users", JSON.stringify(users));
    alert("Usuario registrado correctamente");
}

function loginUser() {
    const user = document.getElementById("username").value;
    const pass = document.getElementById("password").value;

    const users = JSON.parse(localStorage.getItem("users")) || [];

    const validUser = users.find(u => u.user === user && u.pass === pass);

    if (validUser) {
        localStorage.setItem("session", JSON.stringify(validUser));
        renderUserSession(validUser.user);
    } else {
        alert("Credenciales incorrectas");
    }
}

function renderUserSession(username) {
    userContainer.innerHTML = `👤 Hola ${username}`;
}

/* Revisar si ya hay sesión activa */
const session = JSON.parse(localStorage.getItem("session"));
if (session) {
    renderUserSession(session.user);
}



/* ===================================================== */
/* FUNCIÓN ADOPTAR */
/* ===================================================== */

function adoptarMascota(e) {

    const session = JSON.parse(localStorage.getItem("session"));

    if (!session) {
        alert("Debes iniciar sesión para adoptar.");
        return;
    }

    const idMascota = parseInt(e.target.dataset.id);
    const mascotas = JSON.parse(localStorage.getItem("mascotas")) || [];

    const mascota = mascotas.find(m => m.id === idMascota);

    /* Guardar adopción */
    const adopciones = JSON.parse(localStorage.getItem("adopciones")) || [];

    adopciones.push({
        usuario: session.user,
        mascota: mascota
    });

    localStorage.setItem("adopciones", JSON.stringify(adopciones));

    alert(`¡Felicitaciones ${session.user}! Adoptaste a ${mascota.nombre} ❤️`);
}
