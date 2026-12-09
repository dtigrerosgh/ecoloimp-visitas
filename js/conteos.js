// ===== CONTEO ECOLOIMP - v149 LIMPIO =====
// 1. Cliente -> 2. Filtra DB.impresoras -> 3. Tabla -> 4. Tocas fila -> 5. Form -> 6. Guardar

let conteoImpresoraSel = null;
let conteoImpresorasActual = [];

function miles(n){ return Number(n || 0).toLocaleString('en-US'); }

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

  const xTecnico = document.getElementById('uTecnico')?.textContent?.trim()||'';
  const elVTecnico = document.getElementById('cTecnico');
  elVTecnico.value = xTecnico;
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
        '<td style="text-align:center"><button type="button" class="btn-sel-impresora ' + (ya ? 'modificar' : '') + '" onclick="event.stopPropagation();conteoSeleccionarImpresora(\'' + serie.replace(/'/g, "\\'") + '\')">' + (ya ? '✏️' : '📝') + '</button></td>' +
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

function conteoDatos(){
  var fecha=document.getElementById('cFecha')?.value||'';
  var tecSel=document.getElementById('cTecnico');
  var tecnico=tecSel&&tecSel.selectedIndex>=0?tecSel.options[tecSel.selectedIndex].text:'';
  var cliSel=document.getElementById('cCliente');
  var cliente=cliSel&&cliSel.selectedIndex>=0?cliSel.options[cliSel.selectedIndex].text:'';
  var codigo=cliSel?cliSel.value:'';
  var obs=document.getElementById('cObs')?.value||'';
  var usuario=document.getElementById('uName')?.textContent?.trim()||document.getElementById('uUsuario')?.textContent?.trim()||'';
  var usuarioCod=document.getElementById('uUsuario')?.textContent?.trim()||'';
  var rol=document.getElementById('uRole')?.textContent?.trim()||'';
  // Conteos guardados: 1) por fila usando conteoBuscarGuardado si existe, 2) conteo actual del form
  var filas=[];
  document.querySelectorAll('#listaImpresorasConteo tr').forEach(function(tr){
    var celdas=tr.querySelectorAll('td');
    if(!celdas.length) return;
    // En PC: [HECHA][MODELO][SERIE][SUC][AREA][UBIC][BTN] | En celular: [BTN][SERIE][MODELO][✅]
    var serie=tr.dataset.serie||'';
    var modelo='', suc='-', area='-', ubic='-';
    if(celdas.length>=7){ modelo=celdas[1].textContent.trim(); serie=serie||celdas[2].textContent.trim(); suc=celdas[3].textContent.trim(); area=celdas[4].textContent.trim(); ubic=celdas[5].textContent.trim(); }
    else if(celdas.length>=4){ serie=serie||celdas[1].textContent.trim(); modelo=celdas[2].textContent.trim(); }
    if(!serie||serie.indexOf('Selecciona')!==-1) return;
    var g=null;
    try{ if(typeof conteoBuscarGuardado==='function') g=conteoBuscarGuardado(codigo, serie); }catch(e){}
    // Si no hay guardado, revisar si es la impresora que está en el form ahora
    var esActual=document.getElementById('cImpresoraSel')?.textContent?.indexOf(serie)!==-1;
    if(!g && esActual){
      g={negro:document.getElementById('cNegro')?.value||0,color:document.getElementById('cColor')?.value||0,escaneo:document.getElementById('cEscaneo')?.value||0,a3:document.getElementById('cA3')?.value||0};
    }
    if(!g) return;
    var negro=g.negro??g.Negro??g.black??0, color=g.color??g.Color??0, esc=g.escaneo??g.Escaneo??g.scan??0, a3=g.a3??g.A3??0;
    filas.push({serie:serie,modelo:modelo,suc:suc,area:area,ubic:ubic,negro:negro,color:color,escaneo:esc,a3:a3});
  });
  // Si no hay filas por tabla (p.ej. solo se llenó el form), usar el form
  if(!filas.length){
    var selTxt=document.getElementById('cImpresoraSel')?.textContent?.trim()||'';
    if(selTxt){ filas.push({serie:selTxt,modelo:'',suc:'-',area:'-',ubic:'-',negro:document.getElementById('cNegro')?.value||0,color:document.getElementById('cColor')?.value||0,escaneo:document.getElementById('cEscaneo')?.value||0,a3:document.getElementById('cA3')?.value||0}); }
  }
  return {fecha:fecha,tecnico:tecnico,cliente:cliente,codigo:codigo,obs:obs,usuario:usuario,usuarioCod:usuarioCod,rol:rol,filas:filas};
}
function conteoLogoDataURL(){
  return new Promise(function(res){
    var img=new Image(); img.crossOrigin='anonymous';
    img.onload=function(){ try{ var c=document.createElement('canvas'); c.width=img.naturalWidth; c.height=img.naturalHeight; c.getContext('2d').drawImage(img,0,0); res(c.toDataURL('image/png')); }catch(e){ res(null); } };
    img.onerror=function(){ res(null); };
    img.src='img/logo.png';
    setTimeout(function(){ res(null); }, 1500);
  });
}
async function conteoGenerarPDF(accion){
  let paginaActual=0;
  const usuario=getUsuarioActual(); 
  const nombreU=getNombreUsuario();
  const fechaImpresion=new Date().toLocaleString('es-EC', {day:'2-digit', month:'2-digit', year:'numeric', hour:'2-digit', minute:'2-digit', second:'2-digit', hour12:true});
  var d=conteoDatos();
  var msg=document.getElementById('msgConteo');
  if(!d.cliente||!d.codigo){ if(msg) msg.textContent='⚠ Selecciona primero el cliente.'; return null; }
  if(!d.filas.length){ if(msg) msg.textContent='⚠ No hay conteos guardados para este cliente. Guarda al menos una impresora.'; return null; }
  if(!window.jspdf||!window.jspdf.jsPDF){ if(msg) msg.textContent='⚠ No cargó jsPDF (js/jspdf.min.js).'; return null; }
  var doc=new window.jspdf.jsPDF({unit:'mm',format:'a4'});
  var logo=await conteoLogoDataURL();

  const pie=(pg, tot)=>{
    doc.setDrawColor(220); doc.line(10,282,200,282);
    doc.setFont('helvetica','normal'); doc.setFontSize(8); doc.setTextColor(0);
    doc.text('© 2026 DT Soluciones Informáticas - Desarrollado para Ecoloimp S.A.', 10, 287);
    doc.setFont('helvetica','normal'); doc.setFontSize(8); doc.setTextColor(0);
    doc.text('Página '+pg+' de '+tot, 200, 287, {align:'right'});
  };
  // Encabezado 
// Logo izquierda, a la derecha: ECOLOIMP S.A. (verde), título, Usuario, Fecha


   paginaActual++; if(paginaActual>1) doc.addPage();
    if(logo){ try{ doc.addImage(logo,'PNG',10,8,40,15,undefined,'FAST'); }catch(e){} }
    doc.setFont('helvetica','bold'); doc.setFontSize(11); doc.setTextColor(0);
    doc.text('REPORTE DE CONTEO DE IMPRESIONES', 105, 15, {align:'center'});
    doc.setFont('helvetica','bold'); doc.setFontSize(8);
    doc.text('Usuario: '+usuario, 195, 10, {align:'right'});
    doc.setFont('helvetica','normal'); doc.setFontSize(8);
    doc.text(nombreU, 195, 14, {align:'right'});
    doc.setFont('helvetica','normal'); doc.setFontSize(7); doc.setTextColor(60);
    doc.text(fechaImpresion, 195, 18, {align:'right'});
    doc.setDrawColor(22,163,74); doc.setLineWidth(0.8); doc.line(10,26,200,26); doc.setLineWidth(0.2); doc.setDrawColor(0);

  // Datos
  var y=40;
  doc.setTextColor(15,23,42); doc.setFont('helvetica','bold'); doc.setFontSize(12); doc.text('Datos del Conteo', 10, y); y+=7;
  doc.setFont('helvetica','normal'); doc.setFontSize(10);
  var lineas=[
    ['Cliente:',d.cliente],
    ['Tecnico:',d.tecnico||'-'],
    ['Fecha:',d.fecha||'-'],
    ['Observacion:',d.obs||'-'],
    ['Registrado por:', (d.usuario||d.usuarioCod||'-')+(d.rol?'  ('+d.rol+')':'')]
  ];
  lineas.forEach(function(l){ doc.setFont('helvetica','bold'); doc.text(l[0],10,y); doc.setFont('helvetica','normal'); doc.text(String(l[1]),38,y); y+=6; });
  y+=3;
  // Tabla
  doc.setFillColor(15,23,42); doc.rect(10,y,190,8,'F');
  doc.setTextColor(255,255,255); doc.setFont('helvetica','bold'); doc.setFontSize(8);
  doc.text('SERIE',12,y+5.5); 
  doc.text('MODELO',45,y+5.5); 
  doc.text('SUCURSAL',78,y+5.5); 
  doc.text('AREA',102,y+5.5); 
  doc.text('NEGRO',139,y+5.5); 
  doc.text('COLOR',154,y+5.5); 
  doc.text('ESCANEO',167,y+5.5); 
  doc.text('A3',192,y+5.5); 
  y+=11; doc.setTextColor(15,23,42); doc.setFont('helvetica','normal');
  var totN=0,totC=0,totE=0,totA=0;
  d.filas.forEach(function(f){
    if(y>265){ doc.addPage(); y=16; }
    var n=Number(f.negro)||0,c=Number(f.color)||0,e=Number(f.escaneo)||0,a=Number(f.a3)||0;
    totN+=n; totC+=c; totE+=e; totA+=a;
    doc.text(String(f.serie).substring(0,18),12,y);
    doc.text(String(f.modelo).substring(0,22),45,y);
    doc.text(String(f.suc).substring(0,22),78,y);
    doc.text(String(f.area).substring(0,37),102,y);
    doc.text(miles(n),148,y, {align:'right'}); 
    doc.text(miles(c),164,y, {align:'right'}); 
    doc.text(miles(e),180,y, {align:'right'}); 
    doc.text(miles(a),196,y, {align:'right'});
    //doc.setFont('helvetica','bold'); doc.text(String(n+c+e+a),182,y); doc.setFont('helvetica','normal');
    y+=6;
    //if(f.suc&&f.suc!=='-'){ doc.setFontSize(7); doc.setTextColor(100,116,139); doc.text('Suc: '+f.suc+'  Area: '+f.area+'  Ubic: '+f.ubic,12,y); doc.setTextColor(15,23,42); doc.setFontSize(10); y+=5; }
  });
  y+=3; doc.setDrawColor(15,23,42); doc.line(10,y,200,y); y+=6;
  doc.setFont('helvetica','bold'); 
  doc.text('TOTALES:',45,y); 
  doc.text(miles(totN),148,y, {align:'right'}); 
  doc.text(miles(totC),164,y, {align:'right'}); 
  doc.text(miles(totE),180,y, {align:'right'}); 
  doc.text(miles(totA),196,y, {align:'right'});

  y+=14; doc.setFont('helvetica','normal'); doc.setFontSize(10);
  doc.text('__________________________', 10, y); doc.text('__________________________', 120, y); y+=6;
  doc.setFontSize(8); doc.text('Firma Tecnico: '+(d.tecnico||''),10,y); doc.text('Firma Cliente',120,y);

  var totalPaginas = doc.getNumberOfPages();
  pie(paginaActual, totalPaginas);

  //y+=8; doc.setFontSize(7); doc.setTextColor(100,116,139); doc.text('Generado por '+(d.usuario||d.usuarioCod||'usuario')+'  -  ECOLOIMP S.A.  -  DT Soluciones Informaticas',10,y);

  var nombre='Conteo_'+(d.codigo||'cliente')+'_'+(d.fecha||'sin-fecha')+'.pdf';
  //if(accion==='ver'){ doc.save(nombre); if(msg) msg.textContent='✅ PDF generado: '+nombre; }
  if(accion === 'ver'){
     window.open(doc.output('bloburl'),'_blank');
  }  return {doc:doc,nombre:nombre,datos:d};
}
async function conteoVerPDF(){ await conteoGenerarPDF('ver'); }

async function conteoGuardarYEnviarCorreo(){
  var msg=document.getElementById('msgConteo');
  // 1) Si el form de conteo está abierto, guardar ese conteo primero con tu función actual
  var form=document.getElementById('formConteo');
  if(form && form.style.display!=='none'){
    try{ if(typeof conteoGuardar==='function') conteoGuardar(); }catch(e){}
    await new Promise(function(r){ setTimeout(r,400); });
  }
  // 2) Generar PDF
  var r=await conteoGenerarPDF('correo');
  if(!r) return;
  // 3) Enviar correo como en Visita: descarga PDF + abre correo con el resumen (el PDF queda descargado para adjuntar)
  r.doc.save(r.nombre);
  var d=r.datos;
  var cuerpo='REPORTE DE CONTEO - ECOLOIMP S.A.%0A%0ACliente: '+encodeURIComponent(d.cliente)+'%0AFecha: '+encodeURIComponent(d.fecha)+'%0ATecnico: '+encodeURIComponent(d.tecnico)+'%0ARegistrado por: '+encodeURIComponent(d.usuario||d.usuarioCod)+'%0AObservacion: '+encodeURIComponent(d.obs||'-')+'%0A%0A'+d.filas.map(function(f){ return 'Serie '+f.serie+' | Negro '+f.negro+' | Color '+f.color+' | Escaneo '+f.escaneo+' | A3 '+f.a3; }).join('%0A')+'%0A%0ASe adjunta PDF: '+encodeURIComponent(r.nombre);
  var para=(document.getElementById('cEmail')?.value||'').trim();
  window.location.href='mailto:'+para+'?subject='+encodeURIComponent('Conteo - '+d.cliente+' - '+d.fecha)+'&body='+cuerpo;
  if(msg) msg.textContent='✅ Conteo guardado, PDF descargado y correo abierto. Adjunta el PDF '+r.nombre+' en el correo.';
}



// ---------- INICIO - UN SOLO LISTENER, UN SOLO POLLING ----------
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(conteoCargarClientes, 300);
  setTimeout(conteoCargarTecnicos, 300);
  const xTecnico = document.getElementById('uTecnico')?.textContent?.trim()||'';
  const elVTecnico = document.getElementById('cTecnico');
  elVTecnico.value = xTecnico;  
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
    const xTecnico = document.getElementById('uTecnico')?.textContent?.trim()||'';
  const elVTecnico = document.getElementById('cTecnico');
  elVTecnico.value = xTecnico; 
}, 1000);



window.conteoCargarClientes = conteoCargarClientes;
window.conteoCargarTecnicos = conteoCargarTecnicos;
window.conteoCargarImpresoras = conteoCargarImpresoras;
window.conteoForzarCargar = conteoForzarCargar;
window.conteoSeleccionarImpresora = conteoSeleccionarImpresora;
window.conteoGuardar = conteoGuardar;
window.conteoFechaLocal = conteoFechaLocal;

