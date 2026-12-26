# DevVault

An offline knowledge base for programmers, built for Windows x64 with C# and WebView2.

![DevVault](preview.png)

DevVault 2.1 includes 440 lessons, 355 code snippets and 520 flashcards across HTML, CSS, JavaScript, TypeScript, React, Node.js, Python, Git and SQL. The interface and all built-in lessons are available in Russian and English. English content is machine-translated and has not received a complete editorial review. Code examples retain their original content.

Features include Markdown editing, syntax highlighting, search, tags, favorites, spaced repetition, nine learning paths, practice exercises and interview sessions. Data is stored locally. JSON import, export and automatic backups are included.

Download the Windows executable from [Releases](https://github.com/mahmud4001/DevVault/releases/latest). Choose Settings → English / Русский to switch languages. Personal notes and edited lesson text are preserved.

## Build

On Windows with .NET Framework 4.8 and PowerShell 7, run from the repository root.

```powershell
New-Item -ItemType Directory -Force outputs
./src/build.ps1
```

The executable is written to `outputs/DevVault.exe`. Microsoft Edge WebView2 Runtime is required to run it. Third-party notices are in `src/licenses`.

## Testing

Run the executable with `--test` in a writable folder. This creates an isolated `TestProfile` alongside the executable, including `result.txt`. Automated tests substitute file selection, confirmations and clipboard operations. Interview grades are self-assessed. Practice exercises compare a missing code fragment with an expected answer.

See [the Russian manual](src/README.md) for storage, migration and learning features.

