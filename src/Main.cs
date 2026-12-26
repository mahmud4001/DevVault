using System;
using System.IO;
using System.Drawing;
using System.Text;
using System.Linq;
using System.Reflection;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
[assembly:AssemblyTitle("DevVault")]
[assembly:AssemblyVersion("2.1.0.0")]
class Boot {
 [DllImport("kernel32",CharSet=CharSet.Unicode)] static extern IntPtr LoadLibrary(string file);
 [DllImport("user32")] static extern bool SetProcessDPIAware();
 public static bool test;
 public static string root;
 public static byte[] Read(string s){using(var f=Assembly.GetExecutingAssembly().GetManifestResourceStream(s))using(var b=new MemoryStream()){f.CopyTo(b);return b.ToArray();}}
 [STAThread] static void Main(string[] args){
 test=args.Contains("--test");
 root=Path.Combine(test?AppDomain.CurrentDomain.BaseDirectory:Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),test?"TestProfile":"DevVault");
 bool first;
 using(var mutex=new System.Threading.Mutex(true,"Local\\DevVault1"+test,out first)){
 if(!first){MessageBox.Show(Boot.T("DevVault уже запущен.","DevVault is already running."));return;}
 try{
 SetProcessDPIAware(); Application.EnableVisualStyles();
 Directory.CreateDirectory(root);
 AppDomain.CurrentDomain.AssemblyResolve+=(o,e)=>{var n=new AssemblyName(e.Name).Name;return n=="Microsoft.Web.WebView2.Core"||n=="Microsoft.Web.WebView2.WinForms"?Assembly.Load(Read(n)):null;};
 var dll=Path.Combine(root,"WebView2Loader.dll");
 var bytes=Read("loader");
 if(!File.Exists(dll)||!File.ReadAllBytes(dll).SequenceEqual(bytes))File.WriteAllBytes(dll,bytes);
 if(LoadLibrary(dll)==IntPtr.Zero)throw new Exception("Ошибка загрузки WebView2");
 Application.Run(new Window());
 }catch(Exception e){Error(e);}
 }}
 public static string T(string ru,string en){var f=Path.Combine(root,"language.txt");return File.Exists(f)&&File.ReadAllText(f)=="en"?en:ru;} public static void Error(Exception e){if(test)File.WriteAllText(Path.Combine(root,"error.txt"),e.ToString());else MessageBox.Show(e.Message,"DevVault");}
}
[ComVisible(true),ClassInterface(ClassInterfaceType.AutoDual)]
public class Vault {
 internal Form owner;
 internal bool dirty;
 string db=Path.Combine(Boot.root,"vault.json"), dir=Path.Combine(Boot.root,"Backups");
 public string Language(){var f=Path.Combine(Boot.root,"language.txt");return File.Exists(f)&&File.ReadAllText(f)=="en"?"en":"ru";}
 public void SetLanguage(string lang){if(lang!="en"&&lang!="ru")throw new Exception();File.WriteAllText(Path.Combine(Boot.root,"language.txt"),lang);}
 public string Course(){return Encoding.UTF8.GetString(Boot.Read(Language()=="en"?"course-en":"course"));}
 public string OtherCourse(){return Encoding.UTF8.GetString(Boot.Read(Language()=="en"?"course":"course-en"));} public bool Testing(){return Boot.test;} public void Editing(bool value){dirty=value;}
 public string ReadData(){return File.Exists(db)?File.ReadAllText(db):"";}
 public void Save(string data){
 File.WriteAllText(db+".tmp",data);
 if(File.Exists(db)){
 Directory.CreateDirectory(dir);
 File.Replace(db+".tmp",db,Path.Combine(dir,"auto-"+DateTime.Now.ToString("yyyyMMdd-HHmmss-fffffff")+".json"));
 foreach(var f in Directory.GetFiles(dir,"auto-*.json").OrderByDescending(x=>x).Skip(20))try{File.Delete(f);}catch{}
 }else File.Move(db+".tmp",db);
 }
 public string Backups(){Directory.CreateDirectory(dir);return String.Join("|",Directory.GetFiles(dir,"*.json").Select(x=>Path.GetFileName(x)).OrderByDescending(x=>x));}
 public string Restore(string name){if(!Backups().Split('|').Contains(name))throw new Exception();return File.ReadAllText(Path.Combine(dir,name));}
 public void Backup(string s){Directory.CreateDirectory(dir); File.WriteAllText(Path.Combine(dir,"copy-"+DateTime.Now.ToString("yyyyMMdd-HHmmss-fff")+".json"),s);}
 public string ImportData(){
 if(Boot.test)return File.ReadAllText(Path.Combine(Boot.root,"export.json"));
 using(var d=new OpenFileDialog{Filter="DevVault (*.json)|*.json",RestoreDirectory=true})return d.ShowDialog(owner)==DialogResult.OK?File.ReadAllText(d.FileName):"";
 }
 public bool ExportData(string s){
 if(Boot.test){File.WriteAllText(Path.Combine(Boot.root,"export.json"),s);return true;}
 using(var d=new SaveFileDialog{Filter="DevVault (*.json)|*.json",FileName="DevVault-"+DateTime.Today.ToString("yyyy-MM-dd")+".json",RestoreDirectory=true}){
 if(d.ShowDialog(owner)!=DialogResult.OK)return false;
 if(String.Equals(d.FileName,db,StringComparison.OrdinalIgnoreCase))throw new Exception();
 File.WriteAllText(d.FileName,s);return true;}
 }
 public void CopyText(string s){if(Boot.test)File.WriteAllText(Path.Combine(Boot.root,"copy.txt"),s);else Clipboard.SetText(s);}
 public void Folder(){System.Diagnostics.Process.Start("explorer.exe","\""+Boot.root+"\"");}
}
class Window:Form {
 [DllImport("dwmapi")]static extern int DwmSetWindowAttribute(IntPtr h,int a,ref int v,int size);
 WebView2 view=new WebView2();
 Vault vault=new Vault();
 public Window(){
 Text="DevVault";Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);
 BackColor=Color.FromArgb(21,22,28);view.DefaultBackgroundColor=BackColor;
 StartPosition=FormStartPosition.CenterScreen;
 var area=Screen.PrimaryScreen.WorkingArea;
 float scale=CreateGraphics().DpiX/96;
 MinimumSize=new Size((int)(900*scale),(int)(560*scale));
 Size=new Size(Math.Min(area.Width,(int)(1370*scale)),Math.Min(area.Height,(int)(900*scale)));
 if(area.Width<1400*scale)WindowState=FormWindowState.Maximized;
 view.Dock=DockStyle.Fill;Controls.Add(view);vault.owner=this;
 FormClosing+=(s,e)=>{if(vault.dirty&&!Boot.test)e.Cancel=MessageBox.Show(Boot.T("Закрыть без сохранения изменений?","Close without saving changes?"),"DevVault",MessageBoxButtons.YesNo)!=DialogResult.Yes;};
 Shown+=async(s,e)=>{try{
 int dark=1;DwmSetWindowAttribute(Handle,20,ref dark,4);
 var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Boot.root,"Runtime"));
 await view.EnsureCoreWebView2Async(env);
 var w=view.CoreWebView2;
 w.Settings.AreDefaultContextMenusEnabled=false;w.Settings.AreDevToolsEnabled=false;w.Settings.AreBrowserAcceleratorKeysEnabled=false;w.Settings.IsStatusBarEnabled=false;
 w.AddHostObjectToScript("vault",vault);
 w.NewWindowRequested+=(a,b)=>b.Handled=true;
 bool loaded=false;w.NavigationStarting+=(a,b)=>{b.Cancel=loaded;loaded=true;};
 w.WebMessageReceived+=async(a,b)=>{
 var msg=b.TryGetWebMessageAsString();
 if(msg=="light"||msg=="dark"){int flag=msg=="dark"?1:0;DwmSetWindowAttribute(Handle,20,ref flag,4);}
 else if(msg=="language"){loaded=false;w.NavigateToString(Encoding.UTF8.GetString(Boot.Read(vault.Language()=="en"?"app-en":"app")));} else if(!Boot.test&&(msg=="import"||msg=="export")){
 BeginInvoke(new Action(()=>{
 try{
 if(msg=="export"){if(vault.ExportData(vault.ReadData()))w.PostWebMessageAsString("exported");}
 else {var data=vault.ImportData();if(data!="")w.PostWebMessageAsString("import"+data);}
 }catch(Exception err){Boot.Error(err);}
 }));
}
else if(Boot.test){try{using(var fs=File.Create(Path.Combine(Boot.root,"screen.png")))await w.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png,fs);
 File.WriteAllText(Path.Combine(Boot.root,"result.txt"),msg);}catch(Exception ex){Boot.Error(ex);} Close();}
 };
 if(Boot.test)w.NavigationCompleted+=async(a,b)=>{File.WriteAllText(Path.Combine(Boot.root,"nav.txt"),b.WebErrorStatus+" "+await w.ExecuteScriptAsync("document.body.innerText.slice(0,200)"));}; w.NavigateToString(Encoding.UTF8.GetString(Boot.Read(vault.Language()=="en"?"app-en":"app")).Replace("/*TEST*/",Boot.test?"runTests()":""));
 }catch(Exception ex){Boot.Error(ex);Close();}};
 }
}





