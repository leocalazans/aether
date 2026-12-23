using Avalonia;
using Avalonia.Controls;

namespace Aether.Native.Controls;

/// <summary>Tons do aet-badge web.</summary>
public enum AetBadgeTone
{
    Accent,
    Danger,
    Warning,
    Success,
    Info,
    Neutral,
}

/// <summary>
/// aet-badge nativo: fundo suave + texto do papel, raio pill
/// (pill so em badge/switch/avatar — regra do Fun).
/// </summary>
public class AetBadge : ContentControl
{
    public static readonly StyledProperty<AetBadgeTone> ToneProperty =
        AvaloniaProperty.Register<AetBadge, AetBadgeTone>(nameof(Tone));

    public AetBadge()
    {
        ApplyToneClass(Tone);
    }

    protected override Type StyleKeyOverride => typeof(AetBadge);

    public AetBadgeTone Tone
    {
        get => GetValue(ToneProperty);
        set => SetValue(ToneProperty, value);
    }

    protected override void OnPropertyChanged(AvaloniaPropertyChangedEventArgs change)
    {
        base.OnPropertyChanged(change);
        if (change.Property == ToneProperty)
        {
            ApplyToneClass(Tone);
        }
    }

    private void ApplyToneClass(AetBadgeTone tone)
    {
        foreach (var name in new[]
                 { "tone-accent", "tone-danger", "tone-warning", "tone-success", "tone-info", "tone-neutral" })
        {
            Classes.Remove(name);
        }
        Classes.Add($"tone-{tone.ToString().ToLowerInvariant()}");
    }
}
