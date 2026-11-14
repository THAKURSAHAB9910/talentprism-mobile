import subprocess
import sys
import os
import re
import time
import socket

def is_port_in_use(port):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        return s.connect_ex(('127.0.0.1', port)) == 0

def kill_port(port):
    try:
        # Find and kill process on port
        cmd = f'powershell -Command "Get-NetTCPConnection -LocalPort {port} -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess | ForEach-Object {{ Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue }}"'
        subprocess.run(cmd, shell=True, capture_output=True)
        time.sleep(1)
    except Exception:
        pass

def copy_to_clipboard(text):
    try:
        p = subprocess.Popen(['clip.exe'], stdin=subprocess.PIPE, shell=True)
        p.communicate(input=text.strip().encode('utf-8'))
        return True
    except Exception:
        return False

def main():
    base_dir = os.path.dirname(os.path.abspath(__file__))
    dist_dir = os.path.join(base_dir, 'dist')
    cloudflared_path = os.path.join(base_dir, 'cloudflared.exe')

    print("=" * 65)
    print("      TALENTPRISM AI - MOBILE LIVE SHARING LAUNCHER")
    print("=" * 65)

    if not os.path.exists(os.path.join(dist_dir, 'index.html')):
        print("\n[!] Error: 'dist\\index.html' not found!")
        print("Please build the app bundle first.")
        input("Press Enter to exit...")
        return

    if not os.path.exists(cloudflared_path):
        print(f"\n[!] Error: '{cloudflared_path}' not found!")
        input("Press Enter to exit...")
        return

    # Check and clean port 5000 if not responding properly
    PORT = 5000
    if not is_port_in_use(PORT):
        print(f"\n[*] Starting local web server on port {PORT}...")
        web_server = subprocess.Popen(
            [sys.executable, "-m", "http.server", str(PORT), "--directory", dist_dir],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL
        )
        time.sleep(1.5)
    else:
        print(f"\n[*] Local web server is already running on port {PORT}.")
        web_server = None

    print("[*] Launching Cloudflare secure tunnel to generate public live link...")
    cf_proc = subprocess.Popen(
        [cloudflared_path, "tunnel", "--url", f"http://localhost:{PORT}"],
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
        encoding='utf-8',
        errors='replace'
    )

    tunnel_url = None
    url_pattern = re.compile(r'https://[a-zA-Z0-9-]+\.trycloudflare\.com')

    start_time = time.time()
    while time.time() - start_time < 30:
        line = cf_proc.stdout.readline()
        if not line:
            time.sleep(0.1)
            continue
        match = url_pattern.search(line)
        if match:
            tunnel_url = match.group(0)
            break

    if tunnel_url:
        copied = copy_to_clipboard(tunnel_url)
        print("\n" + "=" * 65)
        print(" [SUCCESS] YOUR LIVE MOBILE LINK IS ACTIVE & READY!")
        print("=" * 65)
        print(f"\n   >>> {tunnel_url} <<<\n")
        if copied:
            print(" [V] The link has been COPIED to your clipboard automatically!")
            print("     Just press Ctrl + V in WhatsApp / Slack / Email to send it to your friend.\n")
        else:
            print(" Copy the link above and send it to your friend.\n")
        print("=" * 65)
        print(" [!] CRITICAL NOTE: KEEP THIS WINDOW OPEN!")
        print("     As long as this window is open, your friend can open the app from")
        print("     any phone, tablet, or browser anywhere in the world.")
        print("     If you close this window, the link will stop working.")
        print("=" * 65)
        print("\nPress Ctrl + C or Enter to stop sharing and close the link.\n")
        
        try:
            input()
        except KeyboardInterrupt:
            pass
    else:
        print("\n[!] Could not retrieve tunnel URL within 30 seconds.")
        print("Please check your internet connection and try again.")
        input("Press Enter to exit...")

    print("\nShutting down tunnel...")
    cf_proc.terminate()
    if web_server:
        web_server.terminate()
    print("Done. Goodbye!")

if __name__ == '__main__':
    main()
