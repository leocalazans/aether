using Avalonia.Controls;
using Avalonia.Controls.Primitives;

namespace Aether.Native.Controls;

/// <summary>
/// aet-card nativo: ContentControl cujo template (AetherControls.axaml)
/// usa superficie + borda + raio lg + sombra shadow-card dos tokens.
/// </summary>
public class AetCard : ContentControl
{
    protected override Type StyleKeyOverride => typeof(AetCard);
}
