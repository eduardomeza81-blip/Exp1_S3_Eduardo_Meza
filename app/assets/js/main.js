
// === Utilidad básica ===
const qs = (s, el=document)=>el.querySelector(s);
const qsa = (s, el=document)=>[...el.querySelectorAll(s)];
const store = {
  get(k, d){try{return JSON.parse(localStorage.getItem(k)) ?? d}catch(e){return d}},
  set(k, v){localStorage.setItem(k, JSON.stringify(v))},
  del(k){localStorage.removeItem(k)}
};


function getImg(p){
  if (p && p.img && typeof p.img === "string" && p.img.trim().length > 0) {
    return "assets/img/" + p.img;
  }
  return "assets/img/placeholder.png";
}

// === Datos simulados ===
const seedProducts = [
  {id:1, nombre:"Catan", precio:29990, stock:10, categoria:"Estrategia", desc:"Construye, comercia y expande."},
  {id:2, nombre:"Dixit", precio:24990, stock:15, categoria:"Familia", desc:"Imaginación y narración.", img:"placeholder.png"},
  {id:3, nombre:"Dobble", precio:11990, stock:25, categoria:"Partygame", desc:"Reflejos y observación.", img:"placeholder.png"},
  {id:4, nombre:"Ticket to Ride", precio:32990, stock:8, categoria:"Estrategia", desc:"Rutas de tren por el mundo.", img:"placeholder.png"}
];

// Usuarios de ejemplo (puedes entrar con estos)
const seedUsers = [
  {email:"admin@demo.cl", pass:"Admin#123", nombre:"Admin", apellido:"Demo", rol:"admin", direccion:"Santiago 123"},
  {email:"cliente@demo.cl", pass:"Cliente#123", nombre:"Cliente", apellido:"Demo", rol:"cliente", direccion:"Providencia 456"}
];

// === Inicialización de datos por única vez ===
(function seed(){
  if(!store.get("productos")){
    store.set("productos", seedProducts);
  }
  if(!store.get("usuarios")){
    store.set("usuarios", seedUsers);
  }
  if(!store.get("carrito")) store.set("carrito", []);
      saveCartMirror();
  if(!store.get("ordenes")) store.set("ordenes", []);
})();

// === Render área de autenticación en navbar ===
function renderAuthArea(){
  const authArea = qs("#authArea");
  if(!authArea) return;
  const user = store.get("sessionUser", null);
  const isAdmin = user?.rol === "admin";
  const linkInv = qs("#link-inventario");
  const linkOrd = qs("#link-ordenes");
  if(linkInv) linkInv.classList.toggle("d-none", !isAdmin);
  if(linkOrd) linkOrd.classList.toggle("d-none", !user);

  authArea.innerHTML = user ? `
    <li class="nav-item dropdown">
      <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">${user.nombre} (${user.rol})</a>
      <ul class="dropdown-menu dropdown-menu-end">
        <li><a class="dropdown-item" href="perfil.html">Mi perfil</a></li>
        <li><hr class="dropdown-divider"></li>
        <li><a class="dropdown-item text-danger" href="#" id="btnLogout">Cerrar sesión</a></li>
      </ul>
    </li>
  ` : `
    <li class="nav-item"><a class="nav-link" href="login.html">Ingresar</a></li>
    <li class="nav-item"><a class="nav-link" href="registro.html">Registro</a></li>
  `;

  const btnLogout = qs("#btnLogout");
  if(btnLogout){
    btnLogout.addEventListener("click", (e)=>{
      e.preventDefault();
      store.del("sessionUser");
      window.location.href = "index.html";
    });
  }
}

// === Validaciones de formularios (Bootstrap) ===
function enableBootstrapValidation(form){
  form.addEventListener("submit", (e)=>{
    if(!form.checkValidity()){
      e.preventDefault();
      e.stopPropagation();
    }
    form.classList.add("was-validated");
  });
}

// Validación de contraseña con 4 reglas: min 8, max 20, mayúscula, minúscula, número y símbolo.
function passwordStrong(pass){
  if(typeof pass !== "string") return false;
  if(pass.length < 8 || pass.length > 20) return false;
  const hasUpper = /[A-Z]/.test(pass);
  const hasLower = /[a-z]/.test(pass);
  const hasDigit = /[0-9]/.test(pass);
  const hasSymbol = /[^A-Za-z0-9]/.test(pass);
  return hasUpper && hasLower && hasDigit && hasSymbol;
}

// === Registro ===
function setupRegistro(){
  const form = qs("#formRegistro");
  if(!form) return;
  enableBootstrapValidation(form);
  form.addEventListener("submit", (e)=>{
    if(!form.checkValidity()) return;
    e.preventDefault();
    const nombre = qs("#regNombre").value.trim();
    const apellido = qs("#regApellido").value.trim();
    const email = qs("#regEmail").value.trim().toLowerCase();
    const pass = qs("#regPass").value;
    const pass2 = qs("#regPass2").value;
    const rol = qs("#regRol").value;

    if(!passwordStrong(pass)){
      form.classList.add("was-validated");
      alert("La contraseña no cumple con los requisitos.");
      return;
    }
    if(pass !== pass2){
      form.classList.add("was-validated");
      alert("Las contraseñas no coinciden.");
      return;
    }
    const usuarios = store.get("usuarios", []);
    if(usuarios.some(u=>u.email===email)){
      alert("El email ya está registrado.");
      return;
    }
    usuarios.push({email, pass, nombre, apellido, rol, direccion:""});
    store.set("usuarios", usuarios);
    alert("Registro exitoso. Ahora puedes iniciar sesión.");
    window.location.href = "login.html";
  });
}

// === Login ===
function setupLogin(){
  const form = qs("#formLogin");
  if(!form) return;
  enableBootstrapValidation(form);
  form.addEventListener("submit", (e)=>{
    if(!form.checkValidity()) return;
    e.preventDefault();
    const email = qs("#loginEmail").value.trim().toLowerCase();
    const pass = qs("#loginPass").value;
    const usuarios = store.get("usuarios", []);
    const u = usuarios.find(x=>x.email===email && x.pass===pass);
    if(!u){
      alert("Credenciales inválidas.");
      return;
    }
    store.set("sessionUser", u);
    window.location.href = "index.html";
  });
}

// === Recuperar ===
function setupRecuperar(){
  const form = qs("#formRecuperar");
  if(!form) return;
  enableBootstrapValidation(form);
  form.addEventListener("submit", (e)=>{
    if(!form.checkValidity()) return;
    e.preventDefault();
    const email = qs("#recEmail").value.trim().toLowerCase();
    const usuarios = store.get("usuarios", []);
    const u = usuarios.find(x=>x.email===email);
    if(!u){
      alert("Si el correo existe, te enviaremos instrucciones.");
      return;
    }
    alert("Se envió un enlace de recuperación a tu correo (simulado).");
  });
}

// === Perfil ===
function setupPerfil(){
  const form = qs("#formPerfil");
  if(!form) return;
  enableBootstrapValidation(form);
  const user = store.get("sessionUser", null);
  if(!user){ window.location.href="login.html"; return; }
  qs("#pfNombre").value = user.nombre;
  qs("#pfApellido").value = user.apellido;
  qs("#pfEmail").value = user.email;
  qs("#pfDireccion").value = user.direccion ?? "";

  form.addEventListener("submit", (e)=>{
    if(!form.checkValidity()) return;
    e.preventDefault();
    const usuarios = store.get("usuarios", []);
    const idx = usuarios.findIndex(u=>u.email===user.email);
    usuarios[idx].nombre = qs("#pfNombre").value.trim();
    usuarios[idx].apellido = qs("#pfApellido").value.trim();
    usuarios[idx].direccion = qs("#pfDireccion").value.trim();
    store.set("usuarios", usuarios);
    store.set("sessionUser", usuarios[idx]);
    alert("Perfil actualizado.");
  });
}

// === Catálogo ===
function setupCatalogo(){
  const grid = qs("#gridCatalogo");
  if(!grid) return;
  const productos = store.get("productos", []);
  grid.innerHTML = productos.map(p=>`
    <div class="col-12 col-sm-6 col-lg-3">
      <div class="card h-100">
        <img src="${p.img ? `assets/img/${p.img}` : `assets/img/placeholder.png`}" class="card-img-top" alt="${p.nombre}">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title">${p.nombre}</h5>
          <p class="small text-muted mb-2">${p.categoria}</p>
          <p class="mb-3">${p.desc}</p>
          <div class="mt-auto d-grid gap-2">
            <a href="producto.html?id=${p.id}" class="btn btn-outline-secondary">Ver</a>
            <button class="btn btn-primary" data-id="${p.id}" data-action="add">Agregar</button>
          </div>
        </div>
      </div>
    </div>
  `).join("");

  grid.addEventListener("click", (e)=>{
    const btn = e.target.closest("button[data-action='add']");
    if(!btn) return;
    const id = parseInt(btn.dataset.id);
    addToCart(id, 1);
  });
}

// === Producto ===
function setupProducto(){
  const cont = qs("#productoDetalle");
  if(!cont) return;
  const params = new URLSearchParams(location.search);
  const id = parseInt(params.get("id"));
  const p = store.get("productos", []).find(x=>x.id===id);
  if(!p){ cont.innerHTML = "<p>Producto no encontrado.</p>"; return; }
  cont.innerHTML = `
    <div class="row g-4">
      <div class="col-md-5">
        <img src="${p.img ? `assets/img/${p.img}` : `assets/img/placeholder.png`}" class="img-fluid rounded" alt="${p.nombre}">
      </div>
      <div class="col-md-7">
        <h1 class="h3 fw-bold">${p.nombre}</h1>
        <p class="text-muted">${p.categoria}</p>
        <p>${p.desc}</p>
        <p class="h4">$${p.precio.toLocaleString("es-CL")}</p>
        <div class="d-flex gap-2 align-items-center">
          <input type="number" class="form-control w-auto" id="qty" min="1" value="1">
          <button class="btn btn-primary" id="btnAdd">Agregar al carrito</button>
        </div>
      </div>
    </div>
  `;
  qs("#btnAdd").addEventListener("click", ()=>{
    const qty = Math.max(1, parseInt(qs("#qty").value||"1"));
    addToCart(p.id, qty);
  });
}

// === Carrito ===
// === Carrito - persistencia robusta para file:// ===
// Guardamos una copia espejo del carrito en window.name para escenarios file://
// Esto permite mantener el carrito incluso si el navegador no comparte localStorage entre archivos locales.
function saveCartMirror() {
  try {
    const carrito = store.get("carrito", []);
    const payload = "LM_CART=" + btoa(unescape(encodeURIComponent(JSON.stringify(carrito))));
    // Mantener otros posibles contenidos en window.name, solo reemplazar/inyectar nuestra clave
    const current = typeof window.name === "string" ? window.name : "";
    if (current.includes("LM_CART=")) {
      window.name = current.replace(/LM_CART=[A-Za-z0-9+/=]*/,"") + payload;
    } else {
      window.name = (current ? current + "|" : "") + payload;
    }
  } catch (e) { /*noop*/ }
}
function restoreCartFromMirrorIfNeeded() {
  try {
    const existing = store.get("carrito", []);
    if (existing && Array.isArray(existing) && existing.length > 0) return; // ya hay carrito
    const current = typeof window.name === "string" ? window.name : "";
    const m = current.match(/LM_CART=([A-Za-z0-9+/=]+)/);
    if (m && m[1]) {
      const json = decodeURIComponent(escape(atob(m[1])));
      const parsed = JSON.parse(json);
      if (Array.isArray(parsed)) {
        store.set("carrito", parsed);
      }
    }
  } catch (e) { /*noop*/ }
}

function addToCart(productId, qty){
  const productos = store.get("productos", []);
  const p = productos.find(x=>x.id===productId);
  if(!p) return;
  const carrito = store.get("carrito", []);
  const has = carrito.find(x=>x.id===productId);
  if(has) has.cant += qty;
  else carrito.push({id:productId, cant:qty});
  store.set("carrito", carrito);
  saveCartMirror();
  alert("Producto agregado.");
}

function setupCarrito(){
  restoreCartFromMirrorIfNeeded();
  const tbody = qs("#tablaCarrito tbody");
  const totalEl = qs("#totalCarrito");
  const btnPagar = qs("#btnPagar");
  if(!tbody) return;
  const productos = store.get("productos", []);
  let carrito = store.get("carrito", []);

  function render(){
    carrito = store.get("carrito", []);
    let total = 0;
    tbody.innerHTML = carrito.map(item=>{
      const p = productos.find(x=>x.id===item.id);
      const subtotal = p.precio * item.cant;
      total += subtotal;
      return `<tr>
        <td>${p.nombre}</td>
        <td><input type="number" min="1" value="${item.cant}" class="form-control form-control-sm w-auto qty" data-id="${item.id}"></td>
        <td>$${p.precio.toLocaleString("es-CL")}</td>
        <td>$${subtotal.toLocaleString("es-CL")}</td>
        <td><button class="btn btn-sm btn-outline-danger" data-id="${item.id}" data-action="rm">Quitar</button></td>
      </tr>`;
    }).join("");
    totalEl.textContent = "$"+ total.toLocaleString("es-CL");
  }
  render();

  tbody.addEventListener("input", (e)=>{
    const input = e.target.closest(".qty");
    if(!input) return;
    const id = parseInt(input.dataset.id);
    const cant = Math.max(1, parseInt(input.value||"1"));
    const carrito = store.get("carrito", []);
    const it = carrito.find(x=>x.id===id);
    if(it){ it.cant = cant; store.set("carrito", carrito);
  saveCartMirror(); render(); }
  });

  tbody.addEventListener("click", (e)=>{
    const btn = e.target.closest("button[data-action='rm']");
    if(!btn) return;
    const id = parseInt(btn.dataset.id);
    let carrito = store.get("carrito", []);
    carrito = carrito.filter(x=>x.id!==id);
    store.set("carrito", carrito);
  saveCartMirror();
    render();
  });

  if(btnPagar){
    btnPagar.addEventListener("click", ()=>{
      const user = store.get("sessionUser", null);
      if(!user){ alert("Debes iniciar sesión para pagar."); return; }
      const carrito = store.get("carrito", []);
      if(carrito.length===0){ alert("Tu carrito está vacío."); return; }
      const productos = store.get("productos", []);
      const monto = carrito.reduce((acc, it)=>{
        const p = productos.find(x=>x.id===it.id);
        return acc + (p.precio * it.cant);
      }, 0);
      const ordenes = store.get("ordenes", []);
      ordenes.push({id: ordenes.length+1, fecha: new Date().toISOString(), monto, estado:"Pagada"});
      store.set("ordenes", ordenes);
      store.set("carrito", []);
      saveCartMirror();
      alert("Pago simulado exitoso. Gracias por tu compra.");
      window.location.href = "ordenes.html";
    });
  }
}

// === Inventario (admin) ===
function requireAdmin(){
  const user = store.get("sessionUser", null);
  if(!user || user.rol!=="admin"){ window.location.href="login.html"; }
}

function setupInventario(){
  const tableBody = qs("#tablaInventario tbody");
  if(!tableBody) return;
  requireAdmin();
  const form = qs("#formProducto");
  enableBootstrapValidation(form);

  function render(){
    const productos = store.get("productos", []);
    tableBody.innerHTML = productos.map((p, i)=>`
      <tr>
        <td>${p.nombre}</td>
        <td>$${p.precio.toLocaleString("es-CL")}</td>
        <td>${p.stock}</td>
        <td>${p.categoria}</td>
        <td><button class="btn btn-sm btn-outline-danger" data-index="${i}" data-action="del">Eliminar</button></td>
      </tr>
    `).join("");
  }
  render();

  form.addEventListener("submit", (e)=>{
    if(!form.checkValidity()) return;
    e.preventDefault();
    const pNombre = qs("#pNombre").value.trim();
    const pPrecio = parseInt(qs("#pPrecio").value);
    const pStock = parseInt(qs("#pStock").value);
    const pCat = qs("#pCategoria").value.trim();
    const productos = store.get("productos", []);
    const nextId = (productos.reduce((m, x)=>Math.max(m, x.id), 0) || 0) + 1;
    productos.push({id:nextId, nombre:pNombre, precio:pPrecio, stock:pStock, categoria:pCat, desc:"", img:""});
    store.set("productos", productos);
    form.reset();
    form.classList.remove("was-validated");
    render();
  });

  tableBody.addEventListener("click", (e)=>{
    const btn = e.target.closest("button[data-action='del']");
    if(!btn) return;
    const idx = parseInt(btn.dataset.index);
    const productos = store.get("productos", []);
    productos.splice(idx,1);
    store.set("productos", productos);
    render();
  });
}

// === Órdenes ===
function setupOrdenes(){
  const tbody = qs("#tablaOrdenes tbody");
  if(!tbody) return;
  const user = store.get("sessionUser", null);
  if(!user){ window.location.href="login.html"; return; }
  const ordenes = store.get("ordenes", []);
  tbody.innerHTML = ordenes.map(o=>`
    <tr>
      <td>${o.id}</td>
      <td>${new Date(o.fecha).toLocaleString("es-CL")}</td>
      <td>$${o.monto.toLocaleString("es-CL")}</td>
      <td><span class="badge text-bg-success">${o.estado}</span></td>
    </tr>
  `).join("");
}

// === Inicio ===
document.addEventListener("DOMContentLoaded", ()=>{
  renderAuthArea();
  setupRegistro();
  setupLogin();
  setupRecuperar();
  setupPerfil();
  setupCatalogo();
  setupProducto();
  setupCarrito();
  setupInventario();
  setupOrdenes();
});
