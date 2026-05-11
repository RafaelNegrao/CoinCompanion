use tauri::{App, AppHandle, Emitter, Manager, PhysicalPosition};

/// Hides the main window on startup so the app starts as a tray-only icon.
pub fn hide_on_startup(app: &App) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.hide();
    }
}

/// Toggles the popup window: shows it positioned near the tray, or hides it if already visible.
pub fn toggle_popup(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        if window.is_visible().unwrap_or(false) {
            let _ = window.hide();
        } else {
            position_near_tray(&window);
            let _ = window.show();
            let _ = window.set_focus();
            let _ = window.emit("tray-toggle", "open");
        }
    }
}

/// Positions the window in the bottom-right corner of the primary monitor, near the tray.
fn position_near_tray(window: &tauri::WebviewWindow) {
    if let Ok(Some(monitor)) = window.primary_monitor() {
        if let Ok(inner_size) = window.inner_size() {
            let monitor_size = monitor.size();
            let scale = monitor.scale_factor();

            // Account for taskbar height (~48px at 1x scale) and a small margin
            let margin_right = (24.0 * scale) as i32;
            let margin_bottom = (60.0 * scale) as i32;

            let x = monitor_size.width as i32 - inner_size.width as i32 - margin_right;
            let y = monitor_size.height as i32 - inner_size.height as i32 - margin_bottom;

            let _ = window.set_position(PhysicalPosition::new(x, y));
        }
    }
}
