// ===== CONTEOS - VERSIÓN MÓVIL - NO DEPENDE DE showPage() NI DE DB =====
let impresoraConteoSel = null;
let listaImpresorasConteoActual = [];
let _conteoYaCargoClientes = false;
let _conteoCargando = false;

function conteoCodigoCliente(){
  var sel = document.getElementById('cCliente');
  return sel ? String(sel.value || '').trim() : '';
}
window.conteoCodigoCliente = conteoCodigoCliente;
window.conteoCodigoClienteConteo = conteoCodigoCliente;

function conteoNombreClienteConteo(){
  var sel = document.getElementById('cCliente');
  if(!sel || sel.selectedIndex < 0) return '';
  return sel.options[sel.selectedIndex].dataset.nombre || sel.options[sel.selectedIndex].textContent;
}
window.conteoNombreClienteConteo = conteoNombreClienteConteo;

function conteoPintarClientesConteo(clientes){
  var sel = document.getElementById('cCliente');
  var debug = document.getElementById('cInfoCliente');
  if(!sel || !clientes || !clientes.length) return;
  if(sel.options.length > 1) return; // ya está lleno, no lo borres
  sel.innerHTML = '<option value="">-- Seleccione Cliente --</option>';
  clientes.forEach(function(c){
    var codigo = String(c.codigo || c.id || c.cliente || '').trim();
    var nombre = c.nombre || c.razonSocial || c.empresa || codigo;
    if(!codigo) return;
    var opt = document.createElement('option');
    opt.value = codigo;
    opt.textContent = nombre + ' (' + codigo + ')';
    opt.dataset.nombre = nombre;
    sel.appendChild(opt);
  });
  _conteoYaCargoClientes = true;
  if(debug) debug.textContent = '✅ ' + clientes.length + ' clientes cargados';
  var f = document.getElementById('cFecha');
  if(f && !f.value) f.value = new Date().toISOString().slice(0,10);
}

function conteoParsearTxtConteo(texto){
  var lineas = texto.split(/\r?\n/).filter(function(l){ return l.trim() !== ''; });
  if(!lineas.length) return [];
  var inicio = 0;
  // Si la primera línea es encabezado, saltarla
  if(/codigo|cliente/i.test(lineas[0]) && /nombre/i.test(lineas[0])) inicio = 1;
  var out = [];
  for(var i = inicio; i < lineas.length; i++){
    var p = lineas[i].split(/[|;,\\t]/).map(function(x){ return x.trim(); });
    if(p.length < 2 || !p[0]) continue;
    out.push({ codigo: p[0], nombre: p[1] });
  }
  return out;
}

function conteoCargarClientes(){
  var sel = document.getElementById('cCliente');
  if(!sel) return;
  var debug = document.getElementById('cInfoCliente');
  if(_conteoYaCargoClientes && sel.options.length > 1) return;
  if(_conteoCargando) return;

  // 1. Si DB ya está, usarlo
  if(typeof DB !== 'undefined' && DB.clientes && DB.clientes.length){
    conteoPintarClientesConteo(DB.clientes);
    return;
  }

  // 2. Si DB no está, buscar directo - prueba todas las rutas posibles
  _conteoCargando = true;
  if(debug) debug.textContent = '⏳ Buscando clientes en servidor...';
  var rutas = ['data/clientes.txt','clientes.txt','data/clientes.csv','data/clientes.json','clientes.json','data.txt'];
  var intento = 0;

  function probarSiguiente(){
    if(intento >= rutas.length){
      _conteoCargando = false;
      if(debug) debug.textContent = '❌ No encontré data/clientes.txt. Revisa en GitHub que el archivo exista. DB=' + (typeof DB);
      return;
    }
    var url = rutas[intento++] + '?_=' + Date.now();
    fetch(url).then(function(r){
      if(!r.ok) throw new Error('404 en ' + url);
      return r.text();
    }).then(function(texto){
      _conteoCargando = false;
      var clientes = [];
      try{
        if(texto.trim().startsWith('[') || texto.trim().startsWith('{')){
          var j = JSON.parse(texto);
          clientes = Array.isArray(j) ? j : (j.clientes || j.data || []);
        } else {
          clientes = conteoParsearTxtConteo(texto);
        }
      }catch(e){ clientes = conteoParsearTxtConteo(texto); }
      if(clientes.length){
        if(typeof DB === 'undefined') window.DB = {};
        DB.clientes = clientes;
        conteoPintarClientesConteo(clientes);
      } else {
        probarSiguiente();
      }
    }).catch(function(){
      probarSiguiente();
    });
  }
  probarSiguiente();
}
window.conteoCargarClientes = conteoCargarClientes;
window.conteoCargarClientesConteo = conteoCargarClientes;

// --- IMPRESORAS ---
function conteoCargarImpresorasConteo(){
  var codigo = conteoCodigoCliente();
  var tbody = document.getElementById('listaImpresorasConteo');
  var info = document.getElementById('cInfoCliente');
  var form = document.getElementById('formConteo');
  if(form) form.style.display = 'none';
  impresoraConteoSel = null;
  if(info && codigo) info.textContent = 'Cliente: ' + conteoNombreClienteConteo() + ' (' + codigo + ')';
  if(!codigo){
    if(tbody) tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#94a3b8;padding:16px">Selecciona un cliente para ver sus impresoras</td></tr>';
    conteoMostrarConteosGuardadosConteo();
    return;
  }
  // Si DB.impresoras no está, también la busca directo
  if(typeof DB === 'undefined' || !DB.impresoras || !DB.impresoras.length){
    if(tbody) tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:#94a3b8;padding:16px">⏳ Cargando impresoras...</td></tr>';
    fetch('data/impresoras.txt?_=' + Date.now()).then(function(r){ return r.text(); }).then(function(texto){
      var lineas = texto.split(/\r?\n/).filter(function(l){ return l.trim() !== ''; });
      var inicio = /codigo|cliente|serie/i.test(lineas[0]) ? 1 : 0;
      var arr = [];
      for(var i = inicio; i < lineas.length; i++){
        var p = lineas[i].split(/[|;,\\t]/).map(function(x){ return x.trim(); });
        if(p.length < 3) continue;
        arr.push({ cliente: p[0], serie: p[1], modelo: p[2], ubicacion: p[3] || '-' });
      }
      if(typeof DB === 'undefined') window.DB = {};
      DB.impresoras = arr;
      conteoCargarImpresorasConteo();
    }).catch(function(){ setTimeout(conteoCargarImpresorasConteo, 1000); });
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
  tbody.innerHTML = '';
  lista.forEach(function(imp, idx){
    var serie = String(imp.serie || imp.serial || imp.numeroSerie || imp.id || '').trim();
    var modelo = imp.modelo || imp.marca || imp.equipo || imp.descripcion || 'Impresora';
    var ubic = imp.ubicacion || imp.area || imp.departamento || imp.sucursal || '-';
    var tr = document.createElement('tr');
    tr.style.cssText = 'border-bottom:1px solid #e2e8f0;cursor:pointer;background:' + (idx % 2 === 0 ? '#fff' : '#f8fafc');
    tr.dataset.serie = serie;
    tr.onclick = function(){ conteoSeleccionarImpresoraConteo(serie); };
    tr.innerHTML = '<td style="padding:10px 8px;font-weight:800;color:#0f172a;white-space:nowrap">' + modelo + '</td>' +
      '<td style="padding:10px 8px;white-space:nowrap"><b style="color:#18A957">' + serie + '</b></td>' +
      '<td style="padding:10px 8px;color:#64748b;white-space:nowrap">' + ubic + '</td>' +
      '<td style="padding:10px 8px;text-align:center"><span style="background:#18A957;color:#fff;width:30px;height:30px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-weight:900">›</span></td>';
    tbody.appendChild(tr);
  });
  conteoMostrarConteosGuardadosConteo();
}
window.conteoCargarImpresorasConteo = conteoCargarImpresorasConteo;

function conteoSeleccionarImpresoraConteo(serie){
  var codigo = conteoCodigoCliente();
  if(!codigo){ alert('Primero selecciona un cliente.'); return; }
  impresoraConteoSel = String(serie || '').trim();
  document.querySelectorAll('#listaImpresorasConteo tr').forEach(function(tr, idx){
    tr.style.background = (idx % 2 === 0 ? '#fff' : '#f8fafc'); tr.style.outline = 'none';
  });
  var filaSel = document.querySelector('#listaImpresorasConteo tr[data-serie="' + CSS.escape(impresoraConteoSel) + '"]');
  if(filaSel){ filaSel.style.background = '#f0fdf4'; filaSel.style.outline = '2px solid #18A957'; }
  var imp = listaImpresorasConteoActual.find(function(i){ return String(i.serie || i.serial || i.numeroSerie || i.id || '') === impresoraConteoSel; }) || {};
  var modelo = imp.modelo || imp.marca || 'Impresora';
  var form = document.getElementById('formConteo');
  var cab = document.getElementById('cImpresoraSel');
  if(cab) cab.textContent = '🖨️ ' + modelo + ' | Serie: ' + impresoraConteoSel + ' | ' + codigo;
  if(form) form.style.display = 'block';
  ['cNegro','cColor','cEscaneo','cA3','cObs'].forEach(function(id){ var el = document.getElementById(id); if(el) el.value = ''; });
  var f = document.getElementById('cFecha'); if(f && !f.value) f.value = new Date().toISOString().slice(0,10);
  document.getElementById('cNegro')?.focus();
  if(form) form.scrollIntoView({behavior:'smooth', block:'start'});
}
window.conteoSeleccionarImpresoraConteo = conteoSeleccionarImpresoraConteo;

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
  var key = 'conteos_' + (typeof getUsuarioActual === 'function' ? getUsuarioActual() : 'tecnico') + '_' + codigo;
  var lista = []; try{ lista = JSON.parse(localStorage.getItem(key) || '[]'); }catch(e){ lista = []; }
  lista.push({ cliente: codigo, clienteNombre: conteoNombreClienteConteo(), serie: impresoraConteoSel, negro: negro, color: color, escaneo: escaneo, a3: a3, fecha: fecha, obs: obs, creado: new Date().toISOString() });
  localStorage.setItem(key, JSON.stringify(lista));
  ['cNegro','cColor','cEscaneo','cA3','cObs'].forEach(function(id){ var el = document.getElementById(id); if(el) el.value = ''; });
  if(typeof mostrarModalDinamico === 'function'){ mostrarModalDinamico('✅ ECOLOIMP - Conteo Guardado | ' + codigo + ' - ' + impresoraConteoSel, 'Negro: <b>' + negro + '</b> • Color: <b>' + color + '</b> • Escaneo: <b>' + escaneo + '</b> • A3: <b>' + a3 + '</b><br>Fecha: <b>' + fecha + '</b>', '#18A957'); } else { alert('Guardado ' + impresoraConteoSel); }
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

// ===== ESTO ES LO QUE ARREGLA CELULAR: POLLING, NO DEPENDE DE showPage() =====
function conteoAutoCargarSiVisibleConteo(){
  var pg = document.getElementById('pg-conteo');
  var sel = document.getElementById('cCliente');
  if(!pg || !sel) return;
  // ¿Está visible? offsetParent != null funciona con display:block y con clase active
  var visible = pg.offsetParent !== null || pg.style.display === 'block' || getComputedStyle(pg).display !== 'none';
  if(visible && sel.options.length <= 1){
    conteoCargarClientes();
  }
}
document.addEventListener('DOMContentLoaded', function(){ setTimeout(conteoCargarClientes, 300); });
setInterval(conteoAutoCargarSiVisibleConteo, 1000);
document.addEventListener('click', function(){ setTimeout(conteoAutoCargarSiVisibleConteo, 300); });
