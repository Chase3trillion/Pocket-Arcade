# Test database for the local preview: runs the SQL of tools/stats/worker.js on a real SQLite (the one inside Windows), only in memory, only on this computer (http://localhost:8766).
# Start it with:  powershell -NoProfile -ExecutionPolicy Bypass -File tools/stats/localdb.ps1      Everything in it is gone when it stops. Used by tools/stats/local.js.
Add-Type -ReferencedAssemblies System.Web.Extensions -TypeDefinition @'
using System; using System.Collections; using System.Collections.Generic; using System.Net; using System.IO; using System.Text; using System.Runtime.InteropServices; using System.Web.Script.Serialization;
public static class LocalDb {
  const string D = "winsqlite3.dll"; const CallingConvention C = CallingConvention.StdCall;
  [DllImport(D, CallingConvention = C)] static extern int sqlite3_open(byte[] f, out IntPtr db);
  [DllImport(D, CallingConvention = C)] static extern int sqlite3_prepare_v2(IntPtr db, byte[] q, int n, out IntPtr st, IntPtr tail);
  [DllImport(D, CallingConvention = C)] static extern int sqlite3_step(IntPtr st);
  [DllImport(D, CallingConvention = C)] static extern int sqlite3_finalize(IntPtr st);
  [DllImport(D, CallingConvention = C)] static extern int sqlite3_bind_text(IntPtr st, int i, byte[] t, int n, IntPtr d);
  [DllImport(D, CallingConvention = C)] static extern int sqlite3_bind_int64(IntPtr st, int i, long v);
  [DllImport(D, CallingConvention = C)] static extern int sqlite3_bind_double(IntPtr st, int i, double v);
  [DllImport(D, CallingConvention = C)] static extern int sqlite3_bind_null(IntPtr st, int i);
  [DllImport(D, CallingConvention = C)] static extern int sqlite3_bind_parameter_count(IntPtr st);
  [DllImport(D, CallingConvention = C)] static extern int sqlite3_column_count(IntPtr st);
  [DllImport(D, CallingConvention = C)] static extern int sqlite3_column_type(IntPtr st, int i);
  [DllImport(D, CallingConvention = C)] static extern IntPtr sqlite3_column_name(IntPtr st, int i);
  [DllImport(D, CallingConvention = C)] static extern IntPtr sqlite3_column_text(IntPtr st, int i);
  [DllImport(D, CallingConvention = C)] static extern long sqlite3_column_int64(IntPtr st, int i);
  [DllImport(D, CallingConvention = C)] static extern double sqlite3_column_double(IntPtr st, int i);
  [DllImport(D, CallingConvention = C)] static extern IntPtr sqlite3_errmsg(IntPtr db);
  [DllImport(D, CallingConvention = C)] static extern int sqlite3_total_changes(IntPtr db);
  [DllImport(D, CallingConvention = C)] static extern long sqlite3_last_insert_rowid(IntPtr db);
  static IntPtr db;
  static string S(IntPtr p){ if (p == IntPtr.Zero) return ""; int n = 0; while (Marshal.ReadByte(p, n) != 0) n++; var b = new byte[n]; Marshal.Copy(p, b, 0, n); return Encoding.UTF8.GetString(b); }
  static Dictionary<string, object> Run(string q, IList a){
    IntPtr st; int before = sqlite3_total_changes(db); if (sqlite3_prepare_v2(db, Encoding.UTF8.GetBytes(q + "\0"), -1, out st, IntPtr.Zero) != 0) throw new Exception(S(sqlite3_errmsg(db)) + " in " + q);
    try {
      int want = sqlite3_bind_parameter_count(st), have = a == null ? 0 : a.Count; if (want != have) throw new Exception("needs " + want + " values, got " + have + " in " + q);
      for (int i = 0; i < have; i++){ object v = a[i]; if (v == null) sqlite3_bind_null(st, i + 1); else if (v is string){ var b = Encoding.UTF8.GetBytes((string)v); sqlite3_bind_text(st, i + 1, b.Length == 0 ? new byte[1] : b, b.Length, new IntPtr(-1)); } else if (v is int || v is long) sqlite3_bind_int64(st, i + 1, Convert.ToInt64(v)); else sqlite3_bind_double(st, i + 1, Convert.ToDouble(v)); }
      var rows = new List<object>(); int r;
      while ((r = sqlite3_step(st)) == 100){ var o = new Dictionary<string, object>(); for (int i = 0; i < sqlite3_column_count(st); i++){ int t = sqlite3_column_type(st, i); o[S(sqlite3_column_name(st, i))] = t == 1 ? (object)sqlite3_column_int64(st, i) : t == 2 ? (object)sqlite3_column_double(st, i) : t == 5 ? null : (object)S(sqlite3_column_text(st, i)); } rows.Add(o); }
      if (r != 101) throw new Exception(S(sqlite3_errmsg(db)) + " in " + q);
      return new Dictionary<string, object>{{"results", rows}, {"meta", new Dictionary<string, object>{{"changes", sqlite3_total_changes(db) - before}, {"last_row_id", sqlite3_last_insert_rowid(db)}}}};
    } finally { sqlite3_finalize(st); }
  }
  public static void Serve(int port){
    sqlite3_open(Encoding.UTF8.GetBytes(":memory:\0"), out db); var js = new JavaScriptSerializer{MaxJsonLength = int.MaxValue}; var l = new HttpListener(); l.Prefixes.Add("http://localhost:" + port + "/"); l.Start(); Console.WriteLine("test database on http://localhost:" + port + "/");
    while (true){
      var c = l.GetContext(); object o; string from = c.Request.Headers["Origin"];
      if (from != "http://localhost:8765"){ c.Response.StatusCode = 403; c.Response.Close(); continue; }
      c.Response.AddHeader("Access-Control-Allow-Origin", from);
      try {
        string t = new StreamReader(c.Request.InputStream, Encoding.UTF8).ReadToEnd(); var list = new List<object>(); Run("BEGIN", null);
        try { foreach (Dictionary<string, object> x in (IEnumerable)js.DeserializeObject(t)) list.Add(Run((string)x["q"], (IList)x["p"])); Run("COMMIT", null); o = list; } catch { Run("ROLLBACK", null); throw; }
      } catch (Exception e) { o = new Dictionary<string, object>{{"error", e.Message}}; }
      try { var b = Encoding.UTF8.GetBytes(js.Serialize(o)); c.Response.ContentType = "application/json"; c.Response.OutputStream.Write(b, 0, b.Length); c.Response.Close(); } catch {}
    }
  }
}
'@
[LocalDb]::Serve(8766)
