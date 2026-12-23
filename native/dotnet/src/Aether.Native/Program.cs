using Avalonia;

namespace Aether.Native;

internal static class Program
{
    // Janela nativa de verdade (Avalonia/Skia): sem WebView, sem navegador
    // embutido. Windows e Linux do mesmo codigo.
    [STAThread]
    public static void Main(string[] args) =>
        BuildAvaloniaApp().StartWithClassicDesktopLifetime(args);

    public static AppBuilder BuildAvaloniaApp() =>
        AppBuilder.Configure<App>()
            .UsePlatformDetect()
            .LogToTrace();
}
