// ===== CONTEOS - DB.clientes / DB.impresoras =====
let impresoraConteoSel = null;
let listaImpresorasConteoActual = [];

// --- CLIENTES DESDE DB.clientes ---
function conteoCargarClientes(){
  var sel = document.getElementById('cCliente');
  if(!sel) return;
  var debug = document.getElementById('cInfoCliente');

  // 1. Si DB ya está, úsalo
  if(typeof DB !== 'undefined' && DB.clientes && DB.clientes.length){
    conteoPintarClientesConteo(DB.clientes);
    return;
  }

  // 2. Si DB NO llega en celular, lo busca directo del archivo - ESTO ES LO QUE FALTA EN MÓVIL
  if(debug) debug.textContent = '⏳ Cargando clientes desde servidor... (móvil)';
  
  // Evita que se llame 100 veces
  if(window._conteoCargandoFallback) return;
  window._conteoCargandoFallback = true;

  fetch('data/clientes.txt?_=' + Date.now())
    .then(function(r){ 
      if(!r.ok) throw new Error('HTTP ' + r.status);
      return r.text(); 
    })
    .then(function(texto){
      window._conteoCargandoFallback = false;
      var clientes = conteoParsearClientesTxtConteo(texto);
      if(clientes.length){
        // Guarda en DB para que el resto de la app lo use
        if(typeof DB === 'undefined') window.DB = {};
        DB.clientes = clientes;
        conteoPintarClientesConteo(clientes);
      } else {
        if(debug) debug.textContent = '⚠️ Archivo clientes.txt vacío o con otro formato. Revisa data/clientes.txt';
      }
    })
    .catch(function(err){
      window._conteoCargandoFallback = false;
      if(debug) debug.textContent = '❌ No pude cargar clientes en celular: ' + err.message + ' - ¿Abriste desde GitHub Pages o desde archivo descargado?';
      console.log('CONTEO MÓVIL ERROR FETCH:', err);
      // Reintenta con DB por si llega tarde
      setTimeout(conteoCargarClientes, 1500);
    });
}

// CADA VEZ QUE ENTRAS A CONTEO, VUELVE A CARGAR
// Esto es lo que falta en celular
document.addEventListener('DOMContentLoaded', function(){
  // Intento inicial
  setTimeout(conteoCargarClientes, 500);
  // Si el usuario navega a Conteo después, también
  var observer = new MutationObserver(function(){
    var pg = document.getElementById('pg-conteo');
    if(pg && pg.classList.contains('active')){
      conteoCargarClientes();
    }
  });
  if(document.getElementById('pg-conteo')) observer.observe(document.getElementById('pg-conteo'), { attributes: true, attributeFilter: ['class'] });
});

function conteoCodigoCliente(){
  var sel = document.getElementById('cCliente');
  return sel ? String(sel.value || '').trim() : '';
}
function conteoNombreClienteConteo(){
  var sel = document.getElementById('cCliente');
  if(!sel || sel.selectedIndex < 0) return '';
  return sel.options[sel.selectedIndex].dataset.nombre || sel.options[sel.selectedIndex].textContent;
}

// --- IMPRESORAS FILTRADAS DESDE DB.impresoras ---
function conteoCargarImpresoras(){
  var codigo = conteoCodigoCliente();
  var tbody = document.getElementById('listaImpresorasConteo');
  var info = document.getElementById('cInfoCliente');
  var form = document.getElementById('formConteo');
  if(form) form.style.display = 'none';
  impresoraConteoSel = null;
  if(info) info.textContent = codigo ? 'Cliente: ' + conteoNombreClienteConteo() + ' (' + codigo + ')' : '';

  if(!codigo){
    if(tbody) tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#94a3b8;padding:16px">Selecciona un cliente para ver sus impresoras</td></tr>';
    conteoMostrarConteosGuardadosConteo();
    return;
  }
  if(typeof DB === 'undefined' || !DB.impresoras || !DB.impresoras.length){
    if(tbody) tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#94a3b8;padding:16px">⏳ Cargando impresoras...</td></tr>';
    setTimeout(conteoCargarImpresorasConteo, 800);
    return;
  }

  var codigoUpper = codigo.toUpperCase();
  var lista = DB.impresoras.filter(function(imp){
    var c = String(imp.cliente || imp.clienteId || imp.codigoCliente || imp.codigo || imp.codCliente || imp.clienteCodigo || '').trim().toUpperCase();
    return c === codigoUpper;
  });
  listaImpresorasConteoActual = lista;

  if(!lista.length){
    if(tbody) tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#ef4444;padding:16px;font-weight:700">⚠️ Este cliente no tiene impresoras en DB.impresoras</td></tr>';
    return;
  }

  // SOLO DATOS - 1 fila = Modelo | Serie | Ubicación | ›
  tbody.innerHTML = '';
  lista.forEach(function(imp, idx){
    var serie = String(imp.serie || imp.serial || imp.numeroSerie || imp.id || '').trim();
    var modelo = imp.modelo || imp.marca || imp.equipo || imp.descripcion || 'Impresora';
    var ubic = imp.ubicacion || imp.area || imp.departamento || imp.sucursal || '-';
    var tr = document.createElement('tr');
    tr.style.cssText = 'border-bottom:1px solid #e2e8f0;cursor:pointer;background:' + (idx % 2 === 0 ? '#fff' : '#f8fafc');
    tr.dataset.serie = serie;
    tr.onclick = function(){ conteoSeleccionarImpresoraConteo(serie); };
    tr.innerHTML =
      '<td style="padding:10px 8px;font-weight:800;color:#0f172a;white-space:nowrap">' + modelo + '</td>' +
      '<td style="padding:10px 8px;white-space:nowrap"><b style="color:#18A957">' + serie + '</b></td>' +
      '<td style="padding:10px 8px;color:#64748b;white-space:nowrap">' + ubic + '</td>' +
      '<td style="padding:10px 8px;text-align:center"><span style="background:#18A957;color:#fff;width:30px;height:30px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-weight:900">›</span></td>';
    tbody.appendChild(tr);
  });
  conteoMostrarConteosGuardadosConteo();
}
window.conteoCargarImpresorasConteo = conteoCargarImpresorasConteo;

// AL SELECCIONAR - APARECE EL FORM
function conteoSeleccionarImpresoraConteo(serie){
  var codigo = conteoCodigoCliente();
  if(!codigo){ alert('Primero selecciona un cliente.'); return; }
  impresoraConteoSel = String(serie || '').trim();

  // Marca la fila seleccionada
  document.querySelectorAll('#listaImpresorasConteo tr').forEach(function(tr, idx){
    tr.style.background = (idx % 2 === 0 ? '#fff' : '#f8fafc');
    tr.style.outline = 'none';
  });
  var filaSel = document.querySelector('#listaImpresorasConteo tr[data-serie="' + CSS.escape(impresoraConteoSel) + '"]');
  if(filaSel){ filaSel.style.background = '#f0fdf4'; filaSel.style.outline = '2px solid #18A957'; }

  var imp = listaImpresorasConteoActual.find(function(i){ return String(i.serie || i.serial || i.numeroSerie || i.id || '') === impresoraConteoSel; }) || {};
  var modelo = imp.modelo || imp.marca || 'Impresora';
  var form = document.getElementById('formConteo');
  var cab = document.getElementById('cImpresoraSel');
  if(cab) cab.textContent = '🖨️ ' + modelo + ' | Serie: ' + impresoraConteoSel + ' | ' + codigo;
  if(form) form.style.display = 'block';

  // Limpia conteos anteriores y pone fecha de hoy
  ['cNegro','cColor','cEscaneo','cA3','cObs'].forEach(function(id){ var el = document.getElementById(id); if(el) el.value = ''; });
  var f = document.getElementById('cFecha'); if(f && !f.value) f.value = new Date().toISOString().slice(0,10);
  document.getElementById('cNegro')?.focus();
  if(form) form.scrollIntoView({behavior:'smooth', block:'start'});
}
window.conteoSeleccionarImpresoraConteo = conteoSeleccionarImpresoraConteo;

// GUARDA EL CONTEO DE LA IMPRESORA SELECCIONADA
function conteoGuardarConteo(){
  var codigo = conteoCodigoCliente();
  if(!codigo){ alert('Selecciona un cliente.'); return; }
  if(!impresoraConteoSel){ alert('Toca una impresora de la lista.'); return; }
  var negro = parseInt(document.getElementById('cNegro')?.value || '0', 10) || 0;
  var color = parseInt(document.getElementById('cColor')?.value || '0', 10) || 0;
  var escaneo = parseInt(document.getElementById('cEscaneo')?.value || '0', 10) || 0;
  var a3 = parseInt(document.getElementById('cA3')?.value || '0', 10) || 0;
  var fecha = document.getElementById('cFecha')?.value || new Date().toISOString().slice(0,10);
  var obs = document.getElementById('cObs')?.value.trim() || '';
  if(negro === 0 && color === 0 && escaneo === 0 && a3 === 0){ alert('Ingresa al menos un conteo.'); return; }

  var key = 'conteos_' + codigo;
  var lista = []; try{ lista = JSON.parse(localStorage.getItem(key) || '[]'); }catch(e){ lista = []; }
  lista.push({ cliente: codigo, clienteNombre: conteoNombreClienteConteo(), serie: impresoraConteoSel, negro: negro, color: color, escaneo: escaneo, a3: a3, fecha: fecha, obs: obs, creado: new Date().toISOString() });
  localStorage.setItem(key, JSON.stringify(lista));
  ['cNegro','cColor','cEscaneo','cA3','cObs'].forEach(function(id){ var el = document.getElementById(id); if(el) el.value = ''; });

  if(typeof mostrarModalDinamico === 'function'){
    mostrarModalDinamico('✅ ECOLOIMP - Conteo Guardado | ' + codigo + ' - ' + impresoraConteoSel, 'Negro: <b>' + negro + '</b> • Color: <b>' + color + '</b> • Escaneo: <b>' + escaneo + '</b> • A3: <b>' + a3 + '</b><br>Fecha: <b>' + fecha + '</b>', '#18A957');
  } else { alert('Guardado ' + impresoraConteoSel); }
  conteoMostrarConteosGuardadosConteo();
}
window.conteoGuardarConteo = conteoGuardarConteo;

// Guarda SOLO esa fila
function conteoGuardarConteoFilaConteo(serie){
  var codigo = conteoCodigoCliente();
  if(!codigo){ alert('Selecciona un cliente.'); return; }
  var safe = String(serie).replace(/[^a-zA-Z0-9]/g, '_');
  var negro = parseInt(document.getElementById('cNegro_' + safe)?.value || '0', 10) || 0;
  var color = parseInt(document.getElementById('cColor_' + safe)?.value || '0', 10) || 0;
  var escaneo = parseInt(document.getElementById('cEscaneo_' + safe)?.value || '0', 10) || 0;
  var a3 = parseInt(document.getElementById('cA3_' + safe)?.value || '0', 10) || 0;
  var fecha = document.getElementById('cFecha')?.value || new Date().toISOString().slice(0,10);
  var obs = document.getElementById('cObs')?.value.trim() || '';

  if(negro === 0 && color === 0 && escaneo === 0 && a3 === 0){
    alert('Ingresa al menos un conteo en la fila de ' + serie);
    return;
  }
  var key = 'conteos_' + codigo;
  var lista = []; try{ lista = JSON.parse(localStorage.getItem(key) || '[]'); }catch(e){ lista = []; }
  lista.push({ cliente: codigo, clienteNombre: conteoNombreClienteConteo(), serie: serie, negro: negro, color: color, escaneo: escaneo, a3: a3, fecha: fecha, obs: obs, creado: new Date().toISOString() });
  localStorage.setItem(key, JSON.stringify(lista));

  // Limpia solo esa fila y la pinta en verde un momento
  ['cNegro_','cColor_','cEscaneo_','cA3_'].forEach(function(p){ var el = document.getElementById(p + safe); if(el) el.value = ''; });
  var fila = document.querySelector('#listaImpresorasConteo tr[data-serie="' + CSS.escape(serie) + '"]');
  if(fila){ fila.style.background = '#dcfce7'; setTimeout(function(){ fila.style.background = ''; }, 1200); }

  if(typeof mostrarModalDinamico === 'function'){
    mostrarModalDinamico('✅ ECOLOIMP - Conteo Guardado | ' + codigo + ' - ' + serie, 'Negro: <b>' + negro + '</b> • Color: <b>' + color + '</b> • Escaneo: <b>' + escaneo + '</b> • A3: <b>' + a3 + '</b><br>Fecha: <b>' + fecha + '</b>', '#18A957');
  } else { alert('Guardado ' + serie + ': Negro ' + negro + ' Color ' + color + ' Escaneo ' + escaneo + ' A3 ' + a3); }
  conteoMostrarConteosGuardadosConteo();
}
window.conteoGuardarConteoFilaConteo = conteoGuardarConteoFilaConteo;

function conteoGuardarConteo(){
  var codigo = conteoCodigoCliente();
  if(!codigo){ conteoAlertaAvisoConteo('⚠️ ECOLOIMP - Seleccione Cliente', 'Selecciona un cliente.'); return; }
  if(!impresoraConteoSel){ conteoAlertaAvisoConteo('⚠️ ECOLOIMP - Seleccione Impresora | ' + codigo, 'Toca una impresora de la lista.'); return; }
  var negro = parseInt(document.getElementById('cNegro')?.value || '0', 10) || 0;
  var color = parseInt(document.getElementById('cColor')?.value || '0', 10) || 0;
  var escaneo = parseInt(document.getElementById('cEscaneo')?.value || '0', 10) || 0;
  var a3 = parseInt(document.getElementById('cA3')?.value || '0', 10) || 0;
  var fecha = document.getElementById('cFecha')?.value || new Date().toISOString().slice(0,10);
  var obs = document.getElementById('cObs')?.value.trim() || '';
  if(negro === 0 && color === 0 && escaneo === 0 && a3 === 0){
    conteoAlertaAvisoConteo('⚠️ ECOLOIMP - Conteos en Cero | ' + codigo + ' - ' + impresoraConteoSel, 'Ingresa al menos un conteo (Negro, Color, Escaneo o A3).');
    return;
  }
  var key = 'conteos_' + (typeof getUsuarioActual === 'function' ? getUsuarioActual() : 'tecnico') + '_' + codigo;
  var lista = []; try{ lista = JSON.parse(localStorage.getItem(key) || '[]'); }catch(e){ lista = []; }
  lista.push({ cliente: codigo, clienteNombre: conteoNombreClienteConteo(), serie: impresoraConteoSel, negro: negro, color: color, escaneo: escaneo, a3: a3, fecha: fecha, obs: obs, creado: new Date().toISOString() });
  localStorage.setItem(key, JSON.stringify(lista));
  ['cNegro','cColor','cEscaneo','cA3','cObs'].forEach(function(id){ var el = document.getElementById(id); if(el) el.value = ''; });
  conteoAlertaExitoConteo('✅ ECOLOIMP - Conteo Guardado | ' + codigo + ' - ' + impresoraConteoSel, 'Negro: <b>' + negro + '</b> • Color: <b>' + color + '</b> • Escaneo: <b>' + escaneo + '</b> • A3: <b>' + a3 + '</b><br>Fecha: <b>' + fecha + '</b>');
  conteoMostrarConteosGuardadosConteo();
}
window.conteoGuardarConteo = conteoGuardarConteo;

function conteoMostrarConteosGuardadosConteo(){
  var div = document.getElementById('listaConteosGuardados');
  if(!div) return;
  var codigo = conteoCodigoCliente();
  if(!codigo){ div.innerHTML = ''; return; }
  var key = 'conteos_' + (typeof getUsuarioActual === 'function' ? getUsuarioActual() : 'tecnico') + '_' + codigo;
  var lista = []; try{ lista = JSON.parse(localStorage.getItem(key) || '[]'); }catch(e){ lista = []; }
  if(!lista.length){ div.innerHTML = '<div style="text-align:center;color:#94a3b8;font-size:13px;padding:10px">Sin conteos guardados para este cliente</div>'; return; }
  div.innerHTML = '<div style="font-weight:800;font-size:13px;margin-bottom:6px">📋 Conteos guardados (' + lista.length + ')</div>';
  lista.slice().reverse().forEach(function(c){
    var item = document.createElement('div');
    item.style.cssText = 'background:#fff;border:1px solid #e2e8f0;border-left:4px solid #18A957;border-radius:10px;padding:10px;font-size:13px';
    item.innerHTML = '<b>' + c.serie + '</b> • ' + c.fecha + '<br>⚫ ' + c.negro + ' • 🎨 ' + c.color + ' • 📄 ' + c.escaneo + ' • 📐 ' + c.a3 + (c.obs ? '<br>📝 ' + c.obs : '');
    div.appendChild(item);
  });
}
window.conteoMostrarConteosGuardadosConteo = conteoMostrarConteosGuardadosConteo;

function conteoMostrarModalDinamicoConteo(titulo, mensaje, colorFondo){
  if(typeof mostrarModalDinamico === 'function'){ mostrarModalDinamico(titulo, mensaje, colorFondo); return; }
  alert(titulo + '\n\n' + mensaje.replace(/<[^>]*>/g,''));
}
function conteoAlertaExitoConteo(titulo, mensaje){ conteoMostrarModalDinamicoConteo(titulo, mensaje, '#18A957'); }
function conteoAlertaAvisoConteo(titulo, mensaje){ conteoMostrarModalDinamicoConteo(titulo, mensaje, '#f59e0b'); }
window.conteoAlertaExitoConteo = conteoAlertaExitoConteo;
window.conteoAlertaAvisoConteo = conteoAlertaAvisoConteo;

// Carga inicial - espera a que DB esté listo
document.addEventListener('DOMContentLoaded', function(){ conteoCargarClientes(); });
