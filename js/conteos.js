// ===== CONTEO ECOLOIMP - v102 =====
// 1. Cliente -> 2. Filtra DB.impresoras -> 3. Tabla -> 4. Tocas fila -> 5. Form conteo -> 6. Guardar

let conteoImpresoraSel = null;
let conteoImpresorasActual = [];

// ---------- INICIO ----------
// FECHA v120 - al entrar a Conteo pone hoy, dentro se puede cambiar
let conteoEstabaVisible = false;

function conteoFechaLocal() {
  const hoy = new Date();
  return hoy.getFullYear() + '-' + String(hoy.getMonth()+1).padStart(2,'0') + '-' + String(hoy.getDate()).padStart(2,'0');
}
function conteoPonerFechaHoy() {
  const f = document.getElementById('cFecha');
  if (!f) return;
  f.value = conteoFechaLocal();
  console.log('✅ FECHA:', f.value);
}
window.conteoPonerFechaHoy = conteoPonerFechaHoy;

// Si está vacío, lo llena solo cada segundo, no importa si detecta la página o no
setInterval(() => {
  const f = document.getElementById('cFecha');
  if (f && !f.value) f.value = conteoFechaLocal();
}, 1000);

function conteoPonerFechaHoy() {
  const f = document.getElementById('cFecha');
  if (!f) return;
  const hoy = new Date();
  const fecha = hoy.getFullYear() + '-' + String(hoy.getMonth()+1).padStart(2,'0') + '-' + String(hoy.getDate()).padStart(2,'0');
  f.value = fecha;
  console.log('FECHA CONTEO:', fecha, 'tag:', f.tagName);
}

// Al cargar la página, por si ya estás en Conteo
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(conteoPonerFechaHoy, 300);
});

// Al tocar Conteo en el menú
document.addEventListener('click', (e) => {
  if (e.target && e.target.closest && e.target.closest('[data-pg="conteo"]')) {
    setTimeout(conteoPonerFechaHoy, 200);
  }
  // Si tu menú no usa data-pg, esto lo cubre: cualquier click dentro de pg-conteo y fecha vacía -> pone hoy
  if (e.target && e.target.closest && e.target.closest('#pg-conteo')) {
    const f = document.getElementById('cFecha');
    if (f && !f.value) conteoPonerFechaHoy();
  }
});

// Detector de entrada + si está vacío pone hoy
setInterval(() => {
  const pg = document.getElementById('pg-conteo');
  if (!pg) return;
  const visible = pg.offsetParent !== null || getComputedStyle(pg).display !== 'none';
  const f = document.getElementById('cFecha');
  if (visible && !conteoEstabaVisible) conteoPonerFechaHoy(); // acaba de entrar
  if (visible && f && !f.value) conteoPonerFechaHoy(); // está vacío
  conteoEstabaVisible = visible;
}, 500);

document.addEventListener('DOMContentLoaded', () => {
  conteoPonerFechaHoy();
  // Por si DB tarda, intenta de nuevo 1 seg después, pero sin borrar si ya la cambió
  setTimeout(conteoPonerFechaHoy, 1000);
});


document.addEventListener('DOMContentLoaded', () => setTimeout(conteoCargarClientes, 300));
setInterval(() => {
  const pg = document.getElementById('pg-conteo');
  const sel = document.getElementById('cCliente');
  if (!pg || !sel) return;
  const visible = pg.offsetParent !== null || getComputedStyle(pg).display !== 'none';
  if (visible && sel.options.length <= 1) conteoCargarClientes();
}, 1000);
document.addEventListener('change', (e) => {
  if (e.target && e.target.id === 'cCliente') conteoCargarImpresoras();
});

document.addEventListener('DOMContentLoaded', () => {
  // Intenta cada 500ms hasta que DB.tecnicos tenga datos
  const esperarTecnicos = setInterval(() => {
    if (typeof DB !== 'undefined' && DB.tecnicos && DB.tecnicos.length) {
      conteoCargarTecnicos();
      clearInterval(esperarTecnicos);
    }
  }, 500);
  // Por si DB nunca llega, deja de intentar a los 10 seg
  setTimeout(() => clearInterval(esperarTecnicos), 10000);

  setTimeout(conteoCargarClientes, 300);
});

// ---------- 1. CLIENTES ----------
function conteoCargarClientes() {
  const sel = document.getElementById('cCliente');
  if (!sel) return;
  if (typeof DB === 'undefined' || !DB.clientes || !DB.clientes.length) {
    document.getElementById('cInfoCliente').textContent = '⏳ Cargando clientes...';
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
  document.getElementById('cInfoCliente').textContent = '✅ ' + DB.clientes.length + ' clientes cargados';
  const f = document.getElementById('cFecha');
  if (f && !f.value) f.value = new Date().toISOString().slice(0, 10);
}

// TÉCNICO SE CARGA DE DB.tecnicos - solo de ahí
// TÉCNICO DE DB.tecnicos - formato: 014 - Aaron Rugel
function conteoCargarTecnicos() {
  const sel = document.getElementById('cTecnico');
  const info = document.getElementById('cInfoTecnicos');
  if (!sel) return;

  // Si DB aún no llegó, no borres nada, solo avisa y espera
  if (typeof DB === 'undefined' || !DB.tecnicos || !DB.tecnicos.length) {
    if (info) info.textContent = '⏳ Esperando DB.tecnicos... toca ↻ de nuevo';
    return;
  }

  // Si ya tiene más de 1 opción, no lo vuelvas a cargar para no duplicar
  if (sel.options.length > 1) {
    if (info) info.textContent = '✅ ' + (sel.options.length - 1) + ' técnicos cargados de DB.tecnicos';
    return;
  }

  const valorActual = sel.value;
  sel.innerHTML = '<option value="">-- Seleccione Técnico --</option>';

  DB.tecnicos.forEach(t => {
    let codigo = '', nombre = '';
    if (typeof t === 'string') {
      nombre = t.trim();
      codigo = '';
    } else {
      // Tu formato es: { codigo:"014", nombre:"Aaron Rugel" } o { codigo:"015", nombre:"Cesar Reyes", ... }
      codigo = String(t.codigo || '').trim();
      nombre = String(t.nombre || '').trim();
    }
    if (!nombre) return;
    const opt = document.createElement('option');
    // Valor = código (014) para que la memoria sea conteos_014_CLIENTE
    opt.value = codigo || nombre;
    // Texto = "014 - Aaron Rugel" como en tu PC
    opt.textContent = codigo ? codigo + ' - ' + nombre : nombre;
    sel.appendChild(opt);
  });

  if (valorActual && sel.querySelector('option[value="' + CSS.escape(valorActual) + '"]')) sel.value = valorActual;
  if (info) info.textContent = '✅ ' + (sel.options.length - 1) + ' técnicos cargados de DB.tecnicos';
}
window.conteoCargarTecnicos = conteoCargarTecnicos;

// CADA VEZ QUE ENTRAS A LA PÁGINA DE CONTEO, CARGA TÉCNICOS
document.addEventListener('click', (e) => {
  // Si tocas el botón de menú Conteo o el select, intenta cargar
  if (e.target && (e.target.closest && e.target.closest('[data-pg="conteo"]'))) {
    setTimeout(conteoCargarTecnicos, 300);
    setTimeout(conteoCargarTecnicos, 1000);
    setTimeout(conteoCargarTecnicos, 2500);
  }
});

// POLLING SIN LÍMITE - hasta que DB.tecnicos llegue, no se detiene a los 10 seg
setInterval(() => {
  const pg = document.getElementById('pg-conteo');
  if (!pg) return;
  const visible = pg.offsetParent !== null || getComputedStyle(pg).display !== 'none';
  if (!visible) return;
  // Si el select DENTRO de pg-conteo está vacío, carga
  const selConteo = pg.querySelector('#cTecnico');
  if (selConteo && selConteo.options.length <= 1) conteoCargarTecnicos();
  const selCliente = pg.querySelector('#cCliente');
  if (selCliente && selCliente.options.length <= 1) conteoCargarClientes();
}, 1000);

// ---------- 2. AL SELECCIONAR CLIENTE -> FILTRAR SUS IMPRESORAS DESDE DB.impresoras Y PRESENTAR EN TABLA ----------
function conteoCargarImpresoras() {
  // CORREGIDO: ancho sí está definido ahora
  const esPorUserAgent = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
  const ancho = window.innerWidth || document.documentElement.clientWidth || 9999;
  const esCelular = esPorUserAgent || ancho <= 768;

  const sel = document.getElementById('cCliente');
  const codigo = sel ? sel.value.trim() : '';
  const tbody = document.getElementById('listaImpresorasConteo');
  const thead = document.querySelector('#tablaImpresorasConteo thead');
  const infoImp = document.getElementById('cInfoImpresoras');
  const form = document.getElementById('formConteo');
  if (form) form.style.display = 'none';
  conteoImpresoraSel = null;

  if (infoImp) infoImp.textContent = '🔍 Buscando impresoras de ' + codigo + '...';

  if (!codigo) {
    if (tbody) tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#94a3b8;padding:16px">Selecciona un cliente para ver sus impresoras</td></tr>';
    if (infoImp) infoImp.textContent = '';
    return;
  }

  if (typeof DB === 'undefined' || !DB.impresoras || !DB.impresoras.length) {
    if (tbody) tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#94a3b8;padding:16px">⏳ Cargando impresoras...</td></tr>';
    setTimeout(conteoCargarImpresoras, 800);
    return;
  }

  // FILTRO - solo las impresoras de ese cliente
  const codigoU = codigo.toUpperCase();
  const lista = DB.impresoras.filter(imp => {
    const cli = String(imp.cliente || '').trim().toUpperCase();
    return cli === codigoU;
  });

  conteoImpresorasActual = lista;
  if (infoImp) infoImp.textContent = lista.length ? '✅ ' + lista.length + ' impresoras encontradas' : '⚠️ Sin impresoras';

  if (!lista.length) {
    if (tbody) tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#ef4444;padding:16px;font-weight:700">⚠️ Este cliente no tiene impresoras en DB.impresoras</td></tr>';
    return;
  }

  // --- CABECERA SEGÚN DISPOSITIVO ---
  if (thead) {
    if (esCelular) {
      thead.innerHTML = '<tr style="background:#18A957;color:#fff"><th style="padding:10px 8px;text-align:left">🔢 SERIE</th><th style="padding:10px 8px;text-align:center">➡️</th></tr>';
    } else {
      thead.innerHTML = '<tr style="background:#18A957;color:#fff"><th style="padding:10px 8px;text-align:left">🖨️ MODELO</th><th style="padding:10px 8px;text-align:left">🔢 SERIE</th><th style="padding:10px 8px;text-align:left">📍 UBICACIÓN</th><th style="padding:10px 8px;text-align:center">➡️</th></tr>';
    }
  }

  // --- FILAS SEGÚN DISPOSITIVO ---
tbody.innerHTML = '';
  lista.forEach((imp, idx) => {
    const serie = String(imp.serie || imp.serial || imp.numeroSerie || imp.id || '').trim();
    const modelo = imp.modelo || imp.marca || imp.equipo || 'Impresora';
    const ubic = imp.ubicacion || imp.area || imp.sucursal || '-';

    // ¿YA TIENE CONTEO INGRESADO? - revisa memoria
    const ya = conteoBuscarGuardado(codigo, serie);
    const badge = ya
      ? '<div style="display:inline-block;background:#dcfce7;color:#166534;border:1px solid #86efac;padding:2px 8px;border-radius:20px;font-size:11px;font-weight:900;margin-top:4px"> ✅ </div>'
      : '<div style="display:inline-block;background:#fef3c7;color:#92400e;border:1px solid #fde68a;padding:2px 8px;border-radius:20px;font-size:11px;font-weight:900;margin-top:4px"> ⏳ </div>';
    const btnTexto = ya ? '✏️ MODIFICAR' : '📝 INGRESAR CONTEO';
    const btnColor = ya ? '#f59e0b' : '#18A957';

    const tr = document.createElement('tr');
    // Si ya tiene conteo, fila en verde clarito para que se vea de una
    tr.style.cssText = 'border-bottom:1px solid #e2e8f0;cursor:pointer;background:' + (ya ? '#f0fdf4' : (idx % 2 === 0 ? '#fff' : '#f8fafc'));
    tr.dataset.serie = serie;
    tr.onclick = () => conteoSeleccionarImpresora(serie);

    if (esCelular) {
      // CELULAR: SERIE + estado + botón
      tr.innerHTML =
        '<td style="padding:14px 8px;white-space:nowrap"><b style="color:#18A957;font-size:17px">' + serie + '</b><br>' + badge + '</td>' +
        '<td style="padding:10px 8px;text-align:center"><span style="background:' + btnColor + ';color:#fff;padding:10px 16px;border-radius:10px;display:inline-block;font-weight:900;font-size:13px;white-space:nowrap">' + btnTexto + '</span></td>';
    } else {
      // PC: tabla completa + estado
      tr.innerHTML =
        '<td style="padding:10px 8px;font-weight:800;color:#0f172a;white-space:nowrap">' + modelo + '<br>' + badge + '</td>' +
        '<td style="padding:10px 8px;white-space:nowrap"><b style="color:#18A957">' + serie + '</b></td>' +
        '<td style="padding:10px 8px;color:#64748b;white-space:nowrap">' + ubic + '</td>' +
        '<td style="padding:10px 8px;text-align:center"><span style="background:' + btnColor + ';color:#fff;width:34px;height:34px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-weight:900">' + (ya ? '✏️' : '›') + '</span></td>';
    }
    tbody.appendChild(tr);
  });
}

// BOTÓN FORZADO + DIAGNÓSTICO PARA CELULAR
function conteoForzarCargar() {
  const sel = document.getElementById('cCliente');
  const codigo = sel ? sel.value.trim() : '';
  const debug = document.getElementById('debugConteo');
  const info = document.getElementById('cInfoImpresoras');

  let msg = 'Cliente seleccionado: [' + codigo + ']\n';
  msg += 'DB existe: ' + (typeof DB !== 'undefined') + '\n';
  msg += 'DB.impresoras: ' + ((typeof DB !== 'undefined' && DB.impresoras) ? DB.impresoras.length : '0 / undefined') + '\n';
  if (typeof DB !== 'undefined' && DB.impresoras && DB.impresoras.length) {
    msg += 'Ejemplo 1er imp: ' + JSON.stringify(DB.impresoras[0]).slice(0, 200) + '\n';
    const codigoU = codigo.toUpperCase();
    const coinc = DB.impresoras.filter(imp => String(imp.cliente ?? imp.codigoCliente ?? imp.codCliente ?? imp.clienteCodigo ?? imp.clienteId ?? imp.codigo ?? '').trim().toUpperCase() === codigoU);
    msg += 'Coincidencias para ' + codigoU + ': ' + coinc.length;
  }
  if (debug) debug.textContent = msg;
  if (info) info.textContent = '🔍 Forzando carga de ' + codigo + '...';
  conteoCargarImpresoras();
}
window.conteoForzarCargar = conteoForzarCargar;

// ---------- 3. AL TOCAR UNA IMPRESORA DE LA TABLA -> APARECE FORM PARA INGRESAR SU CONTEO ----------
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

  // SI YA TIENE CONTEO, LO CARGA PARA MODIFICAR - SI NO, LIMPIO
  const ya = conteoBuscarGuardado(codigo, conteoImpresoraSel);
  document.getElementById('cNegro').value = ya ? ya.negro : '';
  document.getElementById('cColor').value = ya ? ya.color : '';
  document.getElementById('cEscaneo').value = ya ? ya.escaneo : '';
  document.getElementById('cA3').value = ya ? ya.a3 : '';
  document.getElementById('cObs').value = ya ? (ya.obs || '') : '';
  const f = document.getElementById('cFecha');
  if (f && !f.value) f.value = new Date().toISOString().slice(0, 10);

  // Cambia el botón si es modificar
  const btnGuardar = document.querySelector('#formConteo button');
  if (btnGuardar) {
    btnGuardar.textContent = ya ? '✏️ Actualizar Conteo' : '💾 Guardar Conteo';
    btnGuardar.style.background = ya ? '#f59e0b' : '#18A957';
  }

  document.getElementById('cNegro')?.focus();
  if (form) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Memoria: conteos_USUARIO_CODIGOCLIENTE
function conteoGetKey(codigo) {
  const user = (typeof getUsuarioActual === 'function' ? getUsuarioActual() : 'tecnico') || 'tecnico';
  return 'conteos_' + user + '_' + codigo;
}
function conteoGetLista(codigo) {
  try { return JSON.parse(localStorage.getItem(conteoGetKey(codigo)) || '[]'); } catch (e) { return []; }
}
function conteoBuscarGuardado(codigo, serie) {
  const fecha = document.getElementById('cFecha')?.value || new Date().toISOString().slice(0, 10);
  const lista = conteoGetLista(codigo);
  // Busca por serie + fecha de hoy (si cambias la fecha, busca esa fecha)
  return lista.find(c => String(c.serie) === String(serie) && String(c.fecha) === String(fecha)) || null;
}

// ---------- 4. GUARDAR CONTEO DE LA IMPRESORA SELECCIONADA ----------
function conteoGuardar() {
  const codigo = document.getElementById('cCliente')?.value.trim() || '';
  if (!codigo) { alert('Selecciona un cliente.'); return; }
  if (!conteoImpresoraSel) { alert('Toca una impresora de la tabla.'); return; }

  const negro = parseInt(document.getElementById('cNegro')?.value || '0', 10) || 0;
  const color = parseInt(document.getElementById('cColor')?.value || '0', 10) || 0;
  const escaneo = parseInt(document.getElementById('cEscaneo')?.value || '0', 10) || 0;
  const a3 = parseInt(document.getElementById('cA3')?.value || '0', 10) || 0;
  const fecha = document.getElementById('cFecha')?.value || new Date().toISOString().slice(0, 10);
  const obs = document.getElementById('cObs')?.value.trim() || '';
  if (negro === 0 && color === 0 && escaneo === 0 && a3 === 0) { alert('Ingresa al menos un conteo.'); return; }

  const sel = document.getElementById('cCliente');
  const nombreCliente = sel.selectedIndex >= 0 ? (sel.options[sel.selectedIndex].dataset.nombre || '') : '';

  const key = conteoGetKey(codigo);
  let lista = conteoGetLista(codigo);

  // ¿YA EXISTE ESTA SERIE + ESTA FECHA? -> ACTUALIZAR, NO DUPLICAR
  const idxExistente = lista.findIndex(c => String(c.serie) === String(conteoImpresoraSel) && String(c.fecha) === String(fecha));
  const esActualizacion = idxExistente !== -1;

  const registro = { cliente: codigo, clienteNombre: nombreCliente, serie: conteoImpresoraSel, negro, color, escaneo, a3, fecha, obs, creado: new Date().toISOString() };
  if (esActualizacion) {
    lista[idxExistente] = registro;
  } else {
    lista.push(registro);
  }
  localStorage.setItem(key, JSON.stringify(lista));

  ['cNegro', 'cColor', 'cEscaneo', 'cA3', 'cObs'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });

  if (typeof mostrarModalDinamico === 'function') {
    mostrarModalDinamico(
      (esActualizacion ? '✏️ Conteo Actualizado' : '✅ Conteo Guardado') + ' | ' + codigo + ' - ' + conteoImpresoraSel,
      'Negro: <b>' + negro + '</b> • Color: <b>' + color + '</b> • Escaneo: <b>' + escaneo + '</b> • A3: <b>' + a3 + '</b><br>Fecha: <b>' + fecha + '</b>',
      esActualizacion ? '#f59e0b' : '#18A957'
    );
  } else { alert(esActualizacion ? 'Actualizado' : 'Guardado ' + conteoImpresoraSel); }

  conteoMostrarGuardados();
  conteoCargarImpresoras(); // Refresca la tabla para que la fila pase a ✅ YA INGRESADO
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



// ---------- INICIO + SEGUROS PARA CELULAR ----------
document.addEventListener('DOMContentLoaded', () => setTimeout(conteoCargarClientes, 300));

// 1. Cuando cambia el cliente, carga impresoras
document.addEventListener('change', (e) => {
  if (e.target && e.target.id === 'cCliente') conteoCargarImpresoras();
});

// 2. En celular el change a veces no dispara, el input sí
//document.addEventListener('input', (e) => {
//  if (e.target && e.target.id === 'cCliente') conteoCargarImpresoras();
//});

// 3. POLLING - EL QUE ARREGLA CELULAR:
// Si ya hay cliente seleccionado pero la tabla sigue con el texto inicial, carga solo
setInterval(() => {
  const pg = document.getElementById('pg-conteo');
  const sel = document.getElementById('cCliente');
  const tbody = document.getElementById('listaImpresorasConteo');
  if (!pg || !sel || !tbody) return;
  const visible = pg.offsetParent !== null || getComputedStyle(pg).display !== 'none';
  if (!visible) return;

  // A. Si no hay clientes, cárgalos
  if (sel.options.length <= 1) { conteoCargarClientes(); return; }

  // B. Si ya hay cliente pero la tabla está vacía / con texto inicial -> carga impresoras
  const textoTabla = tbody.innerText || '';
  const tablaVacia = textoTabla.includes('Selecciona un cliente') || textoTabla.includes('Cargando impresoras') || tbody.children.length === 0;
  if (sel.value && tablaVacia) {
    conteoCargarImpresoras();
  }
}, 1000);

window.conteoCargarClientes = conteoCargarClientes;
window.conteoCargarImpresoras = conteoCargarImpresoras;
window.conteoSeleccionarImpresora = conteoSeleccionarImpresora;
window.conteoGuardar = conteoGuardar;
window.conteoSeleccionarImpresora = conteoSeleccionarImpresora;
window.conteoGuardarConteo = conteoGuardar;
