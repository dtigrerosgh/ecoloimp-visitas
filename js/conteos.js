// ===== CONTEO ECOLOIMP - v149 LIMPIO =====
// 1. Cliente -> 2. Filtra DB.impresoras -> 3. Tabla -> 4. Tocas fila -> 5. Form -> 6. Guardar

let conteoImpresoraSel = null;
let conteoImpresorasActual = [];

function conteoFechaLocal() {
  const h = new Date();
  return h.getFullYear() + '-' + String(h.getMonth() + 1).padStart(2, '0') + '-' + String(h.getDate()).padStart(2, '0');
}
function norm(s) { return String(s || '').trim().toUpperCase().replace(/\s+/g, '').replace(/-/g, ''); }

// ---------- 1. CLIENTES ----------
function conteoCargarClientes() {
  const sel = document.getElementById('cCliente');
  if (!sel) return;
  if (typeof DB === 'undefined' || !DB.clientes || !DB.clientes.length) {
    const i = document.getElementById('cInfoCliente');
    if (i) i.textContent = '⏳ Cargando clientes...';
    setTimeout(conteoCargarClientes, 800);
    return;
  }
  if (sel.options.length > 1) return;
  sel.innerHTML = '<option value="">-- Seleccione Cliente --</option>';
  DB.clientes.forEach(c => {
    const codigo = String(c.codigo || c.id || '').trim();
    const nombre = c.nombre || c.razonSocial || codigo;
    if (!codigo) return;
    const opt = document.createElement('option');
    opt.value = codigo;
    opt.textContent = nombre + ' (' + codigo + ')';
    opt.dataset.nombre = nombre;
    sel.appendChild(opt);
  });
  const info = document.getElementById('cInfoCliente');
  if (info) info.textContent = '✅ ' + DB.clientes.length + ' clientes cargados';
  const f = document.getElementById('cFecha');
  if (f && !f.value) f.value = conteoFechaLocal();
}

// ---------- TÉCNICOS ----------
function conteoCargarTecnicos() {
  const sel = document.getElementById('cTecnico');
  const info = document.getElementById('cInfoTecnicos');
  if (!sel) return;
  if (typeof DB === 'undefined' || !DB.tecnicos || !DB.tecnicos.length) {
    if (info) info.textContent = '⏳ Esperando DB.tecnicos...';
    return;
  }
  if (sel.options.length > 1) return;
  sel.innerHTML = '<option value="">-- Seleccione Técnico --</option>';
  DB.tecnicos.forEach(t => {
    let codigo = '', nombre = '';
    if (typeof t === 'string') { nombre = t.trim(); }
    else { codigo = String(t.codigo || '').trim(); nombre = String(t.nombre || '').trim(); }
    if (!nombre) return;
    const opt = document.createElement('option');
    opt.value = codigo || nombre;
    opt.textContent = codigo ? codigo + ' - ' + nombre : nombre;
    sel.appendChild(opt);
  });
  if (info) info.textContent = '✅ ' + (sel.options.length - 1) + ' técnicos cargados';
}

// ---------- 2. TABLA IMPRESORAS ----------
function conteoCargarImpresoras() {
  const esPorUserAgent = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  const ancho = window.innerWidth || document.documentElement.clientWidth || 9999;
  const esCelular = esPorUserAgent || ancho <= 768;

  const sel = document.getElementById('cCliente');
  const codigo = sel ? sel.value.trim() : '';
  const tbody = document.getElementById('listaImpresorasConteo');
  const thead = document.getElementById('theadImpresorasConteo');
  const infoImp = document.getElementById('cInfoImpresoras');
  const form = document.getElementById('formConteo');
  if (form) form.style.display = 'none';
  conteoImpresoraSel = null;

  if (!codigo) {
    if (thead) thead.innerHTML = '';
    if (tbody) tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#94a3b8;padding:16px">Selecciona un cliente para ver sus impresoras</td></tr>';
    if (infoImp) infoImp.textContent = '';
    return;
  }
  if (typeof DB === 'undefined' || !DB.impresoras || !DB.impresoras.length) {
    if (tbody) tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:16px">⏳ Cargando impresoras...</td></tr>';
    setTimeout(conteoCargarImpresoras, 800);
    return;
  }
  if (infoImp) infoImp.textContent = '🔍 Buscando impresoras de ' + codigo + '...';

  const codigoU = norm(codigo);
  let lista = DB.impresoras.filter(imp => norm(imp.cliente) === codigoU || norm(imp.codigoCliente) === codigoU || norm(imp.codCliente) === codigoU);
  if (!lista.length) lista = DB.impresoras.filter(imp => norm(imp.cliente).includes(codigoU) || codigoU.includes(norm(imp.cliente)));

  conteoImpresorasActual = lista;
  if (infoImp) infoImp.textContent = lista.length ? '✅ ' + lista.length + ' impresoras encontradas' : '⚠️ Sin impresoras';
  if (!lista.length) {
    if (thead) thead.innerHTML = '';
    if (tbody) tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#ef4444;padding:16px;font-weight:700">⚠️ Este cliente no tiene impresoras</td></tr>';
    return;
  }

  if (thead) {
    if (esCelular) thead.innerHTML = '<tr><th style="text-align:center">👆</th><th>🔢 SERIE</th><th>🖨️ MODELO</th><th style="text-align:center">✅</th></tr>';
    else thead.innerHTML = '<tr><th style="text-align:center">✅ HECHA</th><th>🖨️ MODELO</th><th>🔢 SERIE</th><th>🏢 SUCURSAL</th><th>📂 ÁREA</th><th>📍 UBICACIÓN</th><th style="text-align:center">👆 SELECCIONAR</th></tr>';
  }

  tbody.innerHTML = '';
  lista.forEach((imp, idx) => {
    const serie = String(imp.serie || imp.serial || imp.numeroSerie || imp.id || '').trim();
    const modelo = imp.modelo || imp.marca || imp.equipo || 'Impresora';
    const sucursal = imp.sucursal || imp.suc || '-';
    const area = imp.area || imp.departamento || imp.depto || '-';
    const ubic = imp.ubicacion || imp.ubic || '-';
    const ya = conteoBuscarGuardado(codigo, serie);
    const badgeHecha = ya
      ? '<span style="background:#dcfce7;color:#166534;border:1px solid #86efac;padding:4px 10px;border-radius:20px;font-size:11px;font-weight:900;white-space:nowrap">✅ HECHA</span>'
      : '<span style="background:#fef3c7;color:#92400e;border:1px solid #fde68a;padding:4px 10px;border-radius:20px;font-size:11px;font-weight:900;white-space:nowrap">⏳ PENDIENTE</span>';
    const iconoHecha = ya ? '✅' : '⏳';

    const tr = document.createElement('tr');
    tr.className = ya ? 'tiene-conteo' : '';
    tr.dataset.serie = serie; // ✅ AHORA SÍ, antes faltaba
    tr.style.cssText = 'cursor:pointer;background:' + (ya ? '#f0fdf4' : (idx % 2 === 0 ? '#fff' : '#f8fafc'));
    tr.onclick = () => conteoSeleccionarImpresora(serie);

    if (esCelular) {
      tr.innerHTML =
        '<td style="text-align:center"><button type="button" class="btn-sel-impresora ' + (ya ? 'modificar' : '') + '" onclick="event.stopPropagation();conteoSeleccionarImpresora(\'' + serie.replace(/'/g, "\\'") + '\')">' + (ya ? '✏️ MODIFICAR' : '📝 SELECCIONAR') + '</button></td>' +
        '<td><b style="color:#18A957;font-size:16px;white-space:nowrap">' + serie + '</b></td>' +
        '<td style="font-weight:700;font-size:13px">' + modelo + '</td>' +
        '<td style="text-align:center;font-size:18px">' + iconoHecha + '</td>';
    } else {
      tr.innerHTML =
        '<td style="text-align:center">' + badgeHecha + '</td>' +
        '<td style="font-weight:800;color:#0f172a;white-space:nowrap">' + modelo + '</td>' +
        '<td><b style="color:#18A957;white-space:nowrap">' + serie + '</b></td>' +
        '<td style="color:#334155;white-space:nowrap">' + sucursal + '</td>' +
        '<td style="color:#334155;white-space:nowrap">' + area + '</td>' +
        '<td style="color:#64748b;white-space:nowrap">' + ubic + '</td>' +
        '<td style="text-align:center"><button type="button" class="btn-sel-impresora ' + (ya ? 'modificar' : '') + '" onclick="event.stopPropagation();conteoSeleccionarImpresora(\'' + serie.replace(/'/g, "\\'") + '\')">' + (ya ? '✏️ MODIFICAR' : '📝 INGRESAR CONTEO') + '</button></td>';
    }
    tbody.appendChild(tr);
  });
}

// ✅ UN SOLO FORZAR, NO DOS
function conteoForzarCargar() { conteoCargarImpresoras(); }

// ---------- 3. SELECCIONAR ----------
function conteoSeleccionarImpresora(serie) {
  const codigo = document.getElementById('cCliente')?.value.trim() || '';
  if (!codigo) { alert('Primero selecciona un cliente.'); return; }
  conteoImpresoraSel = String(serie).trim();
  document.querySelectorAll('#listaImpresorasConteo tr').forEach((tr, idx) => {
    tr.style.background = idx % 2 === 0 ? '#fff' : '#f8fafc';
    tr.style.outline = 'none';
  });
  const fila = document.querySelector('#listaImpresorasConteo tr[data-serie="' + CSS.escape(conteoImpresoraSel) + '"]');
  if (fila) { fila.style.background = '#f0fdf4'; fila.style.outline = '2px solid #18A957'; }
  const imp = conteoImpresorasActual.find(i => String(i.serie || i.serial || i.id || '') === conteoImpresoraSel) || {};
  const modelo = imp.modelo || imp.marca || 'Impresora';
  const cab = document.getElementById('cImpresoraSel');
  if (cab) cab.textContent = '🖨️ ' + modelo + ' | Serie: ' + conteoImpresoraSel + ' | ' + codigo;
  const form = document.getElementById('formConteo');
  if (form) form.style.display = 'block';
  const ya = conteoBuscarGuardado(codigo, conteoImpresoraSel);
  document.getElementById('cNegro').value = ya ? ya.negro : '';
  document.getElementById('cColor').value = ya ? ya.color : '';
  document.getElementById('cEscaneo').value = ya ? ya.escaneo : '';
  document.getElementById('cA3').value = ya ? ya.a3 : '';
  document.getElementById('cObs').value = ya ? (ya.obs || '') : '';
  const f = document.getElementById('cFecha');
  if (f && !f.value) f.value = conteoFechaLocal();
  const btnGuardar = document.querySelector('#formConteo button');
  if (btnGuardar) {
    btnGuardar.textContent = ya ? '✏️ Actualizar Conteo' : '💾 Guardar Conteo';
    btnGuardar.style.background = ya ? '#f59e0b' : '#18A957';
  }
  document.getElementById('cNegro')?.focus();
  if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function conteoGetKey(codigo) {
  const user = (typeof getUsuarioActual === 'function' ? getUsuarioActual() : 'tecnico') || 'tecnico';
  return 'conteos_' + user + '_' + codigo;
}
function conteoGetLista(codigo) {
  try { return JSON.parse(localStorage.getItem(conteoGetKey(codigo)) || '[]'); } catch (e) { return []; }
}
function conteoBuscarGuardado(codigo, serie) {
  const fecha = document.getElementById('cFecha')?.value || conteoFechaLocal();
  const lista = conteoGetLista(codigo);
  return lista.find(c => String(c.serie) === String(serie) && String(c.fecha) === String(fecha)) || null;
}

// ---------- 4. GUARDAR ----------
function conteoGuardar() {
  const codigo = document.getElementById('cCliente')?.value.trim() || '';
  if (!codigo) { alert('Selecciona un cliente.'); return; }
  if (!conteoImpresoraSel) { alert('Toca una impresora de la tabla.'); return; }
  const negro = parseInt(document.getElementById('cNegro')?.value || '0', 10) || 0;
  const color = parseInt(document.getElementById('cColor')?.value || '0', 10) || 0;
  const escaneo = parseInt(document.getElementById('cEscaneo')?.value || '0', 10) || 0;
  const a3 = parseInt(document.getElementById('cA3')?.value || '0', 10) || 0;
  const fecha = document.getElementById('cFecha')?.value || conteoFechaLocal();
  const obs = document.getElementById('cObs')?.value.trim() || '';
  if (negro === 0 && color === 0 && escaneo === 0 && a3 === 0) { alert('Ingresa al menos un conteo.'); return; }
  const sel = document.getElementById('cCliente');
  const nombreCliente = sel.selectedIndex >= 0 ? (sel.options[sel.selectedIndex].dataset.nombre || '') : '';
  const key = conteoGetKey(codigo);
  let lista = conteoGetLista(codigo);
  const idxExistente = lista.findIndex(c => String(c.serie) === String(conteoImpresoraSel) && String(c.fecha) === String(fecha));
  const esActualizacion = idxExistente !== -1;
  const registro = { cliente: codigo, clienteNombre: nombreCliente, serie: conteoImpresoraSel, negro, color, escaneo, a3, fecha, obs, creado: new Date().toISOString() };
  if (esActualizacion) lista[idxExistente] = registro; else lista.push(registro);
  localStorage.setItem(key, JSON.stringify(lista));
  ['cNegro', 'cColor', 'cEscaneo', 'cA3', 'cObs'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
  if (typeof mostrarModalDinamico === 'function') {
    mostrarModalDinamico((esActualizacion ? '✏️ Conteo Actualizado' : '✅ Conteo Guardado') + ' | ' + codigo + ' - ' + conteoImpresoraSel, 'Negro: <b>' + negro + '</b> • Color: <b>' + color + '</b> • Escaneo: <b>' + escaneo + '</b> • A3: <b>' + a3 + '</b><br>Fecha: <b>' + fecha + '</b>', esActualizacion ? '#f59e0b' : '#18A957');
  } else { alert(esActualizacion ? 'Actualizado' : 'Guardado ' + conteoImpresoraSel); }
  conteoMostrarGuardados();
  conteoCargarImpresoras();
}

function conteoMostrarGuardados() {
  const div = document.getElementById('listaConteosGuardados');
  if (!div) return;
  const codigo = document.getElementById('cCliente')?.value.trim() || '';
  if (!codigo) { div.innerHTML = ''; return; }
  const key = 'conteos_' + (typeof getUsuarioActual === 'function' ? getUsuarioActual() : 'tecnico') + '_' + codigo;
  let lista = [];
  try { lista = JSON.parse(localStorage.getItem(key) || '[]'); } catch (e) { lista = []; }
  if (!lista.length) { div.innerHTML = '<div style="text-align:center;color:#94a3b8;font-size:13px;padding:10px">Sin conteos guardados para este cliente</div>'; return; }
  div.innerHTML = '<div style="font-weight:800;font-size:13px;margin-bottom:6px">📋 Conteos guardados (' + lista.length + ')</div>';
  lista.slice().reverse().forEach(c => {
    const item = document.createElement('div');
    item.style.cssText = 'background:#fff;border:1px solid #e2e8f0;border-left:4px solid #18A957;border-radius:10px;padding:10px;font-size:13px';
    item.innerHTML = '<b>' + c.serie + '</b> • ' + c.fecha + '<br>⚫ ' + c.negro + ' • 🎨 ' + c.color + ' • 📄 ' + c.escaneo + ' • 📐 ' + c.a3 + (c.obs ? '<br>📝 ' + c.obs : '');
    div.appendChild(item);
  });
}

// ---------- INICIO - UN SOLO LISTENER, UN SOLO POLLING ----------
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(conteoCargarClientes, 300);
  setTimeout(conteoCargarTecnicos, 300);
});
document.addEventListener('change', (e) => {
  if (e.target && e.target.id === 'cCliente') conteoCargarImpresoras();
}, true);
document.addEventListener('blur', (e) => {
  if (e.target && e.target.id === 'cCliente') setTimeout(conteoCargarImpresoras, 200);
}, true);
setInterval(() => {
  const pg = document.getElementById('pg-conteo');
  const sel = document.getElementById('cCliente');
  const tbody = document.getElementById('listaImpresorasConteo');
  if (!pg || !sel || !tbody) return;
  const visible = pg.offsetParent !== null || getComputedStyle(pg).display !== 'none';
  if (!visible) return;
  if (sel.options.length <= 1) { conteoCargarClientes(); return; }
  const textoTabla = tbody.innerText || '';
  const tablaVacia = textoTabla.includes('Selecciona un cliente') || textoTabla.includes('Cargando impresoras') || tbody.children.length === 0;
  if (sel.value && tablaVacia) conteoCargarImpresoras();
  const selTec = document.getElementById('cTecnico');
  if (selTec && selTec.options.length <= 1) conteoCargarTecnicos();
}, 1000);

window.conteoCargarClientes = conteoCargarClientes;
window.conteoCargarTecnicos = conteoCargarTecnicos;
window.conteoCargarImpresoras = conteoCargarImpresoras;
window.conteoForzarCargar = conteoForzarCargar;
window.conteoSeleccionarImpresora = conteoSeleccionarImpresora;
window.conteoGuardar = conteoGuardar;
window.conteoGuardarConteo = conteoGuardar;
window.conteoFechaLocal = conteoFechaLocal;
