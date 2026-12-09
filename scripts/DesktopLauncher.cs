using System;
using System.IO;
using System.Reflection;
using System.Diagnostics;
using System.Windows.Forms;
[assembly: AssemblyTitle("AI anode")]
[assembly: AssemblyProduct("AI anode")]
[assembly: AssemblyDescription("AI anode desktop launcher")]
[assembly: AssemblyVersion("0.1.10.0")]
[assembly: AssemblyFileVersion("0.1.10.0")]
class DesktopLauncher {
 [STAThread] static void Main() {
  try {
   string target;
   using(var stream=Assembly.GetExecutingAssembly().GetManifestResourceStream("installation-path.txt"))
   using(var reader=new StreamReader(stream)){target=reader.ReadToEnd().Trim();}
   if(!File.Exists(target))throw new FileNotFoundException("The AI anode installation has moved. Please recreate this desktop launcher from its installation folder.");
   Process.Start(new ProcessStartInfo(target){WorkingDirectory=Path.GetDirectoryName(target),UseShellExecute=false,CreateNoWindow=true,WindowStyle=ProcessWindowStyle.Hidden});
  }catch(Exception e){MessageBox.Show("Unable to open AI anode: "+e.Message,"AI anode");}
 }
}
