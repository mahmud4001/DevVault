<div align="center">

# DevVault

**Your programming knowledge, in one place.**

An offline Windows app to write notes, collect code snippets and build a learning habit.

[English](README.md) · [Русский](README.ru.md)

[![Download for Windows](https://img.shields.io/badge/Download_for_Windows_x64-DevVault_2.1-8061EF?style=for-the-badge&logo=github&logoColor=white)](https://github.com/mahmud4001/DevVault/releases/latest/download/DevVault.exe)

[Release notes](https://github.com/mahmud4001/DevVault/releases/latest) · [Report a bug](https://github.com/mahmud4001/DevVault/issues/new) · [Suggest a feature](https://github.com/mahmud4001/DevVault/issues/new)

**1,315 learning materials · 9 technology tracks · Russian & English**

![DevVault displaying an English JavaScript lesson with syntax-highlighted code](preview-en.png)

</div>

**Keep the explanation. Save the code. Test what you remember.**

Write Markdown notes, find snippets when you need them and revisit topics with flashcards. Your library stays on your computer. A built-in programming curriculum helps you get started.

| Make it yours | Keep learning |
| --- | --- |
| Markdown editor with side-by-side preview | 440 lessons with explanations and examples |
| Syntax highlighting and code copying | 355 code snippets |
| Search, categories, tags and favorites | 520 flashcards with spaced repetition |
| Light and dark themes | Nine learning paths with completion tracking |
| Local storage, JSON import/export and backups | Code-completion exercises and interview practice |

**A closer look**

<details open>
<summary><b>Markdown editor with live preview</b></summary>
<br>

![Editing Markdown alongside its formatted preview](docs/images/editor.png)

</details>

<details>
<summary><b>Learning paths and progress</b></summary>
<br>

![JavaScript learning path with grouped lessons and completion indicators](docs/images/learning-path.png)

</details>

<details>
<summary><b>Russian interface and lessons</b></summary>
<br>

![DevVault displaying a Russian JavaScript lesson](preview.png)

</details>

**Start in three steps**

1. [Download DevVault.exe](https://github.com/mahmud4001/DevVault/releases/latest/download/DevVault.exe).
2. Run it on Windows x64 with .NET Framework 4.8 and [Microsoft Edge WebView2 Runtime](https://developer.microsoft.com/en-us/microsoft-edge/webview2/).
3. Open a learning path or create your first note. Switch languages in **Settings → English / Русский**.

No installer or account is required. The app works offline. The executable is unsigned, so Windows may display a warning on first launch.

**Explore the library**

HTML · CSS · JavaScript · TypeScript · React · Node.js · Python · Git & GitHub · SQL

Choose beginner, intermediate or advanced materials. Mark lessons complete, review flashcards at 1-, 3- and 7-day intervals, or try an interview session with up to ten questions, explanations and self-assessment.

English learning content is machine-translated and has not received a complete editorial review. Code examples retain their original content. Practice exercises compare a missing code fragment with an expected answer and do not execute user code.

**Your library stays on your device**

Data is stored in `%LOCALAPPDATA%\DevVault`. Automatic backups retain the previous 20 saved versions. Export JSON to keep a copy on another device. Language switching preserves personal notes, edited lesson text, favorites and progress.

[Read the full Russian manual](src/README.md)

**Build from source**

Use PowerShell 7 on Windows with .NET Framework 4.8. From the repository root, run the following commands.

```powershell
New-Item -ItemType Directory -Force outputs
./src/build.ps1
```

The executable is written to `outputs/DevVault.exe`. Build dependencies are included. Third-party licenses are in [`src/licenses`](src/licenses).

Launch the EXE with `--test` in a writable folder to run application checks. Results appear in `TestProfile/result.txt`. Tests substitute file selection, confirmations and clipboard operations. A [Windows build workflow example](build-workflow.example.yml) is included for maintainers.

**Help shape DevVault**

Found a bug, an unclear lesson or an awkward translation? [Open an issue](https://github.com/mahmud4001/DevVault/issues/new) with reproduction steps or the lesson title. If DevVault is useful to you, a star helps others discover the project.
