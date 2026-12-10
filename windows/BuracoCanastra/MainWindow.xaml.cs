using System.Diagnostics;
using System.IO;
using System.Windows;
using Microsoft.Web.WebView2.Core;

namespace BuracoCanastra;

public partial class MainWindow : Window
{
    // O jogo é servido por um "site virtual" que aponta para a pasta wwwroot (funciona offline).
    private const string Host = "buraco.local";

    private WindowState _stateBeforeFullscreen = WindowState.Normal;

    public MainWindow()
    {
        InitializeComponent();
        Loaded += async (_, _) => await StartAsync();
    }

    private async Task StartAsync()
    {
        try
        {
            // Dados do jogo (nome, nível, moedas...) ficam guardados em %LOCALAPPDATA%\BuracoCanastra
            var userData = Path.Combine(
                Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "BuracoCanastra");
            var env = await CoreWebView2Environment.CreateAsync(null, userData);
            await Web.EnsureCoreWebView2Async(env);

            var www = Path.Combine(AppContext.BaseDirectory, "wwwroot");
            if (!File.Exists(Path.Combine(www, "index.html")))
                throw new FileNotFoundException("Pasta do jogo não encontrada: " + www);

            var core = Web.CoreWebView2;
            core.SetVirtualHostNameToFolderMapping(Host, www, CoreWebView2HostResourceAccessKind.Allow);

            core.Settings.AreDevToolsEnabled = false;
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.Settings.IsZoomControlEnabled = false;
            core.Settings.IsPinchZoomEnabled = false;

            // Tela cheia pedida pelo jogo (botão de tela cheia) vira janela sem bordas
            core.ContainsFullScreenElementChanged += (_, _) => SetFullscreen(core.ContainsFullScreenElement);

            // Links externos abrem no navegador padrão, nunca dentro do jogo
            core.NewWindowRequested += (_, e) =>
            {
                e.Handled = true;
                OpenExternal(e.Uri);
            };
            core.NavigationStarting += (_, e) =>
            {
                if (!Uri.TryCreate(e.Uri, UriKind.Absolute, out var u) || u.Host == Host) return;
                e.Cancel = true;
                OpenExternal(e.Uri);
            };

            Web.Source = new Uri($"https://{Host}/index.html");
        }
        catch (Exception ex)
        {
            MessageBox.Show(
                "Não foi possível iniciar o jogo.\n\n" + ex.Message +
                "\n\nSe o erro for sobre o WebView2, instale o \"WebView2 Runtime\" da Microsoft:\n" +
                "https://developer.microsoft.com/microsoft-edge/webview2/",
                "Buraco Canastra", MessageBoxButton.OK, MessageBoxImage.Error);
            Close();
        }
    }

    private void SetFullscreen(bool on)
    {
        if (on)
        {
            _stateBeforeFullscreen = WindowState;
            WindowState = WindowState.Normal;   // garante que a mudança de estilo seja aplicada
            WindowStyle = WindowStyle.None;
            WindowState = WindowState.Maximized;
        }
        else
        {
            WindowStyle = WindowStyle.SingleBorderWindow;
            WindowState = _stateBeforeFullscreen;
        }
    }

    private static void OpenExternal(string url)
    {
        if (!url.StartsWith("http://") && !url.StartsWith("https://")) return;
        try { Process.Start(new ProcessStartInfo(url) { UseShellExecute = true }); } catch { }
    }
}
