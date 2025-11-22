const CATALOGO = [
  { id: "lenovo-e16", nombre: "Lenovo ThinkPad E16 2da Gen", precio: 1570000 },
  { id: "macbook-air-m1", nombre: "MacBook Air M1 13\" 256GB", precio: 1800000 },
  { id: "iphone-17-pro-max", nombre: "iPhone 17 Pro Max 512GB", precio: 1400000 },
  { id: "samsung-s26", nombre: "Samsung Galaxy S26 OLED", precio: 1200000 }
];

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const productoSelect = $("#productoSelect");
const cantidadInput = $("#cantidadInput");
const agregarBtn = $("#agregarBtn");
const carritoBody = $("#carritoBody");
const totalBrutoEl = $("#totalBruto");
const descuentoEl = $("#descuento");
const totalFinalEl = $("#totalFinal");
const mensajePromoEl = $("#mensajePromo");
const vaciarBtn = $("#vaciarBtn");

let carrito = []; // {id, nombre, precio, cantidad}

function formatoARS(n) {
  return n.toLocaleString("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
}

function cargarCatalogo() {
  productoSelect.innerHTML = CATALOGO.map(
    p => `<option value="${p.id}">${p.nombre} — ${formatoARS(p.precio)}</option>`
  ).join("");
}

function agregarItem() {
  const id = productoSelect.value;
  const prod = CATALOGO.find(p => p.id === id);
  const cant = Math.max(1, parseInt(cantidadInput.value || "1", 10));

  const existente = carrito.find(i => i.id === id);
  if (existente) {
    existente.cantidad += cant;
  } else {
    carrito.push({ id: prod.id, nombre: prod.nombre, precio: prod.precio, cantidad: cant });
  }
  render();
}

function quitarItem(id) {
  carrito = carrito.filter(i => i.id !== id);
  render();
}

function totalSinDescuento() {
  return carrito.reduce((acc, i) => acc + i.precio * i.cantidad, 0);
}

/**
 * Cálculo de descuentos según promo seleccionada:
 * - B50: 50% en el segundo (por cada par del MISMO producto).
 * - 3x2: cada 3 unidades del MISMO producto, se pagan 2.
 * - 10OFF30000: si total bruto > 30.000, aplica 10% al total.
 */
function calcularDescuento(tipo) {
  let desc = 0;

  if (tipo === "B50") {
    // Por cada par del mismo producto, el 2° va al 50%
    carrito.forEach(i => {
      const pares = Math.floor(i.cantidad / 2);
      desc += pares * (i.precio * 0.5);
    });
    mensajePromoEl.textContent = "Aplicada Promo A: 50% en el segundo producto (por pares del mismo ítem).";
  }

  else if (tipo === "3x2") {
    carrito.forEach(i => {
      const trios = Math.floor(i.cantidad / 3);
      desc += trios * i.precio; // 1 gratis por cada 3 (del mismo ítem)
    });
    mensajePromoEl.textContent = "Aplicada Promo B: 3x2 (cada 3 del mismo producto, pagás 2).";
  }

  else if (tipo === "10OFF3000000") {
  const bruto = totalSinDescuento();
  if (bruto > 3000000) {
    desc = bruto * 0.10;
    mensajePromoEl.textContent = "Aplicada Promo C: 10% OFF por superar $3.000.000.";
  } else {
    mensajePromoEl.textContent = "Para activar 10% OFF, superá los $3.000.000.";
  }
}

  return Math.floor(desc);
}

function render() {
  // Cuerpo de la tabla
  carritoBody.innerHTML = carrito.map(i => `
    <tr>
      <td>${i.nombre}</td>
      <td>${formatoARS(i.precio)}</td>
      <td>
        <input type="number" min="1" value="${i.cantidad}" data-id="${i.id}" class="cant-input"/>
      </td>
      <td>${formatoARS(i.precio * i.cantidad)}</td>
      <td><button class="btn btn-mini" data-del="${i.id}">Quitar</button></td>
    </tr>
  `).join("");

  // Eventos de cantidad y quitar
  $$("#carritoBody .cant-input").forEach(inp => {
    inp.addEventListener("change", e => {
      const id = e.target.getAttribute("data-id");
      const val = Math.max(1, parseInt(e.target.value || "1", 10));
      const item = carrito.find(x => x.id === id);
      if (item) {
        item.cantidad = val;
        render();
      }
    });
  });

  $$("#carritoBody [data-del]").forEach(btn => {
    btn.addEventListener("click", e => {
      const id = e.target.getAttribute("data-del");
      quitarItem(id);
    });
  });

  // Totales
  const bruto = totalSinDescuento();
  const promo = document.querySelector('input[name="promo"]:checked')?.value || "B50";
  const desc = calcularDescuento(promo);
  const final = Math.max(0, bruto - desc);

  totalBrutoEl.textContent = formatoARS(bruto);
  descuentoEl.textContent = "-" + formatoARS(desc);
  totalFinalEl.textContent = formatoARS(final);
}

function vaciar() {
  carrito = [];
  mensajePromoEl.textContent = "Carrito vacío. Elegí productos y aplicá una promo";
  render();
}

function init() {
  cargarCatalogo();
  agregarBtn.addEventListener("click", agregarItem);
  vaciarBtn.addEventListener("click", vaciar);
  document.querySelectorAll('input[name="promo"]').forEach(r => r.addEventListener("change", render));
  render();
}

document.addEventListener("DOMContentLoaded", init);