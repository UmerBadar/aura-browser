use std::sync::OnceLock;
#[cfg(mobile)]
use tauri::webview::PageLoadEvent;
use tauri::Manager;

static HOME_URL: OnceLock<String> = OnceLock::new();

fn is_local_app_url(url: &tauri::Url) -> bool {
    let scheme = url.scheme();
    if scheme != "http" && scheme != "https" {
        return true;
    }
    matches!(
        url.host_str(),
        Some("tauri.localhost") | Some("localhost") | Some("127.0.0.1") | Some("::1")
    )
}

#[cfg(mobile)]
fn build_mobile_overlay_script(home_url: &str) -> String {
    let home_literal = serde_json::to_string(home_url).unwrap_or_else(|_| "\"/\"".into());
    format!(
        r#"(function() {{
  if (document.getElementById('__aura_mobile_nav')) return;
  function mount() {{
    if (!document.body || document.getElementById('__aura_mobile_nav')) return;
    var bar = document.createElement('div');
    bar.id = '__aura_mobile_nav';
    bar.setAttribute('style', [
      'position:fixed',
      'left:50%',
      'bottom:calc(env(safe-area-inset-bottom, 0px) + 12px)',
      'transform:translateX(-50%)',
      'z-index:2147483647',
      'display:flex',
      'align-items:center',
      'gap:6px',
      'padding:6px 10px',
      'border-radius:9999px',
      'background:rgba(15,23,42,0.88)',
      'backdrop-filter:blur(16px)',
      '-webkit-backdrop-filter:blur(16px)',
      'border:1px solid rgba(255,255,255,0.16)',
      'box-shadow:0 10px 30px rgba(0,0,0,0.35)',
      'font-family:system-ui,-apple-system,sans-serif',
      'font-size:13px',
      'color:#f8fafc',
      'line-height:1'
    ].join(';'));

    function makeBtn(label, title, onClick, primary) {{
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = label;
      b.title = title;
      b.setAttribute('aria-label', title);
      b.setAttribute('style', [
        'appearance:none',
        'border:none',
        'margin:0',
        'min-width:40px',
        'height:34px',
        'padding:' + (primary ? '0 14px' : '0 10px'),
        'border-radius:9999px',
        'background:' + (primary ? '#ffffff' : 'rgba(255,255,255,0.12)'),
        'color:' + (primary ? '#0f172a' : '#f8fafc'),
        'font-weight:600',
        'font-size:13px',
        'cursor:pointer',
        'display:inline-flex',
        'align-items:center',
        'justify-content:center',
        'white-space:nowrap'
      ].join(';'));
      b.addEventListener('click', onClick);
      return b;
    }}

    bar.appendChild(makeBtn('\u2190', 'Back', function() {{
      window.history.back();
    }}, false));

    bar.appendChild(makeBtn('\u21bb', 'Reload', function() {{
      window.location.reload();
    }}, false));

    bar.appendChild(makeBtn('Aura Home', 'Return to Aura Browser', function() {{
      window.location.href = {home_literal};
    }}, true));

    document.body.appendChild(bar);
  }}
  if (document.readyState === 'loading') {{
    document.addEventListener('DOMContentLoaded', mount, {{ once: true }});
  }} else {{
    mount();
  }}
}})();"#
    )
}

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
        let window = app
            .get_webview_window("main")
            .ok_or_else(|| "Main webview window not found.".to_string())?;
        window
            .navigate(parsed)
            .map_err(|err| format!("Failed to navigate: {err}"))
    }
}

#[tauri::command]
fn navigate_main_webview(app: tauri::AppHandle, url: String) -> Result<(), String> {
    let parsed = tauri::Url::parse(&url).map_err(|err| format!("Invalid URL: {err}"))?;
    let scheme = parsed.scheme();
    if scheme != "http" && scheme != "https" {
        return Err("Only http and https URLs are supported.".into());
    }

    let window = app
        .get_webview_window("main")
        .ok_or_else(|| "Main webview window not found.".to_string())?;
    window
        .navigate(parsed)
        .map_err(|err| format!("Failed to navigate: {err}"))
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .on_page_load(|webview, payload| {
            let url = payload.url();
            if is_local_app_url(url) {
                let _ = HOME_URL.set(url.to_string());
                return;
            }

            #[cfg(mobile)]
            if matches!(payload.event(), PageLoadEvent::Finished) {
                let home = HOME_URL
                    .get()
                    .map(|s| s.as_str())
                    .unwrap_or("http://tauri.localhost/");
                let script = build_mobile_overlay_script(home);
                let _ = webview.eval(script);
            }

            #[cfg(desktop)]
            {
                let _ = (webview, payload.event());
            }
        })
        .invoke_handler(tauri::generate_handler![
            open_url_in_window,
            navigate_main_webview
        ])
        .run(tauri::generate_context!())
        .expect("error while running Aura Browser");
}
