#[tauri::command]
fn open_url_in_window(app: tauri::AppHandle, url: String) -> Result<(), String> {
    let parsed = tauri::Url::parse(&url).map_err(|err| format!("Invalid URL: {err}"))?;
    let scheme = parsed.scheme();
    if scheme != "http" && scheme != "https" {
        return Err("Only http and https URLs are supported.".into());
    }

    #[cfg(desktop)]
    {
        let label = format!(
            "web-{}",
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .map(|d| d.as_millis())
                .unwrap_or(0)
        );
        let title = parsed.host_str().unwrap_or("Aura Browser").to_string();
        tauri::WebviewWindowBuilder::new(&app, label, tauri::WebviewUrl::External(parsed))
            .title(title)
            .inner_size(1120.0, 740.0)
            .resizable(true)
            .build()
            .map_err(|err| format!("Failed to open window: {err}"))?;
        Ok(())
    }

    #[cfg(mobile)]
    {
        let _ = app;
        Err("Opening separate windows is not supported on mobile.".into())
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![open_url_in_window])
        .run(tauri::generate_context!())
        .expect("error while running Aura Browser");
}
