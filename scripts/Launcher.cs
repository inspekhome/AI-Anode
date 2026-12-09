using System;
using System.IO;
using System.Diagnostics;
using System.Windows.Forms;
using System.Reflection;
[assembly: AssemblyTitle("AI anode")]
[assembly: AssemblyProduct("AI anode")]
[assembly: AssemblyDescription("Home inspection reports with editable AI photo annotations")]
[assembly: AssemblyVersion("0.1.10.0")]
[assembly: AssemblyFileVersion("0.1.10.0")]
class Launcher {
 [STAThread] static void Main() {
  try {
   string root=AppDomain.CurrentDomain.BaseDirectory;
   string node=Path.Combine(root,"runtime","node.exe"), server=Path.Combine(root,"app","server.js");
   if(!File.Exists(node)||!File.Exists(server)){MessageBox.Show("Please extract the entire ZIP before launching. Keep app and runtime folders beside AI anode.exe.","AI anode");return;}
   // The server checks the AI anode identity and opens its own browser profile.
   Process.Start(new ProcessStartInfo(node,"\""+server+"\""){WorkingDirectory=root,UseShellExecute=false,CreateNoWindow=true,WindowStyle=ProcessWindowStyle.Hidden});
  } catch(Exception e) {MessageBox.Show("Unable to start AI anode: "+e.Message,"AI anode");}
 }
}

