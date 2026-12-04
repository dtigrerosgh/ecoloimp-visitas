<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
<title>ECOLOIMP S.A.</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&display=swap" rel="stylesheet">
<style>
  *{font-family:'Inter',system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif !important}
  body{font-size:14px; line-height:1.5; letter-spacing:-.2px; -webkit-font-smoothing:antialiased}
  input, select, textarea, button{font-family:'Inter',system-ui,sans-serif !important; font-size:13px !important}
  table th{font-size:11px !important; letter-spacing:.5px !important; font-weight:800 !important}
  table td{font-size:12.5px !important; line-height:1.4 !important}
  *{box-sizing:border-box !important}
  @media (max-width:768px){
      #bloqueAutoriza{grid-template-columns:1fr !important}
   #bloqueAutoriza input{width:100% !important}
  }
</style>
<link rel="stylesheet" href="css/style.css">
</head>
<body>


<div id="loginPage">
  <div class="login-card">
    <img src="img/logo.png" alt="ECOLOIMP" class="logo-img">
    <h2>Iniciar Sesión</h2>
    <p style="font-size:11px;color:#64748b;font-weight:700">ECOLOGIA EN IMPRESION S.A.</p>
    <div id="loadStatus" class="status loading">⏳ Cargando automáticamente data/*.txt...</div>
    <div class="input-group"><label>Usuario</label><input id="lgUser" type="text" value="ADMIN"></div>
    <div class="input-group"><label>Contraseña</label><input id="lgPass" type="password" value="112205"></div>
    <button id="btnLogin" class="btn primary" disabled onclick="login()">⏳ Esperando txt...</button>
    <p class="help">Usuarios desde <b>data/usuarios.txt</b> → usuario;password;nombre;tipo</p>
  </div>
  <footer class="login-footer">© 2026 DT Soluciones Informáticas</footer>
</div>

<div id="app">
  <header> 
    <button id="btnDrawer" onclick="abrirDrawer()">☰</button>  
    <div class="header-logo"><img src="img/logo.png" alt="logo"><span></span></div>
    <div class="header-actions">
      <div style="text-align:right;line-height:1.2">
        <div id="uUsuario" style="font-weight:900;font-size:13px;color:#18a957"></div>
        <div id="uName" style="font-weight:700;font-size:12px"></div>
        <small id="uRole" style="color:#64748b;font-size:11px"></small>
      </div>
    </div>
  </header>

<nav class="nav">
  <!-- DRAWER - SOLO SE USA EN CELULAR -->
  <div id="fondoDrawer" onclick="cerrarDrawer()"></div>
<aside id="drawerMenu">
  <div class="drawer-header">
    <div style="display:flex;align-items:center;gap:10px">
      <img src="img/logo.png" style="width:38px;height:38px;object-fit:contain;background:#fff;border-radius:8px;padding:2px">
      <div style="line-height:1.1">
        <div style="font-size:16px;font-weight:900;color:#fff">ECOLOIMP</div>
        <small style="font-size:10px;color:#D1FAE5">ECOLOGIA EN IMPRESION S.A.</small>
      </div>
    </div>
    <button type="button" onclick="cerrarDrawer()">✕</button>
  </div>
  <div id="drawerLinks">
    <button onclick="showPage('bienvenida');cerrarDrawer()">🏠 Bienvenida</button>
    <button onclick="showPage('visitas');cerrarDrawer()">🛠️ Visita Técnica</button>
    <button onclick="showPage('conteo');cerrarDrawer()">🖨️ Conteo de Impresiones</button>
    <button onclick="showPage('inventarios');cerrarDrawer()">📦 Toma de Inventario</button>
    <button onclick="logout();cerrarDrawer()">🚪 Salir</button>
  </div>
  <div style="margin-top:auto;padding:16px;text-align:center;color:#D1FAE5;font-size:11px">© 2026 DT Soluciones Informáticas</div>
</aside>

  <!-- MENU PC - AHORA SÍ DENTRO DEL DIV -->
  <div id="menuPrincipal" class="menu">
    <button data-p="bienvenida" class="active" onclick="showPage('bienvenida')">🏠 Bienvenida</button>
    <button data-p="visitas" onclick="showPage('visitas')">🛠️ Visita Técnica</button>
    <button data-p="conteo" onclick="showPage('conteo'); setTimeout(()=>{ if(window.conteoPonerFechaHoy) window.conteoPonerFechaHoy(); },300); setTimeout(()=>{ if(window.conteoPonerFechaHoy) window.conteoPonerFechaHoy(); },1000);">🖨️ Conteo de Impresiones</button>
    <button data-p="inventarios" onclick="showPage('inventarios')">📦 Toma de Inventario</button>
    <button data-p="salir" onclick="logout()">🚪 Salir</button>
  </div>
</nav>

  <main>
    <!-- 1 BIENVENIDA -->
    <div id="pg-bienvenida" class="page active">
      <div class="card">
        <h2>Bienvenido, <span id="welcomeName"></span> 👋</h2>
        <div class="info-text green">📊 En esta sección puedes visualizar el resumen general del sistema. Aquí se muestra la cantidad total de registros cargados automáticamente desde los archivos .txt de la carpeta data. Te permite verificar que la carga de usuarios, clientes, bodegas, técnicos, impresoras, inventarios y productos fue exitosa antes de iniciar tus labores.</div>
        <div class="kpis" style="margin-top:16px">
          <div class="card kpi"><div class="num" id="kpiUsuarios">0</div><small>usuarios.txt</small></div>
          <div class="card kpi"><div class="num" id="kpiCli">0</div><small>clientes.txt</small></div>
          <div class="card kpi"><div class="num" id="kpiBod">0</div><small>bodegas.txt</small></div>
          <div class="card kpi"><div class="num" id="kpiTec">0</div><small>tecnicos.txt</small></div>
          <div class="card kpi"><div class="num" id="kpiTra">0</div><small>trabajos.txt</small></div>
          <div class="card kpi"><div class="num" id="kpiImp">0</div><small>impresoras.txt</small></div>
          <div class="card kpi"><div class="num" id="kpiInv">0</div><small>inventarios.txt</small></div>
          <div class="card kpi"><div class="num" id="kpiPro">0</div><small>productos.txt</small></div>
          <div class="card kpi" style="background:#f0fdf4"><div class="num" id="kpiTotal" style="color:#16a34a">0</div><small>TOTAL</small></div>
        </div>
      </div>
    </div>

    <!-- 2 VISITA TECNICA - PROFESIONAL -->
<div id="pg-visitas" class="page">
  <div class="card">
<!-- ===== DESCRIPCIÓN DE LA PÁGINA - VISITAS ===== -->
<div style="background:#0f172a;border-radius:14px;padding:16px;margin-bottom:12px;color:#fff">
  <div style="display:flex;align-items:center;gap:10px">
    <div style="background:#18A957;width:44px;height:44px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:22px">🛠️</div>
    <div>
      <div style="font-weight:900;font-size:17px;line-height:1.1">ECOLOIMP S.A. - Visitas</div>
      <div style="font-size:12px;color:#94a3b8;margin-top:2px">Reporte de visita técnica por cliente e impresora</div>
    </div>
  </div>

  <p style="margin:12px 0 0 0;font-size:13.5px;line-height:1.5;color:#e2e8f0">
    En esta página registra la <b style="color:#fff">visita técnica realizada</b> en cada impresora del cliente seleccionado.
    Selecciona el cliente, elige la impresora de la lista, llena los datos de la visita y al final firma el cliente.
    Al enviar, se genera el PDF + TXT y se envía por correo a Administración.
  </p>

  <div style="display:flex;gap:6px;margin-top:12px;flex-wrap:wrap">
    <span style="background:#18A957;padding:5px 10px;border-radius:20px;font-size:11px;font-weight:800">1️⃣ ELIGE CLIENTE</span>
    <span style="background:#334155;padding:5px 10px;border-radius:20px;font-size:11px;font-weight:800">2️⃣ ELIGE IMPRESORA</span>
    <span style="background:#334155;padding:5px 10px;border-radius:20px;font-size:11px;font-weight:800">3️⃣ LLENA VISITA</span>
    <span style="background:#334155;padding:5px 10px;border-radius:20px;font-size:11px;font-weight:800">4️⃣ FIRMA Y ENVÍA</span>
  </div>

  <div style="margin-top:12px;background:#1e293b;border:1px solid #334155;border-radius:10px;padding:10px;font-size:12.5px;line-height:1.5;color:#cbd5e1">
    <b style="color:#fff">📋 Datos de la visita</b> &nbsp;•&nbsp; <b style="color:#fff">🖨️ Serie / Modelo</b> &nbsp;•&nbsp; <b style="color:#fff">✍️ Firma del cliente</b><br>
    <span style="color:#94a3b8">Puedes agregar varias impresoras del mismo cliente antes de enviar. Al enviar se limpian solo las visitas de ese cliente.</span>
  </div>
</div>

    <label style="margin-top:12px">1️⃣ Seleccione Cliente</label>
    <!-- <select id="vCliente" class="form-control" onchange="filtrarImpresorasCliente()"> -->
    <select id="vCliente" class="form-control" onchange="filtrarImpresorasCliente()">         
      <option value="">-- Seleccione un cliente --</option>
    </select>
    <div id="debugDispositivo" style="font-size:11px;color:#64748b;padding:4px"></div>
    <div style="margin-top:15px">
      <div id="listaImpresoras"></div>
      <div id="datosImpresoraSeleccionada" class="printer-details-card"></div>  
      <div id="formDatosVisita"></div>
      <div id="listaVisitasSesion"></div>
      <div id="historialVisitas" style="margin-top:20px"></div>
    </div>

    <div id="firmaCliente">
      <div style="border:2px solid #000;border-radius:12px;padding:12px;background:#f8fafc">
    
    <!-- TITULO A LA IZQ - BOTON LIMPIAR A LA DERECHA -->
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
      <b style="font-size:13px">✍️ FIRMA DE CONFORMIDAD</b>
      <button onclick="limpiarFirma()" type="button" style="background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:5px 12px;font-weight:700;cursor:pointer;align-items: end;">🧹 Limpiar</button>
    </div>

    <canvas id="canvasFirma" width="600" height="250" style="width:100%;height:180px;border:2px dashed #94a3b8;border-radius:8px;touch-action:none;background:#fff;display:block"></canvas>
    <div id="estadoFirma" style="font-size:11px;color:#64748b;margin-top:6px">Si no firma aquí, quedará la línea para firmar a mano en el PDF</div>
  </div>

  <!-- NOMBRE Y EMAIL EN UNA SOLA LINEA CON LABEL -->
  <div id="bloqueAutoriza" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:12px;width:100%;box-sizing:border-box">
    <div style="width:100%;box-sizing:border-box">
      <label style="display:block;font-weight:700;font-size:13px;margin-bottom:6px">Nombre del cliente que autoriza</label>
      <input id="vAutoriza" placeholder="Ej: Juan Perez" style="width:100%;box-sizing:border-box;padding:10px;border:1px solid #e2e8f0;border-radius:8px">
    </div>
    <div style="width:100%;box-sizing:border-box">
      <label style="display:block;font-weight:700;font-size:13px;margin-bottom:6px">Copia Email</label>
      <input id="vEmail" placeholder="cliente@empresa.com" style="width:100%;box-sizing:border-box;padding:10px;border:1px solid #e2e8f0;border-radius:8px">
    </div>
  </div>
</div>

<div style="width:100%;box-sizing:border-box"></div>
  <button onclick="enviarCorreoVisita()" style="width:100%;box-sizing:border-box;padding:12px;border-radius:10px;font-weight:800">✅ Graba Archivos y Envia Correo</button>
</div>

<div id="vMessage" style="margin-top:10px;font-size:13px;font-weight:700;"></div>
</div>

<!-- 3 CONTEO -->
<div id="pg-conteo" class="page">
  <div class="card">
<div style="background:#18A957;color:#fff;padding:14px;border-radius:14px 14px 0 0;font-weight:900;text-align:center;font-size:16px">🖨️ ECOLOIMP - Conteos</div>
<div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:14px">
  <div style="font-weight:900;font-size:14px;margin-bottom:10px">📋 Datos del Conteo</div>

  <div class="gridFechaTecnico">
    <div>
      <label style="font-weight:800;font-size:12px">📅 FECHA</label>
      <input id="cFecha" type="date" style="width:100%;margin-top:4px;padding:12px;border:2px solid #e2e8f0;border-radius:10px;font-size:15px;background:#fff">
    </div>
    <div>
      <label style="font-weight:800;font-size:12px">👨‍🔧 TÉCNICO</label>
      <div style="display:flex;gap:6px;margin-top:4px">
        <select id="cTecnico" onclick="conteoCargarTecnicos()" onfocus="conteoCargarTecnicos()" style="flex:1;padding:12px;border:2px solid #e2e8f0;border-radius:10px;font-size:15px">
          <option value="">-- Seleccione Técnico --</option>
        </select>
      </div>
      <div id="cInfoTecnicos" style="font-size:11px;color:#64748b;margin-top:4px"></div>
    </div>
  </div>

  <div style="margin-top:10px">
    <label style="font-weight:800;font-size:12px">📝 OBSERVACIÓN</label>
    <input id="cObs" placeholder="Opcional - Ej: Toner bajo, Atasco..." style="width:100%;margin-top:4px;padding:12px;border:2px solid #e2e8f0;border-radius:10px">
  </div>
  <!-- ❌ BORRADO el segundo <div id="cInfoTecnicos"> que tenías aquí duplicado -->
</div>
  </div>

  <!-- 2. SELECCIONAR CLIENTE -->
  <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:14px;margin-top:12px">
    <label style="font-weight:800;font-size:12px">👤 CLIENTE</label>
    <select id="cCliente" onchange="conteoCargarImpresoras()" oninput="conteoCargarImpresoras()" style="width:100%;margin-top:6px;padding:12px;border:2px solid #e2e8f0;border-radius:10px;font-size:15px">
      <option value="">-- Seleccione Cliente --</option>
    </select>
    <button onclick="conteoForzarCargar()" style="width:100%;margin-top:10px;background:#0f172a;color:#fff;border:0;border-radius:10px;padding:14px;font-weight:900;font-size:15px">🔍 VER IMPRESORAS DE ESTE CLIENTE</button>
    <div id="cInfoCliente" style="margin-top:8px;font-size:13px;color:#64748b"></div>
    <div id="cInfoImpresoras" style="margin-top:4px;font-size:12px;color:#18A957;font-weight:800"></div>
    <div id="debugConteo" style="margin-top:6px;font-size:11px;color:#ef4444;white-space:pre-wrap"></div>
  </div>

  <!-- 3. LISTA DE IMPRESORAS -->
  <div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;margin-top:12px;overflow:hidden">
    <table id="tablaImpresorasConteo" style="width:100%;border-collapse:collapse">
      <thead>
        <tr style="background:#18A957;color:#fff">
          <th style="padding:10px 8px;text-align:left">🔢 SERIE</th>
          <th style="padding:10px 8px;text-align:center">➡️</th>
        </tr>
      </thead>
      <tbody id="listaImpresorasConteo">
        <tr><td colspan="2" style="text-align:center;color:#94a3b8;padding:16px">Selecciona un cliente para ver sus impresoras</td></tr>
      </tbody>
    </table>
  </div>

  <!-- 4. FORM - SOLO LOS 4 CONTEOS + GUARDAR -->
  <div id="formConteo" style="display:none;background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:14px;margin-top:12px">
    <div id="cImpresoraSel" style="background:#0f172a;color:#fff;padding:12px;border-radius:10px;font-weight:800;text-align:center"></div>
    <div style="overflow-x:auto;margin-top:12px">
      <table style="width:100%;border-collapse:collapse;min-width:520px">
        <thead><tr style="background:#0f172a;color:#fff">
          <th style="padding:8px;text-align:center;font-size:11px">⚫ NEGRO</th>
          <th style="padding:8px;text-align:center;font-size:11px">🎨 COLOR</th>
          <th style="padding:8px;text-align:center;font-size:11px">📄 ESCANEO</th>
          <th style="padding:8px;text-align:center;font-size:11px">📐 A3</th>
        </tr></thead>
        <tbody><tr>
          <td style="padding:6px"><input id="cNegro" type="number" placeholder="0" inputmode="numeric" style="width:100%;padding:12px 6px;border:2px solid #e2e8f0;border-radius:8px;font-size:16px;font-weight:800;text-align:center"></td>
          <td style="padding:6px"><input id="cColor" type="number" placeholder="0" inputmode="numeric" style="width:100%;padding:12px 6px;border:2px solid #e2e8f0;border-radius:8px;font-size:16px;font-weight:800;text-align:center"></td>
          <td style="padding:6px"><input id="cEscaneo" type="number" placeholder="0" inputmode="numeric" style="width:100%;padding:12px 6px;border:2px solid #e2e8f0;border-radius:8px;font-size:16px;font-weight:800;text-align:center"></td>
          <td style="padding:6px"><input id="cA3" type="number" placeholder="0" inputmode="numeric" style="width:100%;padding:12px 6px;border:2px solid #e2e8f0;border-radius:8px;font-size:16px;font-weight:800;text-align:center"></td>
        </tr></tbody>
      </table>
    </div>
    <button id="btnGuardarConteo" onclick="conteoGuardar()" style="width:100%;margin-top:12px;background:#18A957;color:#fff;border:0;border-radius:12px;padding:14px;font-weight:900;font-size:16px">💾 Guardar Conteo</button>
  </div>

</div>

    <!-- 4 INVENTARIO -->
    <div id="pg-inventarios" class="page">
      <div class="card">
        <h3>📦 Toma de Inventario</h3>
        <div class="info-text purple">📦 Aquí realizas la verificación física de existencias. Filtra por bodega y busca por código de producto, código alterno o nombre. El sistema te muestra el saldo teórico según inventarios.txt. Úsalo para comparar stock físico vs sistema, detectar productos críticos con saldo ≤2 y tomar decisiones de reposición.</div>
        <div class="grid2" style="margin-top:12px">
          <div><label>Bodega</label><select id="fBod" class="form-control" onchange="renderInventarios()"><option value="">Todas</option></select></div>
          <div><label>Buscar</label><input id="fTxt" class="form-control" placeholder="Producto, Alterno, Nombre" oninput="renderInventarios()"></div>
        </div>
        <p style="font-size:12px;margin-top:12px;font-weight:700">Mostrando <span id="invCount">0</span> productos</p>
        <div class="table-wrap"><table><thead><tr><th>Bodega</th><th>Producto</th><th>Alterno</th><th>Nombre</th><th>Saldo</th></tr></thead><tbody id="invBody"></tbody></table></div>
      </div>
    </div>
  </main>

  <footer class="app-footer">© 2026 DT Soluciones Informáticas - Desarrollado para ECOLOIMP S.A.</footer>
</div>

<script src="js/app.js?v=141"></script>
<script src="js/jspdf.min.js"></script>
<script src="js/visita.js?date=20261126"></script>
<script src="js/conteo.js?v=122"></script>
<script src="js/inventario.js"></script>


</body>

</html>
