# Aura Browser — Cross-Platform Build Guide

Aura Browser is configured with **Tauri v2** and **GitHub Actions CI/CD** to build native packages across Windows, macOS, Linux, Android, and iOS.

## Build Targets

| Platform | Formats | Artifact Name |
| --- | --- | --- |
| Windows | `.exe` (NSIS), `.msi` | `aura-browser-windows` |
| macOS | `.dmg`, `.app` (`.zip`) | `aura-browser-macos` |
| Linux | `.AppImage`, `.deb`, `.rpm` | `aura-browser-linux` |
| Android | Debug `.apk` | `aura-browser-android-apk` |
| iOS | Unsigned `.ipa` | `aura-browser-ios-unsigned` |

## 1. Push to GitHub

```bash
git init
git add .
git commit -m "Configure Tauri v2 cross-platform builds"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

Pushing to `main` (or pushing a `v*` tag, such as `v0.1.0`) automatically triggers `.github/workflows/release.yml`. You can also start a build manually from the **Actions** tab via **Run workflow**.

## 2. Download Installers from GitHub Actions

1. Open your repository on GitHub and click the **Actions** tab.
2. Select the latest **Aura Browser Multi-Platform Release** workflow run.
3. Wait for the platform jobs (`Windows`, `macOS`, `Linux`, `Android`, `iOS`) to finish.
4. Scroll to the **Artifacts** section at the bottom of the summary page and download the zip for each platform:
   - **Windows**: Extract and run the `.exe` (NSIS) or `.msi` installer.
   - **macOS**: Open the `.dmg` and drag **Aura Browser** into `/Applications` (right-click → Open if unsigned).
   - **Linux**:
     - Ubuntu / Debian: `sudo dpkg -i *.deb`
     - Fedora / RHEL: `sudo rpm -i *.rpm`
     - Arch / Universal: `chmod +x *.AppImage && ./*.AppImage`
   - **Android**: Install the debug `.apk` on a device or emulator (`adb install *.apk`).
   - **iOS**: Re-sign the unsigned `.ipa` with your Apple Developer certificate / sideloading tool (e.g., Sideloadly or AltStore) before installing on a physical device.

## 3. Local Development Scripts

```bash
npm run dev            # Web frontend dev server (http://localhost:3000)
npm run build          # Type-safe Vite production build into dist/
npm run tauri:dev      # Run Tauri v2 desktop window locally
npm run tauri:build    # Build desktop installers for the current OS
npm run tauri:android  # Run on Android device/emulator (after tauri android init)
npm run tauri:ios      # Run on iOS simulator/device (macOS, after tauri ios init)
```

For local mobile builds, initialize the native wrapper projects once (CI runs these automatically with `--ci`):

```bash
npx tauri android init
npx tauri ios init
```

## Notes

- **App metadata**: Product name `Aura Browser`, bundle identifier `com.aurabrowser.app`, `frontendDist` `../dist`, `devUrl` `http://localhost:3000`.
- **Default search engine**: Google (`https://www.google.com/search?q=`) is configured as the default for both the address bar and the New Tab Page search bar.
- **Web rendering**: In Electron, the viewport mounts the native `<webview>` tag. In Tauri desktop, URLs can be launched in a dedicated native Aura WebView window (`open_url_in_window`) or externally. In mobile and standard browser previews, links open safely in the device browser with no `<webview>` errors.
