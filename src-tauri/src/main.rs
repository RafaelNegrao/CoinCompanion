#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::{Manager, Listener};

mod tray;
mod window;

#[tauri::command]
fn close_window(app_handle: tauri::AppHandle) {
    if let Some(win) = app_handle.get_webview_window("main") {
        let _ = win.hide();
    }
}

fn main() {
    tauri::Builder::default()
    .invoke_handler(tauri::generate_handler![close_window])
    .setup(|app| {
        tray::setup_tray(app)?;
        window::hide_on_startup(app);
        // Hide window when it loses focus (click outside)
        let app_handle = app.handle().clone();
        let app_handle_clone = app_handle.clone();
        app_handle.listen("tauri://blur", move |_event| {
            if let Some(win) = app_handle_clone.get_webview_window("main") {
                let _ = win.hide();
            }
        });
        Ok(())
    })
        .run(tauri::generate_context!())
        .expect("error while running Tauri application");
}
