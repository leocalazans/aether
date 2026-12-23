using Avalonia;
using Avalonia.Controls;

namespace Aether.Native.Controls;

/// <summary>Variantes do aet-button web (mesmo contrato).</summary>
public enum AetButtonVariant
{
    Primary,
    Secondary,
    Ghost,
    Danger,
}

/// <summary>
/// aet-button nativo: Button do Avalonia com a classe "aet" e a classe da
/// variante; o visual (cores, raio, padding, estados) vive em
/// Themes/AetherControls.axaml consumindo so tokens gerados.
/// </summary>
public class AetButton : Button
{
    public static readonly StyledProperty<AetButtonVariant> VariantProperty =
        AvaloniaProperty.Register<AetButton, AetButtonVariant>(nameof(Variant));

    public AetButton()
    {
        Classes.Add("aet");
        ApplyVariantClass(Variant);
    }

    public AetButtonVariant Variant
    {
        get => GetValue(VariantProperty);
        set => SetValue(VariantProperty, value);
    }

    protected override void OnPropertyChanged(AvaloniaPropertyChangedEventArgs change)
    {
        base.OnPropertyChanged(change);
        if (change.Property == VariantProperty)
        {
            ApplyVariantClass(Variant);
        }
    }

    private void ApplyVariantClass(AetButtonVariant variant)
    {
        foreach (var name in new[] { "variant-primary", "variant-secondary", "variant-ghost", "variant-danger" })
        {
            Classes.Remove(name);
        }
        Classes.Add($"variant-{variant.ToString().ToLowerInvariant()}");
    }
}
