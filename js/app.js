/* VARIABLES */

let mascotas = [];
let mascotasFiltradas = [];
let usuarioLogueado = null;

/* REFERENCIA DOM */

const contenedor = document.getElementById("contenedor-mascotas");
const filtroEspecie = document.getElementById("filtro-especie");
const filtroSexo = document.getElementById("filtro-sexo");
const filtroEdad = document.getElementById("filtro-edad");
const filtroSociable = document.getElementById("filtro-sociable");
const filtroApadrinado = document.getElementById("filtro-apadrinado");
const btnSesion = document.getElementById("btnSesion");
const usuarioNombre = document.getElementById("usuario-nombre");
const btnAyuda = document.getElementById("btnAyuda");

/* LOCAL STORAGE */

let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [
{
usuario:"Juan",
mail:"juan@mail.com",
password:"1234"
}
];

function guardarMascotasStorage(){
    localStorage.setItem(
    "mascotas",
    JSON.stringify(mascotas)
);}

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

/* RECUPERAR SESION */

const usuarioGuardado = localStorage.getItem("usuarioLogueado");

if(usuarioGuardado){
    usuarioLogueado = JSON.parse(usuarioGuardado);
}

/* INICIALIZACION */

async function init(){
    const mascotasStorage = localStorage.getItem("mascotas");

    if(mascotasStorage){
        mascotas = JSON.parse(mascotasStorage);
    }else{
        mascotas = await traerDb(); 
        guardarMascotasStorage();
    }
    mascotasFiltradas = [...mascotas];
    renderMascotas(mascotasFiltradas);
}

init();

/* CREAR TARJETA */

function crearTarjeta(mascota){
    const card = document.createElement("div");
    card.classList.add("mascota-card");
    card.dataset.index = mascotas.indexOf(mascota);
    let botonApadrinar;
    if(mascota.apadrinado === "si"){
        botonApadrinar = `
        <div class="btn apadrinado-cartel">
        Apadrinado
        </div>`;
    }else{
        botonApadrinar = `
        <button class="btn apadrinar">
        Apadrinar
        </button>`;  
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
                <button class="btn adoptar">Adoptar</button>
                ${botonApadrinar}
            </div>
        </div>`;

    return card;
}

/*RENDER */

function renderMascotas(lista){
    contenedor.innerHTML="";
    lista.forEach(mascota=>{
        const tarjeta = crearTarjeta(mascota);
        contenedor.appendChild(tarjeta);
});}

/* FILTROS*/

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

/* EVENTOS FILTRO */

filtroEspecie.addEventListener("change", aplicarFiltros);
filtroSexo.addEventListener("change", aplicarFiltros);
filtroEdad.addEventListener("input", aplicarFiltros);
filtroSociable.addEventListener("change", aplicarFiltros);
filtroApadrinado.addEventListener("change", aplicarFiltros);

document.getElementById("reset-filtros").addEventListener("click", () => {
    filtroEspecie.value="";
    filtroSexo.value="";
    filtroEdad.value="";
    filtroSociable.value="";
    filtroApadrinado.value="";
    mascotasFiltradas=[...mascotas];
    renderMascotas(mascotasFiltradas);
});

/* LOGIN / REGISTRO */

function guardarUsuariosStorage(){
    localStorage.setItem(
        "usuarios",
        JSON.stringify(usuarios)
    );
}

btnSesion.addEventListener("click", () => {
    if(usuarioLogueado){
        cerrarSesion();
    }else{
        abrirLogin();
    }
});

function abrirLogin(){
    Swal.fire({
    title:"Iniciar sesión",
    html:`
    <input id="loginMail" class="swal2-input" placeholder="Mail">
    <input id="loginPass" type="password" class="swal2-input" placeholder="Contraseña">
    <p style="margin-top:10px">
    <a href="#" id="linkRegistro">¿Querés registrarte?</a>
    </p>`,
    confirmButtonText:"Continuar",

    didOpen:()=>{
        document.getElementById("linkRegistro").addEventListener("click",(e)=>{
        e.preventDefault();
        Swal.close();
        abrirRegistro();
});},
preConfirm:()=>{
    let mail = document.getElementById("loginMail").value;
    let pass = document.getElementById("loginPass").value;
    let usuario = usuarios.find(u => u.mail === mail && u.password === pass);
    if(!usuario){
        Swal.showValidationMessage("Mail o contraseña incorrectos");
        return false;
    }
        return usuario;
    }
    }).then((result)=>{
        if(result.isConfirmed){
            usuarioLogueado = result.value;
            localStorage.setItem(
                "usuarioLogueado",
                JSON.stringify(usuarioLogueado)
            );
            actualizarUI();
}});}

function abrirRegistro(){

Swal.fire({
    title:"Registro",
    html:`
    <input id="regNombre" class="swal2-input" placeholder="Nombre">
    <input id="regMail" class="swal2-input" placeholder="Mail">
    <input id="regPass" type="password" class="swal2-input" placeholder="Contraseña">
    `,
    confirmButtonText:"Registrarse",
    preConfirm:()=>{
        let nombre = document.getElementById("regNombre").value.trim();
        let mail = document.getElementById("regMail").value.trim();
        let pass = document.getElementById("regPass").value.trim();
        if(!nombre || !mail || !pass){
            Swal.showValidationMessage("Todos los campos son obligatorios");
            return false;
        }
        const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/;
        if(!gmailRegex.test(mail)){
            Swal.showValidationMessage("El mail no es válido. Debe ser un @gmail.com");
            return false;
        }
        let mailExistente = usuarios.find(u => u.mail === mail);
        if(mailExistente){
            Swal.showValidationMessage("Ese mail ya está registrado");
            return false;
        }
        let nuevoUsuario = {
            usuario:nombre,
            mail:mail,
            password:pass
        };
        usuarios.push(nuevoUsuario);
        guardarUsuariosStorage();
        return nuevoUsuario;
        }       
    }).then((result)=>{
        if(result.isConfirmed){
            usuarioLogueado = result.value;
            localStorage.setItem(
                "usuarioLogueado",
                JSON.stringify(usuarioLogueado)
        );
        actualizarUI();
}});}

function actualizarUI(){
    if(usuarioLogueado){
        usuarioNombre.textContent = usuarioLogueado.usuario;
        btnSesion.textContent = "Cerrar sesión";
    }else{
        usuarioNombre.textContent = "Invitado";
        btnSesion.textContent = "Iniciar sesión / Registrarse";
}}

function cerrarSesion(){
    usuarioLogueado = null;
    localStorage.removeItem("usuarioLogueado");
    actualizarUI();
}

actualizarUI();


/* ==========================
ADOPTAR / APADRINAR
========================== */

contenedor.addEventListener("click",(e)=>{

const card = e.target.closest(".mascota-card");

if(!card) return;

const index = card.dataset.index;

/* ADOPTAR */

if(e.target.classList.contains("adoptar")){
    if(!usuarioLogueado){
        Swal.fire({
        icon:"warning",
        title:"Debes iniciar sesión",
        text:"Para adoptar una mascota primero debes iniciar sesión"
        });
        return;
    }
    Swal.fire({
        icon:"success",
        title:"¡Felicitaciones!",
        text:"Dentro de poco nos pondremos en contacto contigo para completar la adopción."
    });
    mascotas.splice(index,1);
    mascotasFiltradas = [...mascotas];
    guardarMascotasStorage();
    renderMascotas(mascotasFiltradas);
}

/* APADRINAR */

if(e.target.classList.contains("apadrinar")){
    if(!usuarioLogueado){
        Swal.fire({
        icon:"warning",
        title:"Debes iniciar sesión",
        text:"Para apadrinar una mascota primero debes iniciar sesión"
    });
    return;
    }
    Swal.fire({
        icon:"success",
        title:"¡Felicitaciones!",
        text:"Pronto nos pondremos en contacto contigo para completar el apadrinamiento."
    });
    mascotas[index].apadrinado = "si";
    mascotasFiltradas = [...mascotas];
    guardarMascotasStorage();
    renderMascotas(mascotasFiltradas);
}});   
/* AYUDA */

btnAyuda.addEventListener("click", (e) => {
    e.preventDefault();
    Swal.fire({
        title: "Reglas de la página",
        icon: "info",
        html: `
        <p><b>🐾 Adopción</b></p>
        <p>Adoptar significa darle un hogar permanente a una mascota del refugio.</p>
        <br>
        <p><b>❤️ Apadrinar</b></p>
        <p>Apadrinar es una forma de apoyar a un animal que de momento no podés adoptar. 
        Además te da prioridad en caso de querer adoptarlo en el futuro.</p>
        <br>
        <p><b>🔐 Inicio de sesión</b></p>
        <p>Para poder adoptar o apadrinar una mascota es necesario iniciar sesión o registrarse en la página.</p>
        <br>
        <p><b>🐶 Compromiso</b></p>
        <p>Cuando adoptás una mascota, el refugio se pondrá en contacto contigo para completar el proceso de adopción.</p>`,
        confirmButtonText: "Entendido"
});}); 

abrirRegistro