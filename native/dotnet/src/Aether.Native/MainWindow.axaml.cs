using Avalonia.Controls;
using Avalonia.Interactivity;

namespace Aether.Native;

public partial class MainWindow : Window
{
    private string _language = "glass";
    private bool _dark = true;
    private int _clicks;

    public MainWindow()
    {
        InitializeComponent();
    }

    private void ApplyVariant()
    {
        var variantId = $"{_language}-{(_dark ? "dark" : "light")}";
        ((App)Avalonia.Application.Current!).LoadVariant(variantId);
        VariantBadge.Content = variantId;
        ThemeButton.Content = _dark ? "Tema: dark" : "Tema: light";
    }

    private void OnVariantClick(object? sender, RoutedEventArgs e)
    {
        if (sender is Button { Tag: string language })
        {
            _language = language;
            ApplyVariant();
        }
    }

    private void OnThemeClick(object? sender, RoutedEventArgs e)
    {
        _dark = !_dark;
        ApplyVariant();
    }

    private void OnSaveClick(object? sender, RoutedEventArgs e)
    {
        _clicks++;
        var name = NameInput.Text;
        StatusText.Text = string.IsNullOrWhiteSpace(name)
            ? $"Salvar clicado {_clicks}x"
            : $"Salvar clicado {_clicks}x — oficina: {name}";
    }
}
