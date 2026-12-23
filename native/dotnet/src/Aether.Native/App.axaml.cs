using Avalonia;
using Avalonia.Controls;
using Avalonia.Controls.ApplicationLifetimes;
using Avalonia.Markup.Xaml;

namespace Aether.Native;

public partial class App : Application
{
    private ResourceDictionary? _variantDictionary;

    public override void Initialize() => AvaloniaXamlLoader.Load(this);

    public override void OnFrameworkInitializationCompleted()
    {
        if (ApplicationLifetime is IClassicDesktopStyleApplicationLifetime desktop)
        {
            desktop.MainWindow = new MainWindow();
        }
        base.OnFrameworkInitializationCompleted();
    }

    /// <summary>
    /// Troca a variante ativa (linguagem x tema, ou modo do Fun x tema)
    /// substituindo o ResourceDictionary gerado. Os controles usam
    /// DynamicResource, entao a janela inteira muda sem reiniciar —
    /// o equivalente nativo de trocar data-aether-language no web.
    /// </summary>
    public void LoadVariant(string variantId)
    {
        var uri = new Uri(
            $"avares://Aether.Native/Themes/Generated/Variants/{variantId}.axaml");
        var dictionary = (ResourceDictionary)AvaloniaXamlLoader.Load(uri);
        var merged = Resources.MergedDictionaries;
        if (_variantDictionary is not null)
        {
            merged.Remove(_variantDictionary);
        }
        else if (merged.Count > 0)
        {
            merged.RemoveAt(0); // dicionario padrao glass-dark do App.axaml
        }
        merged.Insert(0, dictionary);
        _variantDictionary = dictionary;
        RequestedThemeVariant = variantId.EndsWith("-light", StringComparison.Ordinal)
            ? Avalonia.Styling.ThemeVariant.Light
            : Avalonia.Styling.ThemeVariant.Dark;
    }
}
