# AETHER nativo — .NET (Avalonia)

Janela nativa de verdade, sem WebView: projeto Avalonia (XAML + C#) cujos
controles `aet-*` consomem o `ResourceDictionary` gerado dos tokens.
Trocar de linguagem/tema em runtime = trocar o dicionário (o demo faz).
Arquitetura e comparação de stacks: [`../../docs/NATIVE.md`](../../docs/NATIVE.md).

## Rodar no seu PC (Windows ou Linux)

Pré-requisito: SDK do .NET 8 (https://dotnet.microsoft.com/download).

```powershell
# na raiz do repo: regenera os tokens (só se o JSON mudou)
npm run build:native

cd native\dotnet\src\Aether.Native
dotnet run                          # abre a janela demo
```

Publicar um executável Windows para mandar para alguém:

```powershell
dotnet publish -c Release -r win-x64 --self-contained true `
  -p:PublishSingleFile=true -o publish\win-x64
# resultado: publish\win-x64\Aether.Native.exe (sem precisar instalar .NET)
```

Linux: `dotnet run` direto; publicar com `-r linux-x64` idem.

## O que foi provado — e o que não foi

**Não compilado na rodada 1.3**: o ambiente não tinha SDK .NET e a
instalação não coube (extração falhou por espaço). O código está completo
e estruturado (projeto, App, janela, 3 controles, temas só com tokens
gerados linkados — não copiados), mas o primeiro `dotnet build`/`dotnet
run` no seu PC é a prova que falta. Se algo quebrar, o erro mais provável
é detalhe de template/pseudo-classe do Avalonia 11.3 — me manda a saída
que a gente corrige; não é problema de arquitetura.

O lado Rust da mesma rodada foi compilado de verdade (`cargo check` +
build), então os tokens gerados que este projeto consome estão provados
na outra stack e por teste (`tests/native.test.mjs`).

## Estrutura

```
src/Aether.Native/
  Aether.Native.csproj      Avalonia 11.3, net8.0; linka os tokens gerados
  Program.cs / App.axaml    entrada + dicionário padrão (glass-dark)
  MainWindow.axaml(.cs)     janela demo com troca de variante
  Controls/                 AetButton, AetCard, AetBadge
  Themes/AetherControls.axaml  visual dos controles (só DynamicResource Aet*)
../generated/dotnet/        AetherTokens.axaml + variants/*.axaml + AetherTokens.cs (gerado)
```

Usar num app seu: copie `Themes/AetherControls.axaml` + `Controls/` e
inclua o dicionário da variante desejada nos recursos da aplicação.
