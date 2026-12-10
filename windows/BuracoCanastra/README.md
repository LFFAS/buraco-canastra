# Buraco Canastra para Windows (.NET)

App WPF que abre o jogo (a pasta raiz do repositório) dentro de um WebView2 (motor do Edge), 100% offline.
Os dados do jogo ficam em `%LOCALAPPDATA%\BuracoCanastra`.

## Jeito mais fácil: baixar pronto
No GitHub: aba **Actions** → última execução de "Windows app" → **Artifacts** → `BuracoCanastra-win-x64`.
Extraia o zip e execute `BuracoCanastra.exe` (não precisa instalar o .NET).

## Compilar no seu computador
Precisa do [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0):

    dotnet run --project windows/BuracoCanastra
    dotnet publish windows/BuracoCanastra -c Release -r win-x64 --self-contained true -o out

Requer o WebView2 Runtime (já vem no Windows 11 e na maioria dos Windows 10).
A fonte do menu vem do Google Fonts: sem internet, o jogo usa uma fonte padrão.
