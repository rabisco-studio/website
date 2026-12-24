# Download Rabisco
For Windows, macOS and Linux.

:: versoes

## The first time you open it
Rabisco does not have a Microsoft or Apple certificate yet, so Windows and macOS show a warning the first time. Download it only from this page, and check the file as explained below before allowing it.

| System | What you see | How to open it |
|---|---|---|
| Windows | "Windows protected your PC" | Click **More info**, then **Run anyway** |
| macOS | A notice that the app was not opened | Close the notice, open **System Settings > Privacy & Security** and click **Open Anyway** |
| Linux | No warning | Follow the instructions in the package |

## How to check the file
Each file published here comes with a SHA-256 code. If the code calculated on your computer is the same, the file arrived whole. Replace `FILE` with the name of what you downloaded.

| System | Command |
|---|---|
| Windows | `certutil -hashfile FILE SHA256` |
| macOS | `shasum -a 256 FILE` |
| Linux | `sha256sum FILE` |

## Updates
Rabisco tells you when there is a new version and only installs it if you agree. The check carries nothing but the version number, at most once a day, and can be turned off in **Help > All settings > New version notice**.

## Going back to an earlier version
Earlier versions stay on this page. Before switching, use **File > Save as…** to keep a copy of important documents: an old version may not open a file saved by a newer one.
