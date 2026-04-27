import subprocess
import time
import sys
import os

def kill_port(port):
    try:
        if sys.platform == "win32":
            output = subprocess.check_output(f"netstat -ano | findstr :{port}", shell=True).decode()
            for line in output.splitlines():
                if "LISTENING" in line:
                    pid = line.strip().split()[-1]
                    print(f"Killing process {pid} on port {port}...")
                    subprocess.run(f"taskkill /F /PID {pid}", shell=True, capture_output=True)
    except Exception:
        pass

def run():
    print("Starting MumzMilestone Guide...")
    
    # Kill existing processes on ports 8000 and 3000
    kill_port(8000)
    kill_port(3000)
    
    # Check for .env file
    if not os.path.exists(".env"):
        print("ERROR: .env file not found!")
        print("I have created a .env file for you. Please paste your GOOGLE_API_KEY into it.")
        return

    # Check for API key in .env
    with open(".env", "r") as f:
        env_content = f.read()
        if "YOUR_GEMINI_API_KEY_HERE" in env_content or "GOOGLE_API_KEY=" not in env_content:
            print("ERROR: GOOGLE_API_KEY not set in .env file.")
            print("Please open the .env file and replace 'YOUR_GEMINI_API_KEY_HERE' with your actual Gemini API key.")
            return
    
    # Start Backend
    print("Starting Backend API (FastAPI) on http://localhost:8000...")
    backend = subprocess.Popen([sys.executable, "-m", "uvicorn", "src.api:app", "--port", "8000"])
    
    # Wait a bit for backend to start
    time.sleep(2)
    
    # Start Frontend Server
    print("Starting Frontend Server on http://localhost:3000...")
    # Using python's built-in http server for simplicity
    frontend = subprocess.Popen([sys.executable, "-m", "http.server", "3000"], cwd="frontend")
    
    print("\n" + "="*50)
    print("MumzMilestone Guide is now running!")
    print("Frontend: http://localhost:3000")
    print("Backend API: http://localhost:8000")
    print("="*50 + "\n")
    print("Press Ctrl+C to shut down.")
    
    try:
        while True:
            # Check if backend or frontend crashed
            if backend.poll() is not None:
                print("ERROR: Backend API crashed!")
                break
            if frontend.poll() is not None:
                print("ERROR: Frontend Server crashed!")
                break
            time.sleep(1)
    except KeyboardInterrupt:
        print("\nShutting down...")
    finally:
        backend.terminate()
        frontend.terminate()

if __name__ == "__main__":
    run()
