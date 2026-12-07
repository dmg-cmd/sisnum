// ============================================================================
// desktop/SisteNumeLauncher.cs
// Lanzador autocontenido con Servidor HTTP LAN integrado (.NET Framework 4.x)
// - Sirve la app web en http://0.0.0.0:8765 (sin requerir permisos de Admin)
// - Permite que todos los alumnos en la Wi-Fi/LAN se conecten desde el celular
// - Abre SisteNume para el docente en ventana limpia maximizada
// ============================================================================
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.IO.Compression;
using System.Net;
using System.Net.NetworkInformation;
using System.Net.Sockets;
using System.Reflection;
using System.Text;
using System.Threading;
using System.Web.Script.Serialization;
using System.Windows.Forms;
using System.Xml;

namespace SisteNumeDesktop
{
    internal static class Program
    {
        private const string PrefijoRecurso = "app/";
        private static string _carpetaWww;
        private static int _puerto = 8765;
        private static readonly SalaAula _sala = new SalaAula();
        private static readonly JavaScriptSerializer _json = new JavaScriptSerializer { MaxJsonLength = 4 * 1024 * 1024 };

        [STAThread]
        private static void Main(string[] args)
        {
            try
            {
                string carpetaBase = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    "SisteNume"
                );
                _carpetaWww = Path.Combine(carpetaBase, "www");
                string carpetaPerfil = Path.Combine(carpetaBase, "profile");

                Directory.CreateDirectory(_carpetaWww);
                Directory.CreateDirectory(carpetaPerfil);

                ExtraerRecursosEmbebidos(_carpetaWww);

                // Iniciar servidor HTTP LAN en hilo de fondo (sin permisos Admin)
                TcpListener listener = IniciarServidorTcp(out _puerto);
                Thread hiloServidor = new Thread(() => BucleServidor(listener)) { IsBackground = true };
                hiloServidor.Start();

                bool iniciarPizarron = false;
                foreach (string arg in args)
                {
                    if (string.Equals(arg, "--pizarron", StringComparison.OrdinalIgnoreCase))
                        iniciarPizarron = true;
                }

                string urlLocal = string.Format("http://127.0.0.1:{0}/", _puerto);
                if (iniciarPizarron) urlLocal += "?pizarron=1";

                Process procNavegador = AbrirVentanaDocente(urlLocal, carpetaPerfil);

                // Mantener vivo el servidor LAN desde la bandeja del sistema
                // (No cerrar al salir el proceso lanzador de Edge/Chrome, ya que Chromium delega la ventana)
                Application.EnableVisualStyles();
                Application.SetCompatibleTextRenderingDefault(false);
                Application.Run(new TrayHostContext(urlLocal, _puerto, ObtenerIpsLan(), listener));
            }
            catch (Exception ex)
            {
                MessageBox.Show(
                    "Ocurrió un error al iniciar SisteNume:\n\n" + ex.Message,
                    "SisteNume — Error",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
            }
        }

        private static TcpListener IniciarServidorTcp(out int puertoElegido)
        {
            int[] puertos = new[] { 8765, 8766, 8767, 8780, 0 };
            foreach (int p in puertos)
            {
                try
                {
                    TcpListener l = new TcpListener(IPAddress.Any, p);
                    l.Start();
                    puertoElegido = ((IPEndPoint)l.LocalEndpoint).Port;
                    return l;
                }
                catch
                {
                    // Probar siguiente puerto
                }
            }
            throw new Exception("No se pudo abrir ningún puerto local para el servidor LAN.");
        }

        private static void BucleServidor(TcpListener listener)
        {
            while (true)
            {
                try
                {
                    TcpClient cliente = listener.AcceptTcpClient();
                    ThreadPool.QueueUserWorkItem(_ => ManejarCliente(cliente));
                }
                catch
                {
                    break;
                }
            }
        }

        private static void ManejarCliente(TcpClient cliente)
        {
            using (cliente)
            {
                cliente.ReceiveTimeout = 5000;
                cliente.SendTimeout = 5000;
                try
                {
                    NetworkStream ns = cliente.GetStream();
                    byte[] buffer = new byte[65536];
                    int totalLeido = 0;
                    int finHeader = -1;

                    while (totalLeido < buffer.Length)
                    {
                        int n = ns.Read(buffer, totalLeido, buffer.Length - totalLeido);
                        if (n <= 0) break;
                        totalLeido += n;
                        finHeader = BuscarFinHeaders(buffer, totalLeido);
                        if (finHeader >= 0) break;
                    }
                    if (finHeader < 0) return;

                    string headerTxt = Encoding.UTF8.GetString(buffer, 0, finHeader);
                    string[] lineas = headerTxt.Split(new[] { "\r\n" }, StringSplitOptions.None);
                    if (lineas.Length == 0) return;

                    string[] partesReq = lineas[0].Split(' ');
                    if (partesReq.Length < 2) return;

                    string metodo = partesReq[0].ToUpperInvariant();
                    string rutaCompleta = partesReq[1];
                    int contentLength = 0;

                    for (int i = 1; i < lineas.Length; i++)
                    {
                        int idx = lineas[i].IndexOf(':');
                        if (idx > 0)
                        {
                            string k = lineas[i].Substring(0, idx).Trim();
                            string v = lineas[i].Substring(idx + 1).Trim();
                            if (k.Equals("Content-Length", StringComparison.OrdinalIgnoreCase))
                                int.TryParse(v, out contentLength);
                        }
                    }

                    int inicioBody = finHeader + 4;
                    int yaEnBody = Math.Max(0, totalLeido - inicioBody);
                    byte[] bodyBytes = new byte[Math.Max(contentLength, yaEnBody)];
                    if (yaEnBody > 0) Array.Copy(buffer, inicioBody, bodyBytes, 0, yaEnBody);

                    int faltan = contentLength - yaEnBody;
                    int offset = yaEnBody;
                    while (faltan > 0)
                    {
                        int n = ns.Read(bodyBytes, offset, faltan);
                        if (n <= 0) break;
                        offset += n;
                        faltan -= n;
                    }
                    string bodyTxt = contentLength > 0 ? Encoding.UTF8.GetString(bodyBytes, 0, contentLength) : "";

                    string path = rutaCompleta;
                    string query = "";
                    int qIdx = rutaCompleta.IndexOf('?');
                    if (qIdx >= 0)
                    {
                        path = rutaCompleta.Substring(0, qIdx);
                        query = rutaCompleta.Substring(qIdx + 1);
                    }

                    if (metodo == "OPTIONS")
                    {
                        EnviarRespuesta(ns, "204 No Content", "text/plain", new byte[0]);
                        return;
                    }

                    if (path.StartsWith("/api/aula/", StringComparison.OrdinalIgnoreCase))
                    {
                        bool esLocal = false;
                        try
                        {
                            IPEndPoint ep = cliente.Client.RemoteEndPoint as IPEndPoint;
                            if (ep != null && IPAddress.IsLoopback(ep.Address)) esLocal = true;
                        }
                        catch { }

                        ManejarApiAula(ns, metodo, path.ToLowerInvariant(), query, bodyTxt, esLocal);
                        return;
                    }

                    ServirArchivoEstatico(ns, path);
                }
                catch
                {
                    // Ignorar desconexiones abruptas de clientes móviles
                }
            }
        }

        private static void ManejarApiAula(NetworkStream ns, string metodo, string path, string query, string bodyTxt, bool esLocal)
        {
            try
            {
                if (path == "/api/aula/info")
                {
                    var adaptadores = ObtenerAdaptadoresLan();
                    var soloIps = new List<string>();
                    foreach (var a in adaptadores) soloIps.Add(Convert.ToString(a["ip"]));
                    var resp = new Dictionary<string, object>
                    {
                        { "ok", true },
                        { "puerto", _puerto },
                        { "ips", soloIps },
                        { "adaptadores", adaptadores },
                        { "esLocal", esLocal }
                    };
                    EnviarJson(ns, resp);
                    return;
                }

                if (path == "/api/aula/estado")
                {
                    string alumnoId = ExtraerParametroQuery(query, "alumnoId");
                    // Los clientes remotos (celulares) siempre reciben vista ultraligera de alumno
                    string rol = esLocal ? ExtraerParametroQuery(query, "rol") : "alumno";
                    int revCliente = -1;
                    int.TryParse(ExtraerParametroQuery(query, "rev"), out revCliente);
                    EnviarJson(ns, _sala.ObtenerEstado(alumnoId, rol, revCliente));
                    return;
                }

                // Endpoints exclusivos del servidor docente (máquina local)
                bool esEndpointDocente =
                    path == "/api/aula/listas" ||
                    path == "/api/aula/configurar" ||
                    path == "/api/aula/importar_lista" ||
                    path == "/api/aula/iniciar" ||
                    path == "/api/aula/revelar" ||
                    path == "/api/aula/siguiente" ||
                    path == "/api/aula/reiniciar" ||
                    path == "/api/aula/evolucion" ||
                    path == "/api/aula/exportar.csv" ||
                    path == "/api/aula/exportar.xls";

                if (esEndpointDocente && !esLocal)
                {
                    EnviarRespuesta(ns, "403 Forbidden", "application/json; charset=utf-8", Encoding.UTF8.GetBytes("{\"ok\":false,\"error\":\"Solo el equipo del docente puede usar esta acción.\"}"));
                    return;
                }

                if (path == "/api/aula/listas")
                {
                    EnviarJson(ns, _sala.ListarArchivosCursos());
                    return;
                }

                if (metodo == "POST" && path == "/api/aula/configurar")
                {
                    var data = _json.Deserialize<Dictionary<string, object>>(bodyTxt) ?? new Dictionary<string, object>();
                    string modo = data.ContainsKey("modo") ? Convert.ToString(data["modo"]) : "anonimo";
                    string archivo = data.ContainsKey("archivoLista") ? Convert.ToString(data["archivoLista"]) : "";
                    EnviarJson(ns, _sala.ConfigurarModo(modo, archivo));
                    return;
                }

                if (metodo == "POST" && path == "/api/aula/importar_lista")
                {
                    var data = _json.Deserialize<Dictionary<string, object>>(bodyTxt) ?? new Dictionary<string, object>();
                    string nombreArchivo = data.ContainsKey("nombreArchivo") ? Convert.ToString(data["nombreArchivo"]) : "curso_importado.csv";
                    string contenido = data.ContainsKey("contenido") ? Convert.ToString(data["contenido"]) : "";
                    bool esBase64 = data.ContainsKey("esBase64") && Convert.ToBoolean(data["esBase64"]);
                    EnviarJson(ns, _sala.ImportarListaDocente(nombreArchivo, contenido, esBase64));
                    return;
                }

                if (path == "/api/aula/evolucion")
                {
                    EnviarJson(ns, _sala.ObtenerEvolucion());
                    return;
                }

                if (path == "/api/aula/exportar.xls")
                {
                    string xls = _sala.GenerarExcelMultiHojaXml();
                    byte[] contenido = Encoding.UTF8.GetBytes(xls);
                    EnviarRespuesta(ns, "200 OK", "application/vnd.ms-excel; charset=utf-8", contenido, "Content-Disposition: attachment; filename=\"SisteNume_Estadisticas.xls\"\r\n");
                    return;
                }

                if (path == "/api/aula/exportar.csv")
                {
                    string csv = _sala.GenerarCsvNotas();
                    byte[] bom = new byte[] { 0xEF, 0xBB, 0xBF };
                    byte[] contenido = Encoding.UTF8.GetBytes(csv);
                    byte[] total = new byte[bom.Length + contenido.Length];
                    Buffer.BlockCopy(bom, 0, total, 0, bom.Length);
                    Buffer.BlockCopy(contenido, 0, total, bom.Length, contenido.Length);
                    EnviarRespuesta(ns, "200 OK", "text/csv; charset=utf-8", total, "Content-Disposition: attachment; filename=\"SisteNume_Notas.csv\"\r\n");
                    return;
                }

                if (metodo == "POST" && path == "/api/aula/unirse")
                {
                    var data = _json.Deserialize<Dictionary<string, object>>(bodyTxt) ?? new Dictionary<string, object>();
                    string nombre = data.ContainsKey("nombre") ? Convert.ToString(data["nombre"]) : "";
                    EnviarJson(ns, _sala.Unirse(nombre));
                    return;
                }

                if (metodo == "POST" && path == "/api/aula/iniciar")
                {
                    var data = _json.Deserialize<Dictionary<string, object>>(bodyTxt) ?? new Dictionary<string, object>();
                    EnviarJson(ns, _sala.Iniciar(data));
                    return;
                }

                if (metodo == "POST" && path == "/api/aula/responder")
                {
                    var data = _json.Deserialize<Dictionary<string, object>>(bodyTxt) ?? new Dictionary<string, object>();
                    string alumnoId = data.ContainsKey("alumnoId") ? Convert.ToString(data["alumnoId"]) : "";
                    int opcion = data.ContainsKey("opcion") ? Convert.ToInt32(data["opcion"]) : -1;
                    string valorHex = data.ContainsKey("valorHex") ? Convert.ToString(data["valorHex"]) : "";
                    EnviarJson(ns, _sala.Responder(alumnoId, opcion, valorHex));
                    return;
                }

                if (metodo == "POST" && path == "/api/aula/revelar")
                {
                    EnviarJson(ns, _sala.Revelar());
                    return;
                }

                if (metodo == "POST" && path == "/api/aula/siguiente")
                {
                    EnviarJson(ns, _sala.Siguiente());
                    return;
                }

                if (metodo == "POST" && path == "/api/aula/reiniciar")
                {
                    var data = string.IsNullOrWhiteSpace(bodyTxt)
                        ? new Dictionary<string, object>()
                        : (_json.Deserialize<Dictionary<string, object>>(bodyTxt) ?? new Dictionary<string, object>());
                    bool limpiarAlumnos = data.ContainsKey("limpiarAlumnos") && Convert.ToBoolean(data["limpiarAlumnos"]);
                    EnviarJson(ns, _sala.Reiniciar(limpiarAlumnos));
                    return;
                }

                EnviarRespuesta(ns, "404 Not Found", "application/json; charset=utf-8", Encoding.UTF8.GetBytes("{\"ok\":false,\"error\":\"Ruta API no encontrada\"}"));
            }
            catch (Exception ex)
            {
                var err = new Dictionary<string, object> { { "ok", false }, { "error", ex.Message } };
                EnviarJson(ns, err, "400 Bad Request");
            }
        }

        private static void ServirArchivoEstatico(NetworkStream ns, string path)
        {
            string limpio = Uri.UnescapeDataString(path).TrimStart('/');
            if (string.IsNullOrEmpty(limpio)) limpio = "index.html";
            if (limpio.Contains(".."))
            {
                EnviarRespuesta(ns, "403 Forbidden", "text/plain", Encoding.UTF8.GetBytes("Acceso denegado"));
                return;
            }

            string rutaArchivo = Path.Combine(_carpetaWww, limpio.Replace('/', Path.DirectorySeparatorChar));
            if (!File.Exists(rutaArchivo))
            {
                EnviarRespuesta(ns, "404 Not Found", "text/plain", Encoding.UTF8.GetBytes("Archivo no encontrado"));
                return;
            }

            byte[] bytes = File.ReadAllBytes(rutaArchivo);
            string ext = Path.GetExtension(rutaArchivo).ToLowerInvariant();
            string mime = "application/octet-stream";
            if (ext == ".html") mime = "text/html; charset=utf-8";
            else if (ext == ".css") mime = "text/css; charset=utf-8";
            else if (ext == ".js") mime = "application/javascript; charset=utf-8";
            else if (ext == ".json") mime = "application/json; charset=utf-8";
            else if (ext == ".svg") mime = "image/svg+xml";
            else if (ext == ".png") mime = "image/png";

            EnviarRespuesta(ns, "200 OK", mime, bytes);
        }

        private static void EnviarJson(NetworkStream ns, object obj, string status = "200 OK")
        {
            string txt = _json.Serialize(obj);
            EnviarRespuesta(ns, status, "application/json; charset=utf-8", Encoding.UTF8.GetBytes(txt));
        }

        private static void EnviarRespuesta(NetworkStream ns, string status, string contentType, byte[] body, string extraHeaders = "")
        {
            string headers = string.Format(
                "HTTP/1.1 {0}\r\nContent-Type: {1}\r\nContent-Length: {2}\r\n{3}Cache-Control: no-store\r\nAccess-Control-Allow-Origin: *\r\nAccess-Control-Allow-Methods: GET, POST, OPTIONS\r\nAccess-Control-Allow-Headers: Content-Type\r\nConnection: close\r\n\r\n",
                status,
                contentType,
                body.Length,
                extraHeaders ?? ""
            );
            byte[] hBytes = Encoding.ASCII.GetBytes(headers);
            ns.Write(hBytes, 0, hBytes.Length);
            if (body.Length > 0) ns.Write(body, 0, body.Length);
        }

        private static int BuscarFinHeaders(byte[] buf, int len)
        {
            for (int i = 0; i <= len - 4; i++)
            {
                if (buf[i] == 13 && buf[i + 1] == 10 && buf[i + 2] == 13 && buf[i + 3] == 10)
                    return i;
            }
            return -1;
        }

        private static string ExtraerParametroQuery(string query, string clave)
        {
            if (string.IsNullOrEmpty(query)) return "";
            foreach (string par in query.Split('&'))
            {
                int eq = par.IndexOf('=');
                if (eq > 0 && par.Substring(0, eq).Equals(clave, StringComparison.OrdinalIgnoreCase))
                    return Uri.UnescapeDataString(par.Substring(eq + 1));
            }
            return "";
        }

        private static List<Dictionary<string, object>> ObtenerAdaptadoresLan()
        {
            var lista = new List<Dictionary<string, object>>();
            var vistos = new HashSet<string>();
            try
            {
                foreach (NetworkInterface ni in NetworkInterface.GetAllNetworkInterfaces())
                {
                    if (ni.OperationalStatus != OperationalStatus.Up) continue;
                    if (ni.NetworkInterfaceType == NetworkInterfaceType.Loopback) continue;

                    string desc = (ni.Description ?? "").ToLowerInvariant();
                    string nom = ni.Name ?? ni.Description ?? "Red";
                    bool esVirtual = desc.Contains("virtual") || desc.Contains("vmware") || desc.Contains("vbox") ||
                                     desc.Contains("hyper-v") || desc.Contains("wsl") || desc.Contains("docker") ||
                                     desc.Contains("vpn") || desc.Contains("tailscale") || desc.Contains("zerotier") ||
                                     nom.ToLowerInvariant().Contains("vethernet");
                    bool esWifi = ni.NetworkInterfaceType == NetworkInterfaceType.Wireless80211 ||
                                  nom.ToLowerInvariant().Contains("wi-fi") || nom.ToLowerInvariant().Contains("wifi");

                    int prioridad = esVirtual ? 3 : (esWifi ? 1 : 2);

                    foreach (UnicastIPAddressInformation addr in ni.GetIPProperties().UnicastAddresses)
                    {
                        if (addr.Address.AddressFamily == AddressFamily.InterNetwork)
                        {
                            string ip = addr.Address.ToString();
                            if (ip.StartsWith("169.254.") || vistos.Contains(ip)) continue;
                            vistos.Add(ip);
                            string etiqueta = string.Format("{0}{1} — {2}", nom, esVirtual ? " (Virtual)" : "", ip);
                            lista.Add(new Dictionary<string, object>
                            {
                                { "ip", ip },
                                { "nombre", nom },
                                { "etiqueta", etiqueta },
                                { "esVirtual", esVirtual },
                                { "prioridad", prioridad }
                            });
                        }
                    }
                }
            }
            catch { }

            lista.Sort((a, b) => Convert.ToInt32(a["prioridad"]).CompareTo(Convert.ToInt32(b["prioridad"])));

            if (lista.Count == 0)
            {
                lista.Add(new Dictionary<string, object>
                {
                    { "ip", "127.0.0.1" },
                    { "nombre", "Local" },
                    { "etiqueta", "Local — 127.0.0.1" },
                    { "esVirtual", false },
                    { "prioridad", 9 }
                });
            }
            return lista;
        }

        private static List<string> ObtenerIpsLan()
        {
            var ips = new List<string>();
            foreach (var a in ObtenerAdaptadoresLan())
                ips.Add(Convert.ToString(a["ip"]));
            return ips;
        }

        private static void ExtraerRecursosEmbebidos(string carpetaDestino)
        {
            Assembly ensamblado = Assembly.GetExecutingAssembly();
            foreach (string nombre in ensamblado.GetManifestResourceNames())
            {
                if (!nombre.StartsWith(PrefijoRecurso, StringComparison.OrdinalIgnoreCase))
                    continue;

                string rutaRelativa = nombre.Substring(PrefijoRecurso.Length).Replace('/', Path.DirectorySeparatorChar);
                string rutaFinal = Path.Combine(carpetaDestino, rutaRelativa);
                string dirPadre = Path.GetDirectoryName(rutaFinal);
                if (!string.IsNullOrEmpty(dirPadre)) Directory.CreateDirectory(dirPadre);

                using (Stream origen = ensamblado.GetManifestResourceStream(nombre))
                {
                    if (origen == null) continue;
                    using (FileStream destino = new FileStream(rutaFinal, FileMode.Create, FileAccess.Write, FileShare.Read))
                    {
                        origen.CopyTo(destino);
                    }
                }
            }
        }

        private static Process AbrirVentanaDocente(string url, string carpetaPerfil)
        {
            string navegador = BuscarNavegadorChromium();
            if (!string.IsNullOrEmpty(navegador))
            {
                string argumentos = string.Format(
                    "--app=\"{0}\" --user-data-dir=\"{1}\" --start-maximized --no-first-run --no-default-browser-check",
                    url,
                    carpetaPerfil
                );
                return Process.Start(new ProcessStartInfo
                {
                    FileName = navegador,
                    Arguments = argumentos,
                    UseShellExecute = false
                });
            }

            return Process.Start(new ProcessStartInfo
            {
                FileName = url,
                UseShellExecute = true
            });
        }

        private static string BuscarNavegadorChromium()
        {
            string pf86 = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86);
            string pf = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles);
            string local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);

            string[] candidatos = new[]
            {
                Path.Combine(pf86, "Microsoft", "Edge", "Application", "msedge.exe"),
                Path.Combine(pf, "Microsoft", "Edge", "Application", "msedge.exe"),
                Path.Combine(local, "Microsoft", "Edge", "Application", "msedge.exe"),
                Path.Combine(pf, "Google", "Chrome", "Application", "chrome.exe"),
                Path.Combine(pf86, "Google", "Chrome", "Application", "chrome.exe"),
                Path.Combine(local, "Google", "Chrome", "Application", "chrome.exe"),
                Path.Combine(pf, "BraveSoftware", "Brave-Browser", "Application", "brave.exe"),
                Path.Combine(pf86, "BraveSoftware", "Brave-Browser", "Application", "brave.exe")
            };

            foreach (string ruta in candidatos)
            {
                if (!string.IsNullOrEmpty(ruta) && File.Exists(ruta))
                    return ruta;
            }
            return null;
        }
    }

    // ---- Icono en la bandeja del sistema para mantener vivo el servidor LAN ----
    internal class TrayHostContext : ApplicationContext
    {
        private readonly NotifyIcon _tray;
        private readonly TcpListener _listener;

        public TrayHostContext(string url, int puerto, List<string> ips, TcpListener listener)
        {
            _listener = listener;
            string ipPrincipal = (ips != null && ips.Count > 0) ? ips[0] : "127.0.0.1";

            ContextMenuStrip menu = new ContextMenuStrip();
            menu.Items.Add("Abrir SisteNume (Docente)", null, (s, e) =>
            {
                Process.Start(new ProcessStartInfo { FileName = url, UseShellExecute = true });
            });
            menu.Items.Add("Copiar URL LAN (" + ipPrincipal + ":" + puerto + ")", null, (s, e) =>
            {
                try { Clipboard.SetText("http://" + ipPrincipal + ":" + puerto); } catch { }
            });
            menu.Items.Add(new ToolStripSeparator());
            menu.Items.Add("Cerrar servidor LAN y salir", null, (s, e) => Salir());

            _tray = new NotifyIcon
            {
                Icon = System.Drawing.Icon.ExtractAssociatedIcon(Application.ExecutablePath) ?? System.Drawing.SystemIcons.Application,
                Text = "SisteNume — Servidor Aula LAN (" + ipPrincipal + ":" + puerto + ")",
                ContextMenuStrip = menu,
                Visible = true
            };

            _tray.DoubleClick += (s, e) =>
            {
                Process.Start(new ProcessStartInfo { FileName = url, UseShellExecute = true });
            };

            try
            {
                _tray.ShowBalloonTip(
                    3500,
                    "SisteNume — Servidor Aula LAN activo",
                    "Los alumnos pueden conectarse en http://" + ipPrincipal + ":" + puerto + "\nClic derecho en este icono para cerrar el servidor.",
                    ToolTipIcon.Info
                );
            }
            catch { }
        }

        private void Salir()
        {
            try { _tray.Visible = false; _tray.Dispose(); } catch { }
            try { _listener.Stop(); } catch { }
            ExitThread();
        }
    }

    // ---- Estado en memoria de la sala de competencia LAN ----
    internal class AlumnoInfo
    {
        public string Id;
        public string Nombre;
        public int Puntos;
        public int Aciertos;
        public int Respondidas;
    }

    internal class EstadisticaTema
    {
        public int Aciertos;
        public int Total;
    }

    internal class SalaAula
    {
        private readonly object _lock = new object();
        private int _rev = 1;
        private string _fase = "lobby"; // lobby | pregunta | revelada | final
        private string _modoParticipacion = "anonimo"; // anonimo | examen
        private string _archivoListaActual = "";
        private List<string> _listaOficial = new List<string>();
        private string _tituloCompetencia = "Competencia de Sistemas de Numeración";
        private List<Dictionary<string, object>> _preguntas = new List<Dictionary<string, object>>();
        private int _indicePregunta = 0;
        private DateTime _inicioPreguntaUtc = DateTime.UtcNow;
        private readonly Dictionary<string, AlumnoInfo> _alumnos = new Dictionary<string, AlumnoInfo>();
        private readonly Dictionary<string, int> _respuestasActuales = new Dictionary<string, int>();
        private readonly Dictionary<string, string> _respuestasValorActuales = new Dictionary<string, string>();
        private readonly List<Dictionary<string, object>> _escalaRondaActual = new List<Dictionary<string, object>>();
        private readonly Dictionary<string, EstadisticaTema> _statsTema = new Dictionary<string, EstadisticaTema>();

        private string ObtenerCarpetaListas()
        {
            string dir = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "lista_alumnos");
            if (!Directory.Exists(dir))
            {
                try { Directory.CreateDirectory(dir); } catch { }
            }
            return dir;
        }

        private string ObtenerCarpetaEstadisticas()
        {
            string dir = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "estadisticas");
            if (!Directory.Exists(dir))
            {
                try { Directory.CreateDirectory(dir); } catch { }
            }
            return dir;
        }

        private readonly JavaScriptSerializer _serHist = new JavaScriptSerializer { MaxJsonLength = 8 * 1024 * 1024 };

        public Dictionary<string, object> ImportarListaDocente(string nombreArchivo, string contenido, bool esBase64)
        {
            lock (_lock)
            {
                if (string.IsNullOrWhiteSpace(contenido))
                    return new Dictionary<string, object> { { "ok", false }, { "error", "El contenido de la lista está vacío." } };

                string limpio = Path.GetFileName((nombreArchivo ?? "curso_nuevo").Trim());
                foreach (char c in Path.GetInvalidFileNameChars()) limpio = limpio.Replace(c, '_');
                string ext = Path.GetExtension(limpio).ToLowerInvariant();
                if (ext != ".xlsx" && ext != ".csv" && ext != ".txt")
                    limpio += ".csv";

                string ruta = Path.Combine(ObtenerCarpetaListas(), limpio);
                if (esBase64)
                {
                    byte[] bytes = Convert.FromBase64String(contenido);
                    File.WriteAllBytes(ruta, bytes);
                }
                else
                {
                    File.WriteAllText(ruta, contenido, Encoding.UTF8);
                }
                return ConfigurarModo("examen", limpio);
            }
        }

        private Dictionary<string, object> CargarHistorialDisco()
        {
            string rutaJson = Path.Combine(ObtenerCarpetaEstadisticas(), "historial.json");
            if (File.Exists(rutaJson))
            {
                try
                {
                    var d = _serHist.Deserialize<Dictionary<string, object>>(File.ReadAllText(rutaJson, Encoding.UTF8));
                    if (d != null) return d;
                }
                catch { }
            }
            return new Dictionary<string, object>
            {
                { "sesiones", new System.Collections.ArrayList() },
                { "evaluaciones", new System.Collections.ArrayList() },
                { "anonimos", new System.Collections.ArrayList() }
            };
        }

        private void GuardarSesionEnEstadisticas()
        {
            try
            {
                var hist = CargarHistorialDisco();
                var sesiones = hist.ContainsKey("sesiones") && hist["sesiones"] is System.Collections.ArrayList ? (System.Collections.ArrayList)hist["sesiones"] : new System.Collections.ArrayList();
                var evaluaciones = hist.ContainsKey("evaluaciones") && hist["evaluaciones"] is System.Collections.ArrayList ? (System.Collections.ArrayList)hist["evaluaciones"] : new System.Collections.ArrayList();
                var anonimos = hist.ContainsKey("anonimos") && hist["anonimos"] is System.Collections.ArrayList ? (System.Collections.ArrayList)hist["anonimos"] : new System.Collections.ArrayList();

                string fecha = DateTime.Now.ToString("yyyy-MM-dd HH:mm");
                int totP = Math.Max(1, _preguntas.Count);
                int sumaPct = 0;
                int cantAl = _alumnos.Count;

                foreach (var al in _alumnos.Values)
                {
                    int pct = (int)Math.Round(100.0 * al.Aciertos / totP);
                    double nota = Math.Round(1.0 + 9.0 * al.Aciertos / totP, 1);
                    sumaPct += pct;

                    var fila = new Dictionary<string, object>
                    {
                        { "fecha", fecha },
                        { "curso", string.IsNullOrEmpty(_archivoListaActual) ? "Sin lista" : _archivoListaActual },
                        { "tema", _tituloCompetencia },
                        { "alumno", al.Nombre },
                        { "aciertos", al.Aciertos },
                        { "total", totP },
                        { "porcentaje", pct },
                        { "nota", nota },
                        { "puntos", al.Puntos }
                    };

                    if (_modoParticipacion == "examen") evaluaciones.Add(fila);
                    else anonimos.Add(fila);
                }

                Func<string, int> pctCat = (cat) =>
                {
                    if (!_statsTema.ContainsKey(cat) || _statsTema[cat].Total == 0) return -1;
                    return (int)Math.Round(100.0 * _statsTema[cat].Aciertos / _statsTema[cat].Total);
                };

                sesiones.Add(new Dictionary<string, object>
                {
                    { "fecha", fecha },
                    { "modo", _modoParticipacion },
                    { "curso", _modoParticipacion == "examen" ? (_archivoListaActual ?? "") : "Anónimo" },
                    { "tema", _tituloCompetencia },
                    { "participantes", cantAl },
                    { "promedio", cantAl > 0 ? (int)Math.Round((double)sumaPct / cantAl) : 0 },
                    { "binario", pctCat("Binario") },
                    { "octal", pctCat("Octal") },
                    { "hex", pctCat("Hexadecimal") },
                    { "bcd", pctCat("BCD") }
                });

                hist["sesiones"] = sesiones;
                hist["evaluaciones"] = evaluaciones;
                hist["anonimos"] = anonimos;

                string dirEst = ObtenerCarpetaEstadisticas();
                File.WriteAllText(Path.Combine(dirEst, "historial.json"), _serHist.Serialize(hist), Encoding.UTF8);
                File.WriteAllText(Path.Combine(dirEst, "SisteNume_Estadisticas.xls"), ConstruirExcelXml(hist), Encoding.UTF8);
            }
            catch { }
        }

        public Dictionary<string, object> ObtenerEvolucion()
        {
            lock (_lock)
            {
                var hist = CargarHistorialDisco();
                hist["ok"] = true;
                hist["carpetaEstadisticas"] = ObtenerCarpetaEstadisticas();
                return hist;
            }
        }

        public string GenerarExcelMultiHojaXml()
        {
            lock (_lock)
            {
                return ConstruirExcelXml(CargarHistorialDisco());
            }
        }

        private static string EscXml(object v)
        {
            string s = Convert.ToString(v ?? "");
            return s.Replace("&", "&amp;").Replace("<", "&lt;").Replace(">", "&gt;").Replace("\"", "&quot;");
        }

        private static string CeldaStr(object v)
        {
            return "<Cell><Data ss:Type=\"String\">" + EscXml(v) + "</Data></Cell>";
        }

        private static string CeldaNum(object v)
        {
            double d = 0;
            double.TryParse(Convert.ToString(v ?? "0"), System.Globalization.NumberStyles.Any, System.Globalization.CultureInfo.InvariantCulture, out d);
            return "<Cell><Data ss:Type=\"Number\">" + d.ToString(System.Globalization.CultureInfo.InvariantCulture) + "</Data></Cell>";
        }

        private string ConstruirExcelXml(Dictionary<string, object> hist)
        {
            var sb = new StringBuilder();
            sb.AppendLine("<?xml version=\"1.0\" encoding=\"UTF-8\"?>");
            sb.AppendLine("<?mso-application progid=\"Excel.Sheet\"?>");
            sb.AppendLine("<Workbook xmlns=\"urn:schemas-microsoft-com:office:spreadsheet\" xmlns:ss=\"urn:schemas-microsoft-com:office:spreadsheet\">");

            // Hoja 1: Evaluaciones con nombre (no modifica lista original)
            sb.AppendLine("<Worksheet ss:Name=\"Evaluaciones_Alumnos\"><Table>");
            sb.AppendLine("<Row>" + CeldaStr("Fecha") + CeldaStr("Lista/Curso") + CeldaStr("Tema") + CeldaStr("Alumno") + CeldaStr("Aciertos") + CeldaStr("Total") + CeldaStr("Porcentaje %") + CeldaStr("Nota (1-10)") + CeldaStr("Puntos") + "</Row>");
            var evals = hist.ContainsKey("evaluaciones") ? hist["evaluaciones"] as System.Collections.ArrayList : null;
            if (evals != null)
            {
                foreach (object o in evals)
                {
                    var d = o as Dictionary<string, object>;
                    if (d == null) continue;
                    sb.AppendLine("<Row>" +
                        CeldaStr(d.ContainsKey("fecha") ? d["fecha"] : "") +
                        CeldaStr(d.ContainsKey("curso") ? d["curso"] : "") +
                        CeldaStr(d.ContainsKey("tema") ? d["tema"] : "") +
                        CeldaStr(d.ContainsKey("alumno") ? d["alumno"] : "") +
                        CeldaNum(d.ContainsKey("aciertos") ? d["aciertos"] : 0) +
                        CeldaNum(d.ContainsKey("total") ? d["total"] : 0) +
                        CeldaNum(d.ContainsKey("porcentaje") ? d["porcentaje"] : 0) +
                        CeldaNum(d.ContainsKey("nota") ? d["nota"] : 0) +
                        CeldaNum(d.ContainsKey("puntos") ? d["puntos"] : 0) +
                        "</Row>");
                }
            }
            sb.AppendLine("</Table></Worksheet>");

            // Hoja 2: Datos Anonimos (en otra pagina separada)
            sb.AppendLine("<Worksheet ss:Name=\"Datos_Anonimos\"><Table>");
            sb.AppendLine("<Row>" + CeldaStr("Fecha") + CeldaStr("Tema") + CeldaStr("Participante") + CeldaStr("Aciertos") + CeldaStr("Total") + CeldaStr("Porcentaje %") + CeldaStr("Puntos") + "</Row>");
            var anons = hist.ContainsKey("anonimos") ? hist["anonimos"] as System.Collections.ArrayList : null;
            if (anons != null)
            {
                foreach (object o in anons)
                {
                    var d = o as Dictionary<string, object>;
                    if (d == null) continue;
                    sb.AppendLine("<Row>" +
                        CeldaStr(d.ContainsKey("fecha") ? d["fecha"] : "") +
                        CeldaStr(d.ContainsKey("tema") ? d["tema"] : "") +
                        CeldaStr(d.ContainsKey("alumno") ? d["alumno"] : "") +
                        CeldaNum(d.ContainsKey("aciertos") ? d["aciertos"] : 0) +
                        CeldaNum(d.ContainsKey("total") ? d["total"] : 0) +
                        CeldaNum(d.ContainsKey("porcentaje") ? d["porcentaje"] : 0) +
                        CeldaNum(d.ContainsKey("puntos") ? d["puntos"] : 0) +
                        "</Row>");
                }
            }
            sb.AppendLine("</Table></Worksheet>");

            // Hoja 3: Evolucion del Curso (resumen cronologico)
            sb.AppendLine("<Worksheet ss:Name=\"Evolucion_Curso\"><Table>");
            sb.AppendLine("<Row>" + CeldaStr("Fecha") + CeldaStr("Modo") + CeldaStr("Curso") + CeldaStr("Tema") + CeldaStr("Participantes") + CeldaStr("Promedio %") + CeldaStr("Binario %") + CeldaStr("Octal %") + CeldaStr("Hex %") + CeldaStr("BCD %") + "</Row>");
            var ses = hist.ContainsKey("sesiones") ? hist["sesiones"] as System.Collections.ArrayList : null;
            if (ses != null)
            {
                foreach (object o in ses)
                {
                    var d = o as Dictionary<string, object>;
                    if (d == null) continue;
                    Func<string, string> celPct = (k) =>
                    {
                        int v = d.ContainsKey(k) ? Convert.ToInt32(d[k]) : -1;
                        return v < 0 ? CeldaStr("-") : CeldaNum(v);
                    };
                    sb.AppendLine("<Row>" +
                        CeldaStr(d.ContainsKey("fecha") ? d["fecha"] : "") +
                        CeldaStr(d.ContainsKey("modo") ? d["modo"] : "") +
                        CeldaStr(d.ContainsKey("curso") ? d["curso"] : "") +
                        CeldaStr(d.ContainsKey("tema") ? d["tema"] : "") +
                        CeldaNum(d.ContainsKey("participantes") ? d["participantes"] : 0) +
                        CeldaNum(d.ContainsKey("promedio") ? d["promedio"] : 0) +
                        celPct("binario") + celPct("octal") + celPct("hex") + celPct("bcd") +
                        "</Row>");
                }
            }
            sb.AppendLine("</Table></Worksheet>");

            sb.AppendLine("</Workbook>");
            return sb.ToString();
        }

        public Dictionary<string, object> ListarArchivosCursos()
        {
            lock (_lock)
            {
                string dir = ObtenerCarpetaListas();
                var archivos = new List<string>();
                if (Directory.Exists(dir))
                {
                    foreach (string f in Directory.GetFiles(dir))
                    {
                        string ext = Path.GetExtension(f).ToLowerInvariant();
                        if (ext == ".xlsx" || ext == ".csv" || ext == ".txt")
                            archivos.Add(Path.GetFileName(f));
                    }
                    archivos.Sort(StringComparer.OrdinalIgnoreCase);
                }
                return new Dictionary<string, object>
                {
                    { "ok", true },
                    { "carpeta", dir },
                    { "archivos", archivos },
                    { "modo", _modoParticipacion },
                    { "archivoActual", _archivoListaActual },
                    { "totalEnLista", _listaOficial.Count }
                };
            }
        }

        private static bool EsEncabezadoLista(string texto)
        {
            string lower = (texto ?? "").Trim().ToLowerInvariant();
            return lower == "apellido y nombre" || lower == "nombre y apellido" ||
                   lower == "nombre" || lower == "apellido" || lower == "alumno" ||
                   lower == "alumnos" || lower == "estudiantes" || lower == "apellido nombre" ||
                   lower.StartsWith("legajo") || lower.StartsWith("dni") || lower.StartsWith("n°");
        }

        private static List<string> LeerNombresDesdeXlsx(string rutaXlsx)
        {
            var nombres = new List<string>();
            using (ZipArchive zip = ZipFile.OpenRead(rutaXlsx))
            {
                // 1. Leer tabla de cadenas compartidas (sharedStrings.xml) si existe
                var shared = new List<string>();
                ZipArchiveEntry ssEntry = zip.GetEntry("xl/sharedStrings.xml");
                if (ssEntry != null)
                {
                    using (Stream s = ssEntry.Open())
                    {
                        var docSs = new XmlDocument();
                        docSs.Load(s);
                        XmlNodeList sis = docSs.GetElementsByTagName("si");
                        foreach (XmlNode si in sis)
                        {
                            var sb = new StringBuilder();
                            foreach (XmlNode t in si.SelectNodes(".//*[local-name()='t']"))
                                sb.Append(t.InnerText);
                            shared.Add(sb.ToString());
                        }
                    }
                }

                // 2. Buscar la primera hoja (sheet1.xml o cualquier xl/worksheets/sheet*.xml)
                ZipArchiveEntry sheetEntry = zip.GetEntry("xl/worksheets/sheet1.xml");
                if (sheetEntry == null)
                {
                    foreach (ZipArchiveEntry e in zip.Entries)
                    {
                        if (e.FullName.StartsWith("xl/worksheets/sheet", StringComparison.OrdinalIgnoreCase) &&
                            e.FullName.EndsWith(".xml", StringComparison.OrdinalIgnoreCase))
                        {
                            sheetEntry = e;
                            break;
                        }
                    }
                }
                if (sheetEntry == null) return nombres;

                using (Stream s = sheetEntry.Open())
                {
                    var doc = new XmlDocument();
                    doc.Load(s);
                    XmlNodeList rows = doc.GetElementsByTagName("row");
                    foreach (XmlNode row in rows)
                    {
                        var celdasTexto = new List<string>();
                        foreach (XmlNode cell in row.SelectNodes("./*[local-name()='c']"))
                        {
                            string tipo = cell.Attributes != null && cell.Attributes["t"] != null ? cell.Attributes["t"].Value : "";
                            string val = "";
                            if (tipo == "s")
                            {
                                XmlNode vNode = cell.SelectSingleNode("./*[local-name()='v']");
                                int idx;
                                if (vNode != null && int.TryParse(vNode.InnerText, out idx) && idx >= 0 && idx < shared.Count)
                                    val = shared[idx];
                            }
                            else if (tipo == "inlineStr")
                            {
                                XmlNode tNode = cell.SelectSingleNode(".//*[local-name()='t']");
                                if (tNode != null) val = tNode.InnerText;
                            }
                            else
                            {
                                XmlNode vNode = cell.SelectSingleNode("./*[local-name()='v']");
                                if (vNode != null) val = vNode.InnerText;
                            }

                            val = (val ?? "").Trim();
                            if (!string.IsNullOrWhiteSpace(val))
                                celdasTexto.Add(val);
                        }

                        if (celdasTexto.Count == 0) continue;

                        // Si la primera columna es un número de orden/DNI y hay otra con texto, usar las de texto
                        int dummy;
                        string nombreFinal;
                        if (celdasTexto.Count >= 2 && int.TryParse(celdasTexto[0], out dummy))
                        {
                            nombreFinal = celdasTexto.Count >= 3
                                ? (celdasTexto[1] + " " + celdasTexto[2]).Trim()
                                : celdasTexto[1];
                        }
                        else if (celdasTexto.Count >= 2 && !int.TryParse(celdasTexto[1], out dummy))
                        {
                            nombreFinal = (celdasTexto[0] + ", " + celdasTexto[1]).Trim();
                        }
                        else
                        {
                            nombreFinal = celdasTexto[0];
                        }

                        if (!EsEncabezadoLista(nombreFinal) && !nombres.Contains(nombreFinal))
                            nombres.Add(nombreFinal);
                    }
                }
            }
            return nombres;
        }

        public Dictionary<string, object> ConfigurarModo(string modo, string archivoLista)
        {
            lock (_lock)
            {
                _modoParticipacion = modo == "examen" ? "examen" : "anonimo";
                _archivoListaActual = "";
                _listaOficial.Clear();

                if (_modoParticipacion == "examen" && !string.IsNullOrWhiteSpace(archivoLista))
                {
                    string seguro = Path.GetFileName(archivoLista);
                    string ruta = Path.Combine(ObtenerCarpetaListas(), seguro);
                    if (File.Exists(ruta))
                    {
                        _archivoListaActual = seguro;
                        string ext = Path.GetExtension(ruta).ToLowerInvariant();
                        if (ext == ".xlsx")
                        {
                            try
                            {
                                _listaOficial.AddRange(LeerNombresDesdeXlsx(ruta));
                            }
                            catch { }
                        }
                        else
                        {
                            string[] lineas = File.ReadAllLines(ruta, Encoding.UTF8);
                            foreach (string lineaRaw in lineas)
                            {
                                string l = (lineaRaw ?? "").Trim().Trim('\uFEFF');
                                if (string.IsNullOrWhiteSpace(l)) continue;
                                string nombre = l;
                                if (l.Contains(";"))
                                {
                                    string[] cols = l.Split(';');
                                    nombre = cols.Length >= 2 && !string.IsNullOrWhiteSpace(cols[1])
                                        ? (cols[0].Trim() + " " + cols[1].Trim()).Trim()
                                        : cols[0].Trim();
                                }
                                else if (l.Contains("\t"))
                                {
                                    nombre = l.Replace("\t", " ").Trim();
                                }
                                if (EsEncabezadoLista(nombre)) continue;
                                if (!_listaOficial.Contains(nombre))
                                    _listaOficial.Add(nombre);
                            }
                        }
                    }
                }

                _rev++;
                return new Dictionary<string, object>
                {
                    { "ok", true },
                    { "modo", _modoParticipacion },
                    { "archivoActual", _archivoListaActual },
                    { "totalEnLista", _listaOficial.Count }
                };
            }
        }

        public Dictionary<string, object> Unirse(string nombre)
        {
            lock (_lock)
            {
                string limpio = (nombre ?? "").Trim();
                if (_modoParticipacion == "examen" && _listaOficial.Count > 0)
                {
                    if (!_listaOficial.Contains(limpio))
                        return new Dictionary<string, object> { { "ok", false }, { "error", "Debes seleccionar tu nombre de la lista del curso." } };
                    foreach (var ex in _alumnos.Values)
                    {
                        if (string.Equals(ex.Nombre, limpio, StringComparison.OrdinalIgnoreCase))
                            return new Dictionary<string, object> { { "ok", false }, { "error", "Ese alumno ya está conectado en la sala." } };
                    }
                }
                else
                {
                    if (limpio.Length < 1) limpio = "Anónimo #" + (_alumnos.Count + 1);
                    if (limpio.Length > 24) limpio = limpio.Substring(0, 24);
                }

                string id = Guid.NewGuid().ToString("N").Substring(0, 10);
                _alumnos[id] = new AlumnoInfo { Id = id, Nombre = limpio, Puntos = 0, Aciertos = 0, Respondidas = 0 };
                _rev++;
                return new Dictionary<string, object> { { "ok", true }, { "alumnoId", id }, { "nombre", limpio } };
            }
        }

        public Dictionary<string, object> Iniciar(Dictionary<string, object> data)
        {
            lock (_lock)
            {
                _tituloCompetencia = data.ContainsKey("titulo") ? Convert.ToString(data["titulo"]) : "Competencia de Aula";
                _preguntas = new List<Dictionary<string, object>>();
                var listaRaw = data.ContainsKey("preguntas") ? data["preguntas"] as System.Collections.ArrayList : null;
                if (listaRaw == null || listaRaw.Count == 0)
                    return new Dictionary<string, object> { { "ok", false }, { "error", "No se recibieron preguntas." } };

                foreach (object item in listaRaw)
                {
                    var d = item as Dictionary<string, object>;
                    if (d != null) _preguntas.Add(d);
                }

                foreach (var al in _alumnos.Values)
                {
                    al.Puntos = 0;
                    al.Aciertos = 0;
                    al.Respondidas = 0;
                }

                _statsTema.Clear();
                _respuestasActuales.Clear();
                _respuestasValorActuales.Clear();
                _escalaRondaActual.Clear();
                _indicePregunta = 0;
                _inicioPreguntaUtc = DateTime.UtcNow;
                _fase = "pregunta";
                _rev++;

                return new Dictionary<string, object> { { "ok", true }, { "totalPreguntas", _preguntas.Count } };
            }
        }

        private static bool ParsearHexRgb(string hex, out int r, out int g, out int b)
        {
            r = 0; g = 0; b = 0;
            if (string.IsNullOrEmpty(hex)) return false;
            string s = hex.Trim().TrimStart('#').ToUpperInvariant();
            if (s.Length != 6) return false;
            try
            {
                r = Convert.ToInt32(s.Substring(0, 2), 16);
                g = Convert.ToInt32(s.Substring(2, 2), 16);
                b = Convert.ToInt32(s.Substring(4, 2), 16);
                return true;
            }
            catch
            {
                return false;
            }
        }

        public Dictionary<string, object> Responder(string alumnoId, int opcion, string valorHex = "")
        {
            lock (_lock)
            {
                if (_fase != "pregunta")
                    return new Dictionary<string, object> { { "ok", false }, { "error", "No hay pregunta abierta." } };
                if (!_alumnos.ContainsKey(alumnoId))
                    return new Dictionary<string, object> { { "ok", false }, { "error", "Alumno no registrado." } };
                if (_respuestasActuales.ContainsKey(alumnoId))
                    return new Dictionary<string, object> { { "ok", true }, { "yaRespondio", true } };

                var preg = _preguntas[_indicePregunta];
                string tipo = preg.ContainsKey("tipo") ? Convert.ToString(preg["tipo"]) : "";
                string categoria = preg.ContainsKey("categoria") ? Convert.ToString(preg["categoria"]) : "General";

                var al = _alumnos[alumnoId];

                if (string.Equals(tipo, "colorhex", StringComparison.OrdinalIgnoreCase))
                {
                    int rr, gg, bb;
                    if (!ParsearHexRgb(valorHex, out rr, out gg, out bb))
                        return new Dictionary<string, object> { { "ok", false }, { "error", "Código de color #RRGGBB inválido." } };

                    string hexNorm = string.Format("#{0:X2}{1:X2}{2:X2}", rr, gg, bb);
                    _respuestasValorActuales[alumnoId] = hexNorm;
                    _respuestasActuales[alumnoId] = 0;
                    al.Respondidas++;

                    if (!_statsTema.ContainsKey(categoria))
                        _statsTema[categoria] = new EstadisticaTema();
                    _statsTema[categoria].Total++;

                    _rev++;
                    return new Dictionary<string, object> { { "ok", true }, { "valorHex", hexNorm } };
                }

                _respuestasActuales[alumnoId] = opcion;
                int correcta = Convert.ToInt32(preg["correcta"]);

                al.Respondidas++;

                if (!_statsTema.ContainsKey(categoria))
                    _statsTema[categoria] = new EstadisticaTema();
                _statsTema[categoria].Total++;

                if (opcion == correcta)
                {
                    double segs = Math.Max(0, (DateTime.UtcNow - _inicioPreguntaUtc).TotalSeconds);
                    int bonoVelocidad = Math.Max(0, 50 - (int)(segs * 1.5));
                    al.Puntos += 100 + bonoVelocidad;
                    al.Aciertos++;
                    _statsTema[categoria].Aciertos++;
                }

                _rev++;
                return new Dictionary<string, object> { { "ok", true } };
            }
        }

        public Dictionary<string, object> Revelar()
        {
            lock (_lock)
            {
                if (_fase == "pregunta")
                {
                    _escalaRondaActual.Clear();
                    if (_indicePregunta < _preguntas.Count)
                    {
                        var preg = _preguntas[_indicePregunta];
                        string tipo = preg.ContainsKey("tipo") ? Convert.ToString(preg["tipo"]) : "";
                        if (string.Equals(tipo, "colorhex", StringComparison.OrdinalIgnoreCase))
                        {
                            string objHex = preg.ContainsKey("objetivoHex") ? Convert.ToString(preg["objetivoHex"]) : "#000000";
                            string categoria = preg.ContainsKey("categoria") ? Convert.ToString(preg["categoria"]) : "Color Hex";
                            int r0, g0, b0;
                            if (ParsearHexRgb(objHex, out r0, out g0, out b0))
                            {
                                var lista = new List<Dictionary<string, object>>();
                                foreach (var kv in _respuestasValorActuales)
                                {
                                    if (!_alumnos.ContainsKey(kv.Key)) continue;
                                    int r1, g1, b1;
                                    if (!ParsearHexRgb(kv.Value, out r1, out g1, out b1)) continue;
                                    double dist = Math.Sqrt((r1 - r0) * (r1 - r0) + (g1 - g0) * (g1 - g0) + (b1 - b0) * (b1 - b0));
                                    double cercania = Math.Round(Math.Max(0.0, (1.0 - dist / 441.67295593) * 100.0), 1);
                                    lista.Add(new Dictionary<string, object>
                                    {
                                        { "alumnoId", kv.Key },
                                        { "nombre", _alumnos[kv.Key].Nombre },
                                        { "valorHex", kv.Value },
                                        { "cercania", cercania },
                                        { "distancia", Math.Round(dist, 1) }
                                    });
                                }

                                lista.Sort((a, b) => Convert.ToDouble(a["distancia"]).CompareTo(Convert.ToDouble(b["distancia"])));

                                for (int i = 0; i < lista.Count; i++)
                                {
                                    var item = lista[i];
                                    double cerc = Convert.ToDouble(item["cercania"]);
                                    int bonoPodio = i == 0 ? 50 : (i == 1 ? 30 : (i == 2 ? 15 : 0));
                                    int pts = (int)Math.Round(cerc) + bonoPodio;
                                    string idAl = Convert.ToString(item["alumnoId"]);
                                    if (_alumnos.ContainsKey(idAl))
                                    {
                                        _alumnos[idAl].Puntos += pts;
                                        if (cerc >= 80.0)
                                        {
                                            _alumnos[idAl].Aciertos++;
                                            if (!_statsTema.ContainsKey(categoria))
                                                _statsTema[categoria] = new EstadisticaTema();
                                            _statsTema[categoria].Aciertos++;
                                        }
                                    }
                                    item["puesto"] = i + 1;
                                    item["puntosRonda"] = pts;
                                    _escalaRondaActual.Add(item);
                                }
                            }
                        }
                    }

                    _fase = "revelada";
                    _rev++;
                }
                return new Dictionary<string, object> { { "ok", true }, { "fase", _fase } };
            }
        }

        public Dictionary<string, object> Siguiente()
        {
            lock (_lock)
            {
                _respuestasActuales.Clear();
                _respuestasValorActuales.Clear();
                _escalaRondaActual.Clear();
                if (_indicePregunta + 1 < _preguntas.Count)
                {
                    _indicePregunta++;
                    _inicioPreguntaUtc = DateTime.UtcNow;
                    _fase = "pregunta";
                }
                else
                {
                    _fase = "final";
                    GuardarSesionEnEstadisticas();
                }
                _rev++;
                return new Dictionary<string, object> { { "ok", true }, { "fase", _fase } };
            }
        }

        public Dictionary<string, object> Reiniciar(bool limpiarAlumnos)
        {
            lock (_lock)
            {
                _fase = "lobby";
                _preguntas.Clear();
                _respuestasActuales.Clear();
                _respuestasValorActuales.Clear();
                _escalaRondaActual.Clear();
                _statsTema.Clear();
                _indicePregunta = 0;
                if (limpiarAlumnos) _alumnos.Clear();
                else
                {
                    foreach (var al in _alumnos.Values)
                    {
                        al.Puntos = 0;
                        al.Aciertos = 0;
                        al.Respondidas = 0;
                    }
                }
                _rev++;
                return new Dictionary<string, object> { { "ok", true } };
            }
        }

        public string GenerarCsvNotas()
        {
            lock (_lock)
            {
                var sb = new StringBuilder();
                sb.AppendLine("Puesto;Alumno;Aciertos;Total Preguntas;Porcentaje;Nota (1-10);Puntos");
                var ordenados = new List<AlumnoInfo>(_alumnos.Values);
                ordenados.Sort((a, b) => b.Puntos.CompareTo(a.Puntos));
                int totalP = Math.Max(1, _preguntas.Count);

                for (int i = 0; i < ordenados.Count; i++)
                {
                    var al = ordenados[i];
                    int pct = (int)Math.Round(100.0 * al.Aciertos / totalP);
                    double nota = Math.Round(1.0 + 9.0 * al.Aciertos / totalP, 1);
                    string nomSeguro = (al.Nombre ?? "").Replace(";", ",");
                    sb.AppendLine(string.Format("{0};{1};{2};{3};{4}%;{5};{6}", i + 1, nomSeguro, al.Aciertos, totalP, pct, nota.ToString("0.0", System.Globalization.CultureInfo.InvariantCulture), al.Puntos));
                }
                return sb.ToString();
            }
        }

        public Dictionary<string, object> ObtenerEstado(string alumnoId, string rol, int revCliente)
        {
            lock (_lock)
            {
                // Ahorro extremo de datos en Wi-Fi: si nada cambió, devolver ~35 bytes
                if (revCliente == _rev)
                {
                    return new Dictionary<string, object>
                    {
                        { "ok", true },
                        { "sinCambios", true },
                        { "rev", _rev }
                    };
                }

                bool esAlumno = string.Equals(rol, "alumno", StringComparison.OrdinalIgnoreCase);
                bool registrado = !string.IsNullOrEmpty(alumnoId) && _alumnos.ContainsKey(alumnoId);
                bool yaRespondio = registrado && _respuestasActuales.ContainsKey(alumnoId);
                int miOpcion = yaRespondio ? _respuestasActuales[alumnoId] : -1;
                string miValorHex = (registrado && _respuestasValorActuales.ContainsKey(alumnoId)) ? _respuestasValorActuales[alumnoId] : "";

                Dictionary<string, object> pregPublica = null;
                int[] distribucion = new[] { 0, 0, 0, 0 };

                if ((_fase == "pregunta" || _fase == "revelada") && _indicePregunta < _preguntas.Count)
                {
                    var p = _preguntas[_indicePregunta];
                    string tipoPreg = p.ContainsKey("tipo") ? Convert.ToString(p["tipo"]) : "";
                    pregPublica = new Dictionary<string, object>
                    {
                        { "tipo", tipoPreg },
                        { "tema", p.ContainsKey("tema") ? p["tema"] : "" },
                        { "origen", p.ContainsKey("origen") ? p["origen"] : null },
                        { "destino", p.ContainsKey("destino") ? p["destino"] : null },
                        { "enunciado", p.ContainsKey("enunciado") ? p["enunciado"] : "" },
                        { "opciones", p.ContainsKey("opciones") ? p["opciones"] : null }
                    };

                    if (string.Equals(tipoPreg, "colorhex", StringComparison.OrdinalIgnoreCase))
                    {
                        if (!esAlumno || _fase == "revelada")
                            pregPublica["objetivoHex"] = p.ContainsKey("objetivoHex") ? p["objetivoHex"] : "#000000";
                    }

                    if (_fase == "revelada")
                    {
                        pregPublica["correcta"] = p.ContainsKey("correcta") ? p["correcta"] : 0;
                        pregPublica["explicacion"] = p.ContainsKey("explicacion") ? p["explicacion"] : "";
                        if (!esAlumno)
                        {
                            foreach (int op in _respuestasActuales.Values)
                            {
                                if (op >= 0 && op < 4) distribucion[op]++;
                            }
                        }
                    }
                }

                // Payload ultraligero para celulares de alumnos
                if (esAlumno)
                {
                    Dictionary<string, object> miEscala = null;
                    if (_fase == "revelada" && registrado)
                    {
                        foreach (var item in _escalaRondaActual)
                        {
                            if (Convert.ToString(item["alumnoId"]) == alumnoId)
                            {
                                miEscala = item;
                                break;
                            }
                        }
                    }

                    var respAl = new Dictionary<string, object>
                    {
                        { "ok", true },
                        { "rev", _rev },
                        { "fase", _fase },
                        { "modoParticipacion", _modoParticipacion },
                        { "indicePregunta", _indicePregunta },
                        { "totalPreguntas", _preguntas.Count },
                        { "totalAlumnos", _alumnos.Count },
                        { "registrado", registrado },
                        { "yaRespondio", yaRespondio },
                        { "miOpcion", miOpcion },
                        { "miValorHex", miValorHex },
                        { "miEscala", miEscala },
                        { "pregunta", pregPublica }
                    };

                    // Enviar lista disponible solo si es examen y todavía no se registró
                    if (!registrado && _modoParticipacion == "examen" && _listaOficial.Count > 0)
                    {
                        var tomados = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
                        foreach (var a in _alumnos.Values) tomados.Add(a.Nombre);
                        var disponibles = new List<string>();
                        foreach (string n in _listaOficial)
                        {
                            if (!tomados.Contains(n)) disponibles.Add(n);
                        }
                        respAl["listaDisponibles"] = disponibles;
                    }

                    // En fase final, enviar solo el resultado propio del alumno
                    if (_fase == "final" && registrado)
                    {
                        var ordenados = new List<AlumnoInfo>(_alumnos.Values);
                        ordenados.Sort((a, b) => b.Puntos.CompareTo(a.Puntos));
                        int puesto = ordenados.FindIndex(a => a.Id == alumnoId) + 1;
                        var mi = _alumnos[alumnoId];
                        int totalP = Math.Max(1, _preguntas.Count);
                        double nota = Math.Round(1.0 + 9.0 * mi.Aciertos / totalP, 1);
                        respAl["miResultado"] = new Dictionary<string, object>
                        {
                            { "puesto", puesto },
                            { "puntos", mi.Puntos },
                            { "aciertos", mi.Aciertos },
                            { "respondidas", mi.Respondidas },
                            { "nota", nota }
                        };
                    }
                    return respAl;
                }

                // Payload completo para el Panel Docente
                var ranking = new List<Dictionary<string, object>>();
                var ord = new List<AlumnoInfo>(_alumnos.Values);
                ord.Sort((a, b) => b.Puntos.CompareTo(a.Puntos));
                int totPreg = Math.Max(1, _preguntas.Count);

                foreach (var al in ord)
                {
                    double nota = Math.Round(1.0 + 9.0 * al.Aciertos / totPreg, 1);
                    ranking.Add(new Dictionary<string, object>
                    {
                        { "id", al.Id },
                        { "nombre", al.Nombre },
                        { "puntos", al.Puntos },
                        { "aciertos", al.Aciertos },
                        { "respondidas", al.Respondidas },
                        { "nota", nota }
                    });
                }

                var statsList = new List<Dictionary<string, object>>();
                foreach (var kv in _statsTema)
                {
                    int pct = kv.Value.Total > 0 ? (int)Math.Round(100.0 * kv.Value.Aciertos / kv.Value.Total) : 0;
                    statsList.Add(new Dictionary<string, object>
                    {
                        { "categoria", kv.Key },
                        { "aciertos", kv.Value.Aciertos },
                        { "total", kv.Value.Total },
                        { "porcentaje", pct }
                    });
                }

                return new Dictionary<string, object>
                {
                    { "ok", true },
                    { "rev", _rev },
                    { "fase", _fase },
                    { "modoParticipacion", _modoParticipacion },
                    { "archivoListaActual", _archivoListaActual },
                    { "totalEnLista", _listaOficial.Count },
                    { "titulo", _tituloCompetencia },
                    { "indicePregunta", _indicePregunta },
                    { "totalPreguntas", _preguntas.Count },
                    { "pregunta", pregPublica },
                    { "distribucion", distribucion },
                    { "escalaRonda", _fase == "revelada" ? _escalaRondaActual : new List<Dictionary<string, object>>() },
                    { "conteoRespuestas", _respuestasActuales.Count },
                    { "totalAlumnos", _alumnos.Count },
                    { "alumnos", ranking },
                    { "estadisticas", statsList }
                };
            }
        }
    }
}
